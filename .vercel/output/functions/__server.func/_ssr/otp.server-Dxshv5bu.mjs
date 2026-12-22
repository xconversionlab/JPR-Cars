import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
// node_modules/.nitro/vite/services/ssr/assets/otp.server-Dxshv5bu.js
var OTP_TTL_MS = 3e5;
var PROOF_TTL_MS = 18e5;
var MAX_VERIFY_ATTEMPTS = 5;
function parseSmsConfig(raw) {
	let obj = raw;
	if (typeof raw === "string") try {
		obj = JSON.parse(raw);
	} catch {
		obj = {};
	}
	const r = obj && typeof obj === "object" ? obj : {};
	const prov = r.provider === "msg91" || r.provider === "twilio" ? r.provider : "disabled";
	const s = (k) => typeof r[k] === "string" ? r[k].trim() : "";
	return {
		provider: prov,
		msg91AuthKey: s("msg91AuthKey"),
		msg91TemplateId: s("msg91TemplateId"),
		twilioAccountSid: s("twilioAccountSid"),
		twilioAuthToken: s("twilioAuthToken"),
		twilioFromNumber: s("twilioFromNumber")
	};
}
async function loadSmsConfig(sql) {
	return parseSmsConfig((await (sql ?? await (await import("./sheet-BAVQFJQx.mjs").then((n) => n.h).then((n) => n.f)).getSql())`
    select value from business_config where key = 'sms_settings'
  `)[0]?.value);
}
function isSmsConfigured(cfg) {
	if (cfg.provider === "msg91") return Boolean(cfg.msg91AuthKey && cfg.msg91TemplateId);
	if (cfg.provider === "twilio") return Boolean(cfg.twilioAccountSid && cfg.twilioAuthToken && cfg.twilioFromNumber);
	return false;
}
async function getSmsPublicConfig(sql) {
	const cfg = await loadSmsConfig(sql);
	return {
		provider: cfg.provider,
		configured: isSmsConfigured(cfg),
		hasMsg91AuthKey: Boolean(cfg.msg91AuthKey),
		msg91TemplateId: cfg.msg91TemplateId,
		twilioAccountSid: cfg.twilioAccountSid,
		hasTwilioAuthToken: Boolean(cfg.twilioAuthToken),
		twilioFromNumber: cfg.twilioFromNumber
	};
}
/** Normalize an Indian mobile number to E.164 format (+91XXXXXXXXXX). */
function normalizeIndianPhone(raw) {
	const digits = raw.replace(/\D/g, "");
	if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
	if (digits.length === 11 && digits.startsWith("0") && /^[6-9]/.test(digits.slice(1))) return `+91${digits.slice(1)}`;
	if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) return `+${digits}`;
	throw new Error("Enter a valid 10-digit Indian mobile number.");
}
function hashOtp(code, salt) {
	return createHmac("sha256", salt).update(code).digest("hex");
}
function hashToken(raw) {
	return createHash("sha256").update(raw).digest("hex");
}
function safeEqualHex(a, b) {
	const ba = Buffer.from(a, "hex");
	const bb = Buffer.from(b, "hex");
	if (ba.length === 0 || ba.length !== bb.length) return false;
	return timingSafeEqual(ba, bb);
}
/** Send an arbitrary SMS via the configured genuine provider (no simulation). */
async function sendRealSms(cfg, phone, text, options) {
	if (!isSmsConfigured(cfg)) return {
		status: "unconfigured",
		messageId: "",
		error: "SMS provider is not configured. Configure MSG91 or Twilio in /admin → Integrations."
	};
	try {
		if (cfg.provider === "msg91") {
			if (options?.otp) {
				const mobile = phone.replace(/^\+/, "");
				const res = await fetch("https://control.msg91.com/api/v5/otp", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						authkey: cfg.msg91AuthKey
					},
					body: JSON.stringify({
						template_id: cfg.msg91TemplateId,
						mobile,
						otp: options.otp
					})
				});
				const body = await res.json().catch(() => ({}));
				if (!res.ok || body.type === "error") return {
					status: "failed",
					messageId: "",
					error: body.message || `MSG91 HTTP ${res.status}`
				};
				return {
					status: "sent",
					messageId: String(body.request_id ?? ""),
					error: ""
				};
			}
			const mobile = phone.replace(/^\+/, "");
			const res = await fetch("https://control.msg91.com/api/v5/flow/", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					authkey: cfg.msg91AuthKey
				},
				body: JSON.stringify({
					template_id: cfg.msg91TemplateId,
					short_url: "0",
					recipients: [{
						mobiles: mobile,
						message: text
					}]
				})
			});
			const body = await res.json().catch(() => ({}));
			if (!res.ok || body.type === "error") return {
				status: "failed",
				messageId: "",
				error: body.message || `MSG91 HTTP ${res.status}`
			};
			return {
				status: "sent",
				messageId: String(body.message ?? ""),
				error: ""
			};
		}
		const authHeader = Buffer.from(`${cfg.twilioAccountSid}:${cfg.twilioAuthToken}`).toString("base64");
		const form = new URLSearchParams({
			To: phone,
			From: cfg.twilioFromNumber,
			Body: text
		});
		const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(cfg.twilioAccountSid)}/Messages.json`, {
			method: "POST",
			headers: {
				Authorization: `Basic ${authHeader}`,
				"Content-Type": "application/x-www-form-urlencoded"
			},
			body: form.toString()
		});
		const body = await res.json().catch(() => ({}));
		if (!res.ok || !body.sid) return {
			status: "failed",
			messageId: "",
			error: body.message || `Twilio HTTP ${res.status}`
		};
		return {
			status: "sent",
			messageId: body.sid,
			error: ""
		};
	} catch (err) {
		return {
			status: "failed",
			messageId: "",
			error: err instanceof Error ? err.message : "SMS network error"
		};
	}
}
async function issueSmsOtp(sql, rawPhone, purpose) {
	const phone = normalizeIndianPhone(rawPhone);
	const cfg = await loadSmsConfig(sql);
	if (!isSmsConfigured(cfg)) throw new Error("SMS OTP verification is not configured yet. Please configure MSG91 or Twilio credentials in /admin → Integrations.");
	if (((await sql`
    select count(*)::int as n from otp_challenges
     where phone = ${phone} and purpose = ${purpose}
       and created_at > now() - interval '45 seconds'
  `)[0]?.n ?? 0) > 0) throw new Error("Please wait 45 seconds before requesting another OTP.");
	const code = String(randomInt(1e5, 1e6));
	const salt = randomBytes(16).toString("hex");
	const codeHash = hashOtp(code, salt);
	const id = crypto.randomUUID();
	const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();
	await sql`
    insert into otp_challenges (id, phone, code_hash, salt, purpose, attempts, expires_at)
    values (${id}, ${phone}, ${codeHash}, ${salt}, ${purpose}, 0, ${expiresAt}::timestamptz)
  `;
	const sent = await sendRealSms(cfg, phone, `Your JPR Cars verification code is ${code}. Valid for 5 minutes. Do not share it with anyone.`, { otp: code });
	if (sent.status !== "sent") {
		await sql`delete from otp_challenges where id = ${id}`;
		throw new Error(`Could not deliver SMS OTP: ${sent.error}`);
	}
	return {
		challengeId: id,
		phone,
		expiresAt
	};
}
async function verifySmsOtp(sql, input) {
	const phone = normalizeIndianPhone(input.phone);
	const code = input.code.replace(/\D/g, "");
	if (code.length !== 6) throw new Error("Enter the 6-digit OTP code.");
	const row = (await sql`
    select id, phone, code_hash, salt, purpose, attempts, expires_at, consumed_at
      from otp_challenges
     where id = ${input.challengeId}
  `)[0];
	if (!row || row.phone !== phone || row.purpose !== input.purpose) throw new Error("Invalid OTP session. Request a new code.");
	if (row.consumed_at) throw new Error("This OTP has already been used. Request a new code.");
	if (new Date(String(row.expires_at)).getTime() < Date.now()) throw new Error("This OTP has expired. Request a new code.");
	if (row.attempts >= MAX_VERIFY_ATTEMPTS) throw new Error("Too many incorrect attempts. Request a new OTP.");
	if (!safeEqualHex(hashOtp(code, row.salt), row.code_hash)) {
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
	return {
		verificationToken: rawProof,
		phone
	};
}
async function consumeOtpVerification(sql, rawToken, rawPhone, purpose) {
	if (!rawToken || rawToken.length < 20) throw new Error("Verify your mobile number with SMS OTP before continuing.");
	const phone = normalizeIndianPhone(rawPhone);
	const updated = await sql`
    update otp_verifications
       set used_at = now()
     where token_hash = ${hashToken(rawToken)}
       and phone = ${phone}
       and purpose = ${purpose}
       and used_at is null
       and expires_at > now()
     returning phone
  `;
	if (!updated.length) throw new Error("Mobile verification expired or invalid. Please verify your number again.");
	return updated[0].phone;
}
export { consumeOtpVerification, getSmsPublicConfig, hashToken, isSmsConfigured, issueSmsOtp, loadSmsConfig, normalizeIndianPhone, safeEqualHex, sendRealSms, verifySmsOtp };
