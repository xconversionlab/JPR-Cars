import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { Sql } from "../db";

export type SmsProvider = "disabled" | "msg91" | "twilio";

export type SmsStoredConfig = {
  provider: SmsProvider;
  msg91AuthKey: string;
  msg91TemplateId: string;
  twilioAccountSid: string;
  twilioAuthToken: string;
  twilioFromNumber: string;
};

export type SmsPublicConfig = {
  provider: SmsProvider;
  configured: boolean;
  hasMsg91AuthKey: boolean;
  msg91TemplateId: string;
  twilioAccountSid: string;
  hasTwilioAuthToken: boolean;
  twilioFromNumber: string;
};

const OTP_TTL_MS = 5 * 60 * 1000;
const PROOF_TTL_MS = 30 * 60 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;

function parseSmsConfig(raw: unknown): SmsStoredConfig {
  let obj: unknown = raw;
  if (typeof raw === "string") {
    try { obj = JSON.parse(raw) as unknown; } catch { obj = {}; }
  }
  const r = obj && typeof obj === "object" ? (obj as Record<string, unknown>) : {};
  const prov: SmsProvider = r.provider === "msg91" || r.provider === "twilio" ? r.provider : "disabled";
  const s = (k: string) => (typeof r[k] === "string" ? (r[k] as string).trim() : "");
  return {
    provider: prov,
    msg91AuthKey: s("msg91AuthKey"),
    msg91TemplateId: s("msg91TemplateId"),
    twilioAccountSid: s("twilioAccountSid"),
    twilioAuthToken: s("twilioAuthToken"),
    twilioFromNumber: s("twilioFromNumber"),
  };
}

export async function loadSmsConfig(sql?: Sql): Promise<SmsStoredConfig> {
  const db = sql ?? (await (await import("../db")).getSql());
  const rows = await db<{ value: unknown }>`
    select value from business_config where key = 'sms_settings'
  `;
  return parseSmsConfig(rows[0]?.value);
}

export function isSmsConfigured(cfg: SmsStoredConfig): boolean {
  if (cfg.provider === "msg91") {
    return Boolean(cfg.msg91AuthKey && cfg.msg91TemplateId);
  }
  if (cfg.provider === "twilio") {
    return Boolean(cfg.twilioAccountSid && cfg.twilioAuthToken && cfg.twilioFromNumber);
  }
  return false;
}

export async function getSmsPublicConfig(sql?: Sql): Promise<SmsPublicConfig> {
  const cfg = await loadSmsConfig(sql);
  return {
    provider: cfg.provider,
    configured: isSmsConfigured(cfg),
    hasMsg91AuthKey: Boolean(cfg.msg91AuthKey),
    msg91TemplateId: cfg.msg91TemplateId,
    twilioAccountSid: cfg.twilioAccountSid,
    hasTwilioAuthToken: Boolean(cfg.twilioAuthToken),
    twilioFromNumber: cfg.twilioFromNumber,
  };
}

/** Normalize an Indian mobile number to E.164 format (+91XXXXXXXXXX). */
export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]/.test(digits.slice(1))) {
    return `+91${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  throw new Error("Enter a valid 10-digit Indian mobile number.");
}

export function hashOtp(code: string, salt: string): string {
  return createHmac("sha256", salt).update(code).digest("hex");
}

export function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export function safeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  if (ba.length === 0 || ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/** Send an arbitrary SMS via the configured genuine provider (no simulation). */
export async function sendRealSms(
  cfg: SmsStoredConfig,
  phone: string,
  text: string,
  options?: { otp?: string },
): Promise<{ status: "sent" | "failed" | "unconfigured"; messageId: string; error: string }> {
  if (!isSmsConfigured(cfg)) {
    return {
      status: "unconfigured",
      messageId: "",
      error: "SMS provider is not configured. Configure MSG91 or Twilio in /admin → Integrations.",
    };
  }

  try {
    if (cfg.provider === "msg91") {
      if (options?.otp) {
        // MSG91 OTP v5 API
        const mobile = phone.replace(/^\+/, "");
        const res = await fetch("https://control.msg91.com/api/v5/otp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authkey: cfg.msg91AuthKey,
          },
          body: JSON.stringify({
            template_id: cfg.msg91TemplateId,
            mobile,
            otp: options.otp,
          }),
        });
        const body = (await res.json().catch(() => ({}))) as { type?: string; request_id?: string; message?: string };
        if (!res.ok || body.type === "error") {
          return { status: "failed", messageId: "", error: body.message || `MSG91 HTTP ${res.status}` };
        }
        return { status: "sent", messageId: String(body.request_id ?? ""), error: "" };
      }

      // MSG91 Flow transactional SMS (non-OTP notifications)
      const mobile = phone.replace(/^\+/, "");
      const res = await fetch("https://control.msg91.com/api/v5/flow/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authkey: cfg.msg91AuthKey,
        },
        body: JSON.stringify({
          template_id: cfg.msg91TemplateId,
          short_url: "0",
          recipients: [{ mobiles: mobile, message: text }],
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { type?: string; message?: string };
      if (!res.ok || body.type === "error") {
        return { status: "failed", messageId: "", error: body.message || `MSG91 HTTP ${res.status}` };
      }
      return { status: "sent", messageId: String(body.message ?? ""), error: "" };
    }

    // Twilio REST Messages API
    const authHeader = Buffer.from(`${cfg.twilioAccountSid}:${cfg.twilioAuthToken}`).toString("base64");
    const form = new URLSearchParams({
      To: phone,
      From: cfg.twilioFromNumber,
      Body: text,
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(cfg.twilioAccountSid)}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      },
    );
    const body = (await res.json().catch(() => ({}))) as { sid?: string; message?: string };
    if (!res.ok || !body.sid) {
      return { status: "failed", messageId: "", error: body.message || `Twilio HTTP ${res.status}` };
    }
    return { status: "sent", messageId: body.sid, error: "" };
  } catch (err) {
    return {
      status: "failed",
      messageId: "",
      error: err instanceof Error ? err.message : "SMS network error",
    };
  }
}

export async function issueSmsOtp(sql: Sql, rawPhone: string, purpose: "booking" | "lookup") {
  const phone = normalizeIndianPhone(rawPhone);
  const cfg = await loadSmsConfig(sql);
  if (!isSmsConfigured(cfg)) {
    throw new Error(
      "SMS OTP verification is not configured yet. Please configure MSG91 or Twilio credentials in /admin → Integrations.",
    );
  }

  // Throttle resends: at most 1 OTP per 45 seconds per phone
  const recent = await sql<{ n: number }>`
    select count(*)::int as n from otp_challenges
     where phone = ${phone} and purpose = ${purpose}
       and created_at > now() - interval '45 seconds'
  `;
  if ((recent[0]?.n ?? 0) > 0) {
    throw new Error("Please wait 45 seconds before requesting another OTP.");
  }

  const code = String(randomInt(100000, 1000000));
  const salt = randomBytes(16).toString("hex");
  const codeHash = hashOtp(code, salt);
  const id = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();

  await sql`
    insert into otp_challenges (id, phone, code_hash, salt, purpose, attempts, expires_at)
    values (${id}, ${phone}, ${codeHash}, ${salt}, ${purpose}, 0, ${expiresAt}::timestamptz)
  `;

  const sent = await sendRealSms(
    cfg,
    phone,
    `Your JPR Cars verification code is ${code}. Valid for 5 minutes. Do not share it with anyone.`,
    { otp: code },
  );

  if (sent.status !== "sent") {
    await sql`delete from otp_challenges where id = ${id}`;
    throw new Error(`Could not deliver SMS OTP: ${sent.error}`);
  }

  return { challengeId: id, phone, expiresAt };
}

export async function verifySmsOtp(
  sql: Sql,
  input: { challengeId: string; phone: string; code: string; purpose: "booking" | "lookup" },
): Promise<{ verificationToken: string; phone: string }> {
  const phone = normalizeIndianPhone(input.phone);
  const code = input.code.replace(/\D/g, "");
  if (code.length !== 6) throw new Error("Enter the 6-digit OTP code.");

  const rows = await sql<{
    id: string;
    phone: string;
    code_hash: string;
    salt: string;
    purpose: string;
    attempts: number;
    expires_at: unknown;
    consumed_at: unknown;
  }>`
    select id, phone, code_hash, salt, purpose, attempts, expires_at, consumed_at
      from otp_challenges
     where id = ${input.challengeId}
  `;
  const row = rows[0];
  if (!row || row.phone !== phone || row.purpose !== input.purpose) {
    throw new Error("Invalid OTP session. Request a new code.");
  }
  if (row.consumed_at) {
    throw new Error("This OTP has already been used. Request a new code.");
  }
  if (new Date(String(row.expires_at)).getTime() < Date.now()) {
    throw new Error("This OTP has expired. Request a new code.");
  }
  if (row.attempts >= MAX_VERIFY_ATTEMPTS) {
    throw new Error("Too many incorrect attempts. Request a new OTP.");
  }

  const candidateHash = hashOtp(code, row.salt);
  if (!safeEqualHex(candidateHash, row.code_hash)) {
    await sql`update otp_challenges set attempts = attempts + 1 where id = ${row.id}`;
    throw new Error("Incorrect OTP code. Please try again.");
  }

  await sql`update otp_challenges set consumed_at = now() where id = ${row.id}`;

  const rawProof = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawProof);
  const expiresAt = new Date(Date.now() + PROOF_TTL_MS).toISOString();
  await sql`
    insert into otp_verifications (token_hash, phone, purpose, expires_at)
    values (${tokenHash}, ${phone}, ${input.purpose}, ${expiresAt}::timestamptz)
  `;

  return { verificationToken: rawProof, phone };
}

export async function consumeOtpVerification(
  sql: Sql,
  rawToken: string,
  rawPhone: string,
  purpose: "booking" | "lookup",
): Promise<string> {
  if (!rawToken || rawToken.length < 20) {
    throw new Error("Verify your mobile number with SMS OTP before continuing.");
  }
  const phone = normalizeIndianPhone(rawPhone);
  const tokenHash = hashToken(rawToken);
  const updated = await sql<{ phone: string }>`
    update otp_verifications
       set used_at = now()
     where token_hash = ${tokenHash}
       and phone = ${phone}
       and purpose = ${purpose}
       and used_at is null
       and expires_at > now()
     returning phone
  `;
  if (!updated.length) {
    throw new Error("Mobile verification expired or invalid. Please verify your number again.");
  }
  return updated[0].phone;
}
