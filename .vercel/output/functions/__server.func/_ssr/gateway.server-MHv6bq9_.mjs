import { s as __exportAll } from "./ssr.mjs";
import { createHmac, timingSafeEqual } from "node:crypto";
import { u as getSql } from "./sheet-BFL3o23A.mjs";
// node_modules/.nitro/vite/services/ssr/assets/gateway.server-MHv6bq9_.js
var gateway_server_exports = /* @__PURE__ */ __exportAll({
	getRazorpayPublicConfig: () => getRazorpayPublicConfig,
	loadRazorpayConfig: () => loadRazorpayConfig
});
function parseConfig(raw) {
	let obj = raw;
	if (typeof raw === "string") try {
		obj = JSON.parse(raw);
	} catch {
		obj = {};
	}
	const record = obj && typeof obj === "object" ? obj : {};
	return {
		enabled: Boolean(record.enabled),
		keyId: typeof record.keyId === "string" ? record.keyId.trim() : "",
		webhookSecret: typeof record.webhookSecret === "string" ? record.webhookSecret.trim() : ""
	};
}
async function loadRazorpayConfig(sql) {
	return parseConfig((await (sql ?? await getSql())`
    select value from business_config where key = 'razorpay_settings'
  `)[0]?.value);
}
async function getRazorpayPublicConfig(sql) {
	const cfg = await loadRazorpayConfig(sql);
	const configured = Boolean(cfg.enabled && cfg.keyId && cfg.webhookSecret);
	return {
		enabled: cfg.enabled,
		configured,
		keyId: cfg.keyId,
		hasWebhookSecret: Boolean(cfg.webhookSecret)
	};
}
async function handleRazorpayWebhook(request) {
	const sql = await getSql();
	const cfg = await loadRazorpayConfig(sql);
	if (!cfg.enabled || !cfg.keyId || !cfg.webhookSecret) return Response.json({
		configured: false,
		error: "Razorpay is disabled. Use booking enquiries and manual payment recording at the desk."
	}, { status: 503 });
	const raw = await request.text();
	const signature = request.headers.get("x-razorpay-signature") ?? "";
	const expected = createHmac("sha256", cfg.webhookSecret).update(raw).digest("hex");
	const a = Buffer.from(expected);
	const b = Buffer.from(signature);
	if (a.length !== b.length || !timingSafeEqual(a, b)) return new Response("invalid signature", { status: 400 });
	let event;
	try {
		event = JSON.parse(raw);
	} catch {
		return new Response("invalid json", { status: 400 });
	}
	if (event.event !== "payment.captured") return Response.json({ ignored: true });
	const entity = event.payload?.payment?.entity;
	const paymentId = entity?.id;
	const bookingId = entity?.notes?.booking_id;
	const amount = entity?.amount;
	if (!paymentId || !bookingId || typeof amount !== "number") return Response.json({ error: "missing payment fields" }, { status: 400 });
	if ((await sql`select id from payments where gateway_payment_id = ${paymentId}`).length) return Response.json({
		ok: true,
		duplicate: true
	});
	const row = (await sql`
    select id, amount_paise from payments
    where booking_id = ${bookingId} and kind = 'rent' and status in ('initiated', 'reference_submitted')
  `)[0];
	if (!row || row.amount_paise !== amount) {
		await sql`insert into audit_log (actor_id, action, entity, entity_id, detail)
      values ('razorpay', 'payment.mismatch', 'booking', ${bookingId}, ${JSON.stringify({
			paymentId,
			amount,
			expected: row?.amount_paise ?? null
		})}::jsonb)`;
		return Response.json({
			ok: false,
			mismatch: true
		});
	}
	await sql`update payments set status = 'captured', gateway = 'razorpay', gateway_payment_id = ${paymentId}, captured_at = now(), captured_by = 'razorpay'
    where id = ${row.id} and status in ('initiated', 'reference_submitted')`;
	await sql`update bookings set status = 'confirmed', expires_at = null, updated_at = now()
    where id = ${bookingId} and status = 'payment_due'`;
	await sql`insert into booking_events (id, booking_id, actor_id, from_status, to_status, note)
    values (${crypto.randomUUID()}, ${bookingId}, 'razorpay', 'payment_due', 'confirmed', ${"Gateway captured " + paymentId})`;
	return Response.json({ ok: true });
}
export { handleRazorpayWebhook as n, gateway_server_exports as t };
