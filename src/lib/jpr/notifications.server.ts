import { getSql, type Sql } from "@/lib/db";
import { inr, when } from "@/lib/jpr/format";
import { isSmsConfigured, loadSmsConfig, sendRealSms } from "./otp.server";

export type NotificationStoredConfig = {
  provider: "disabled" | "resend";
  resendApiKey: string;
  fromEmail: string;
  adminEmail: string;
  adminPhone: string;
};

export type NotificationPublicConfig = {
  provider: "disabled" | "resend";
  configured: boolean;
  hasResendApiKey: boolean;
  fromEmail: string;
  adminEmail: string;
  adminPhone: string;
};

function parseConfig(raw: unknown): NotificationStoredConfig {
  let obj: unknown = raw;
  if (typeof raw === "string") {
    try { obj = JSON.parse(raw) as unknown; } catch { obj = {}; }
  }
  const r = obj && typeof obj === "object" ? (obj as Record<string, unknown>) : {};
  const s = (k: string) => (typeof r[k] === "string" ? (r[k] as string).trim() : "");
  return {
    provider: r.provider === "resend" ? "resend" : "disabled",
    resendApiKey: s("resendApiKey"),
    fromEmail: s("fromEmail"),
    adminEmail: s("adminEmail"),
    adminPhone: s("adminPhone"),
  };
}

export async function loadNotificationConfig(sql?: Sql): Promise<NotificationStoredConfig> {
  const db = sql ?? (await getSql());
  const rows = await db<{ value: unknown }>`
    select value from business_config where key = 'notification_settings'
  `;
  return parseConfig(rows[0]?.value);
}

export function isEmailConfigured(cfg: NotificationStoredConfig): boolean {
  return Boolean(cfg.provider === "resend" && cfg.resendApiKey && cfg.fromEmail);
}

export async function getNotificationPublicConfig(sql?: Sql): Promise<NotificationPublicConfig> {
  const cfg = await loadNotificationConfig(sql);
  return {
    provider: cfg.provider,
    configured: isEmailConfigured(cfg),
    hasResendApiKey: Boolean(cfg.resendApiKey),
    fromEmail: cfg.fromEmail,
    adminEmail: cfg.adminEmail,
    adminPhone: cfg.adminPhone,
  };
}

async function logAttempt(
  sql: Sql,
  entry: {
    bookingId: string | null;
    channel: "email" | "sms";
    recipient: string;
    eventType: string;
    status: "sent" | "failed" | "unconfigured";
    messageId?: string;
    error?: string;
  },
) {
  await sql`
    insert into notification_log (id, booking_id, channel, recipient, event_type, status, provider_message_id, error)
    values (
      ${crypto.randomUUID()},
      ${entry.bookingId},
      ${entry.channel},
      ${entry.recipient},
      ${entry.eventType},
      ${entry.status},
      ${entry.messageId ?? ""},
      ${(entry.error ?? "").slice(0, 400)}
    )
  `;
}

async function sendResendEmail(
  cfg: NotificationStoredConfig,
  input: { to: string; subject: string; text: string },
): Promise<{ status: "sent" | "failed" | "unconfigured"; messageId: string; error: string }> {
  if (!isEmailConfigured(cfg)) {
    return {
      status: "unconfigured",
      messageId: "",
      error: "Email provider is not configured. Configure Resend in /admin → Integrations.",
    };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: cfg.fromEmail,
        to: [input.to],
        subject: input.subject,
        text: input.text,
      }),
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok || !body.id) {
      return { status: "failed", messageId: "", error: body.message || `Resend HTTP ${res.status}` };
    }
    return { status: "sent", messageId: body.id, error: "" };
  } catch (err) {
    return { status: "failed", messageId: "", error: err instanceof Error ? err.message : "Email network error" };
  }
}

async function loadBookingSummary(sql: Sql, bookingId: string) {
  const rows = await sql<{
    public_code: string;
    guest_name: string | null;
    guest_phone: string | null;
    guest_email: string;
    model_name: string;
    pickup_at: unknown;
    return_at: unknown;
    city: string;
    total_paise: number;
  }>`
    select b.public_code, b.guest_name, b.guest_phone, b.guest_email,
           m.name as model_name, b.pickup_at, b.return_at, l.city,
           coalesce((b.quote->>'payableNowPaise')::int, 0) as total_paise
      from bookings b
      join models m on m.slug = b.model_slug
      join locations l on l.id = b.location_id
     where b.id = ${bookingId}
  `;
  return rows[0] ?? null;
}

export async function sendBookingConfirmedNotifications(
  sql: Sql,
  input: { bookingId: string; paymentReference: string; bookingUrl?: string },
) {
  const summary = await loadBookingSummary(sql, input.bookingId);
  if (!summary) return;
  const emailCfg = await loadNotificationConfig(sql);
  const smsCfg = await loadSmsConfig(sql);
  const totalLabel = inr(summary.total_paise);
  const period = `${when(String(summary.pickup_at))} → ${when(String(summary.return_at))}`;

  // 1. Admin immediate notification (Email)
  const adminRecipient = emailCfg.adminEmail || process.env.ADMIN_EMAIL?.trim() || "";
  if (adminRecipient) {
    const res = await sendResendEmail(emailCfg, {
      to: adminRecipient,
      subject: `[JPR Cars] Paid Booking Confirmed — ${summary.public_code}`,
      text: [
        `Booking ${summary.public_code} is confirmed and paid.`,
        `Customer: ${summary.guest_name || "Guest"} (${summary.guest_phone || "N/A"})`,
        `Vehicle: ${summary.model_name}`,
        `City: ${summary.city}`,
        `Schedule: ${period}`,
        `Amount Paid: ${totalLabel}`,
        `Payment Reference: ${input.paymentReference || "N/A"}`,
      ].join("\n"),
    });
    await logAttempt(sql, {
      bookingId: input.bookingId,
      channel: "email",
      recipient: adminRecipient,
      eventType: "admin_new_booking",
      status: res.status,
      messageId: res.messageId,
      error: res.error,
    });
  }

  // 2. Admin immediate notification (SMS)
  if (emailCfg.adminPhone && isSmsConfigured(smsCfg)) {
    const sms = await sendRealSms(
      smsCfg,
      emailCfg.adminPhone,
      `JPR Cars Paid Booking ${summary.public_code}: ${summary.model_name}, ${summary.city}, ${totalLabel}. Ref: ${input.paymentReference}`,
    );
    await logAttempt(sql, {
      bookingId: input.bookingId,
      channel: "sms",
      recipient: emailCfg.adminPhone,
      eventType: "admin_new_booking",
      status: sms.status,
      messageId: sms.messageId,
      error: sms.error,
    });
  }

  // 3. Customer booking confirmation (Email)
  if (summary.guest_email) {
    const res = await sendResendEmail(emailCfg, {
      to: summary.guest_email,
      subject: `JPR Cars Booking Confirmed — ${summary.public_code}`,
      text: [
        `Dear ${summary.guest_name || "Customer"},`,
        "",
        `Your self-drive booking with JPR Cars is confirmed.`,
        `Booking ID: ${summary.public_code}`,
        `Vehicle: ${summary.model_name}`,
        `Pickup City: ${summary.city}`,
        `Schedule: ${period}`,
        `Amount Paid: ${totalLabel}`,
        `Payment Reference: ${input.paymentReference}`,
        input.bookingUrl ? `View receipt & booking: ${input.bookingUrl}` : "",
        "",
        "Bring your original driving licence and government ID at handover.",
        "JPR Cars — Powered by XConversionLab",
      ].filter(Boolean).join("\n"),
    });
    await logAttempt(sql, {
      bookingId: input.bookingId,
      channel: "email",
      recipient: summary.guest_email,
      eventType: "booking_confirmed",
      status: res.status,
      messageId: res.messageId,
      error: res.error,
    });
  }

  // 4. Customer confirmation (SMS)
  if (summary.guest_phone) {
    const sms = await sendRealSms(
      smsCfg,
      summary.guest_phone,
      `JPR Cars confirmed! Booking ${summary.public_code} (${summary.model_name}). Paid ${totalLabel}. Ref: ${input.paymentReference}.`,
    );
    await logAttempt(sql, {
      bookingId: input.bookingId,
      channel: "sms",
      recipient: summary.guest_phone,
      eventType: "booking_confirmed",
      status: sms.status,
      messageId: sms.messageId,
      error: sms.error,
    });
  }
}

export async function sendOutstationRequestedNotification(sql: Sql, bookingId: string) {
  const summary = await loadBookingSummary(sql, bookingId);
  if (!summary) return;
  const emailCfg = await loadNotificationConfig(sql);
  const adminRecipient = emailCfg.adminEmail || process.env.ADMIN_EMAIL?.trim() || "";
  if (!adminRecipient) return;
  const res = await sendResendEmail(emailCfg, {
    to: adminRecipient,
    subject: `[JPR Cars] Outstation Approval Needed — ${summary.public_code}`,
    text: [
      `New outstation booking ${summary.public_code} requires delivery charge & lead-time approval before payment.`,
      `Customer: ${summary.guest_name || "Guest"} (${summary.guest_phone || "N/A"})`,
      `Vehicle: ${summary.model_name}`,
      `City: ${summary.city}`,
      `Schedule: ${when(String(summary.pickup_at))} → ${when(String(summary.return_at))}`,
      `Estimated Total: ${inr(summary.total_paise)}`,
    ].join("\n"),
  });
  await logAttempt(sql, {
    bookingId,
    channel: "email",
    recipient: adminRecipient,
    eventType: "outstation_requested",
    status: res.status,
    messageId: res.messageId,
    error: res.error,
  });
}

export async function sendOutstationApprovedNotification(
  sql: Sql,
  input: { bookingId: string; note?: string },
) {
  const summary = await loadBookingSummary(sql, input.bookingId);
  if (!summary) return;
  const emailCfg = await loadNotificationConfig(sql);
  const smsCfg = await loadSmsConfig(sql);
  const totalLabel = inr(summary.total_paise);

  if (summary.guest_email) {
    const res = await sendResendEmail(emailCfg, {
      to: summary.guest_email,
      subject: `JPR Cars Delivery Approved — Complete Payment for ${summary.public_code}`,
      text: [
        `Dear ${summary.guest_name || "Customer"},`,
        "",
        `Your outstation delivery request (${summary.public_code}) has been approved.`,
        `Approved Total (including delivery, GST & refundable deposit): ${totalLabel}`,
        input.note ? `Desk note: ${input.note}` : "",
        "",
        "Return to your booking link to complete secure online payment.",
        "JPR Cars — Powered by XConversionLab",
      ].filter(Boolean).join("\n"),
    });
    await logAttempt(sql, {
      bookingId: input.bookingId,
      channel: "email",
      recipient: summary.guest_email,
      eventType: "outstation_approved",
      status: res.status,
      messageId: res.messageId,
      error: res.error,
    });
  }

  if (summary.guest_phone) {
    const sms = await sendRealSms(
      smsCfg,
      summary.guest_phone,
      `JPR Cars: Delivery approved for ${summary.public_code}. Total ${totalLabel}. Please complete payment using your booking link.`,
    );
    await logAttempt(sql, {
      bookingId: input.bookingId,
      channel: "sms",
      recipient: summary.guest_phone,
      eventType: "outstation_approved",
      status: sms.status,
      messageId: sms.messageId,
      error: sms.error,
    });
  }
}
