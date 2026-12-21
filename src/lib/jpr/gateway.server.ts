import { createHmac, timingSafeEqual } from "node:crypto";
import { getSql, type Sql } from "@/lib/db";

type RazorpayEvent = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        amount?: number;
        notes?: Record<string, string>;
      };
    };
  };
};

export type RazorpayStoredConfig = {
  enabled: boolean;
  keyId: string;
  webhookSecret: string;
};

export type RazorpayPublicConfig = {
  enabled: boolean;
  configured: boolean;
  keyId: string;
  hasWebhookSecret: boolean;
};

function parseConfig(raw: unknown): RazorpayStoredConfig {
  let obj: unknown = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw) as unknown;
    } catch {
      obj = {};
    }
  }
  const record = obj && typeof obj === "object" ? (obj as Record<string, unknown>) : {};
  return {
    enabled: Boolean(record.enabled),
    keyId: typeof record.keyId === "string" ? record.keyId.trim() : "",
    webhookSecret: typeof record.webhookSecret === "string" ? record.webhookSecret.trim() : "",
  };
}

export async function loadRazorpayConfig(sql?: Sql): Promise<RazorpayStoredConfig> {
  const db = sql ?? (await getSql());
  const rows = await db<{ value: unknown }>`
    select value from business_config where key = 'razorpay_settings'
  `;
  return parseConfig(rows[0]?.value);
}

export async function getRazorpayPublicConfig(sql?: Sql): Promise<RazorpayPublicConfig> {
  const cfg = await loadRazorpayConfig(sql);
  const configured = Boolean(cfg.enabled && cfg.keyId && cfg.webhookSecret);
  return {
    enabled: cfg.enabled,
    configured,
    keyId: cfg.keyId,
    hasWebhookSecret: Boolean(cfg.webhookSecret),
  };
}

export async function isRazorpayConfigured(sql?: Sql): Promise<boolean> {
  const cfg = await loadRazorpayConfig(sql);
  return Boolean(cfg.enabled && cfg.keyId && cfg.webhookSecret);
}

export async function handleRazorpayWebhook(request: Request) {
  const sql = await getSql();
  const cfg = await loadRazorpayConfig(sql);
  if (!cfg.enabled || !cfg.keyId || !cfg.webhookSecret) {
    return Response.json(
      {
        configured: false,
        error: "Razorpay is disabled. Use booking enquiries and manual payment recording at the desk.",
      },
      { status: 503 },
    );
  }
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  const expected = createHmac("sha256", cfg.webhookSecret).update(raw).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return new Response("invalid signature", { status: 400 });
  }
  let event: RazorpayEvent;
  try {
    event = JSON.parse(raw) as RazorpayEvent;
  } catch {
    return new Response("invalid json", { status: 400 });
  }
  if (event.event !== "payment.captured") return Response.json({ ignored: true });
  const entity = event.payload?.payment?.entity;
  const paymentId = entity?.id;
  const bookingId = entity?.notes?.booking_id;
  const amount = entity?.amount;
  if (!paymentId || !bookingId || typeof amount !== "number") {
    return Response.json({ error: "missing payment fields" }, { status: 400 });
  }
  const seen = await sql<{ id: string }>`select id from payments where gateway_payment_id = ${paymentId}`;
  if (seen.length) return Response.json({ ok: true, duplicate: true });
  const open = await sql<{ id: string; amount_paise: number }>`
    select id, amount_paise from payments
    where booking_id = ${bookingId} and kind = 'rent' and status in ('initiated', 'reference_submitted')
  `;
  const row = open[0];
  if (!row || row.amount_paise !== amount) {
    await sql`insert into audit_log (actor_id, action, entity, entity_id, detail)
      values ('razorpay', 'payment.mismatch', 'booking', ${bookingId}, ${JSON.stringify({ paymentId, amount, expected: row?.amount_paise ?? null })}::jsonb)`;
    return Response.json({ ok: false, mismatch: true });
  }
  await sql`update payments set status = 'captured', gateway = 'razorpay', gateway_payment_id = ${paymentId}, captured_at = now(), captured_by = 'razorpay'
    where id = ${row.id} and status in ('initiated', 'reference_submitted')`;
  await sql`update bookings set status = 'confirmed', expires_at = null, updated_at = now()
    where id = ${bookingId} and status = 'payment_due'`;
  await sql`insert into booking_events (id, booking_id, actor_id, from_status, to_status, note)
    values (${crypto.randomUUID()}, ${bookingId}, 'razorpay', 'payment_due', 'confirmed', ${"Gateway captured " + paymentId})`;
  return Response.json({ ok: true });
}
