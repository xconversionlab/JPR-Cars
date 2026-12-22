import { s as __exportAll } from "./ssr.mjs";
import { createHmac, timingSafeEqual } from "node:crypto";
import { u as getSql } from "./sheet-BAVQFJQx.mjs";
// node_modules/.nitro/vite/services/ssr/assets/gateway.server-DHvqdPhW.js
var gateway_server_exports = /* @__PURE__ */ __exportAll({
	createRazorpayOrder: () => createRazorpayOrder,
	getRazorpayPublicConfig: () => getRazorpayPublicConfig,
	loadRazorpayConfig: () => loadRazorpayConfig,
	verifyRazorpaySignatureAndCapture: () => verifyRazorpaySignatureAndCapture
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
		keySecret: typeof record.keySecret === "string" ? record.keySecret.trim() : "",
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
	const configured = Boolean(cfg.enabled && cfg.keyId && cfg.keySecret);
	return {
		enabled: cfg.enabled,
		configured,
		keyId: cfg.keyId,
		hasKeySecret: Boolean(cfg.keySecret),
		hasWebhookSecret: Boolean(cfg.webhookSecret)
	};
}
async function createRazorpayOrder(sql, input) {
	const cfg = await loadRazorpayConfig(sql);
	if (!cfg.enabled || !cfg.keyId || !cfg.keySecret) throw new Error("Online payments are not configured yet. Enable Razorpay in /admin → Integrations with live credentials.");
	const authHeader = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64");
	const res = await fetch("https://api.razorpay.com/v1/orders", {
		method: "POST",
		headers: {
			Authorization: `Basic ${authHeader}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			amount: input.amountPaise,
			currency: "INR",
			receipt: input.publicCode,
			notes: {
				booking_id: input.bookingId,
				public_code: input.publicCode
			}
		})
	});
	const body = await res.json().catch(() => ({}));
	if (!res.ok || !body.id) throw new Error(body.error?.description || `Razorpay order creation failed (HTTP ${res.status}).`);
	await sql`
    update payments
       set gateway = 'razorpay',
           gateway_order_id = ${body.id}
     where id = ${input.paymentRowId}
       and status in ('initiated', 'reference_submitted')
  `;
	return {
		orderId: body.id,
		keyId: cfg.keyId,
		amountPaise: body.amount ?? input.amountPaise,
		currency: body.currency ?? "INR"
	};
}
async function verifyRazorpaySignatureAndCapture(sql, input) {
	const cfg = await loadRazorpayConfig(sql);
	if (!cfg.enabled || !cfg.keyId || !cfg.keySecret) throw new Error("Online payment verification is unavailable because Razorpay is not configured.");
	const expected = createHmac("sha256", cfg.keySecret).update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`).digest("hex");
	const a = Buffer.from(expected);
	const b = Buffer.from(input.razorpaySignature.trim());
	if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("Payment signature verification failed.");
	if ((await sql`
    select id from payments where gateway_payment_id = ${input.razorpayPaymentId} and status = 'captured'
  `).length) return {
		ok: true,
		duplicate: true
	};
	const authHeader = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64");
	const apiRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(input.razorpayPaymentId)}`, { headers: { Authorization: `Basic ${authHeader}` } });
	if (!apiRes.ok) throw new Error(`Could not confirm payment status with Razorpay (HTTP ${apiRes.status}).`);
	const payment = await apiRes.json().catch(() => ({}));
	if (payment.order_id !== input.razorpayOrderId || payment.currency !== "INR" || payment.status !== "captured" && payment.status !== "authorized") throw new Error("Payment could not be confirmed as paid by Razorpay.");
	const row = (await sql`
    select id, amount_paise from payments
     where booking_id = ${input.bookingId}
       and kind = 'rent'
       and gateway_order_id = ${input.razorpayOrderId}
       and status in ('initiated', 'reference_submitted')
  `)[0];
	if (!row) throw new Error("No open payment order matches this booking.");
	if (payment.amount !== row.amount_paise) {
		await sql`insert into audit_log (actor_id, action, entity, entity_id, detail)
      values ('razorpay', 'payment.mismatch', 'booking', ${input.bookingId}, ${JSON.stringify({
			paymentId: input.razorpayPaymentId,
			orderId: input.razorpayOrderId,
			amount: payment.amount,
			expected: row.amount_paise
		})}::jsonb)`;
		throw new Error("Payment amount does not match the booking total.");
	}
	await sql`
    update payments
       set status = 'captured',
           gateway = 'razorpay',
           gateway_payment_id = ${input.razorpayPaymentId},
           reference = ${input.razorpayPaymentId},
           captured_at = now(),
           captured_by = 'razorpay'
     where id = ${row.id} and status in ('initiated', 'reference_submitted')
  `;
	await sql`
    update bookings
       set status = 'confirmed',
           expires_at = null,
           updated_at = now()
     where id = ${input.bookingId} and status = 'payment_due'
  `;
	await sql`
    insert into booking_events (id, booking_id, actor_id, from_status, to_status, note)
    values (${crypto.randomUUID()}, ${input.bookingId}, 'razorpay', 'payment_due', 'confirmed', ${"Verified online payment " + input.razorpayPaymentId})
  `;
	return {
		ok: true,
		duplicate: false
	};
}
async function handleRazorpayWebhook(request) {
	const sql = await getSql();
	const cfg = await loadRazorpayConfig(sql);
	if (!cfg.enabled || !cfg.keyId || !cfg.webhookSecret) return Response.json({
		configured: false,
		error: "Razorpay webhook is disabled. Configure live credentials in /admin → Integrations."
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
	const orderId = entity?.order_id;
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
			orderId,
			amount,
			expected: row?.amount_paise ?? null
		})}::jsonb)`;
		return Response.json({
			ok: false,
			mismatch: true
		});
	}
	await sql`
    update payments
       set status = 'captured',
           gateway = 'razorpay',
           gateway_order_id = coalesce(${orderId ?? null}, gateway_order_id),
           gateway_payment_id = ${paymentId},
           reference = ${paymentId},
           captured_at = now(),
           captured_by = 'razorpay'
     where id = ${row.id} and status in ('initiated', 'reference_submitted')
  `;
	await sql`
    update bookings set status = 'confirmed', expires_at = null, updated_at = now()
     where id = ${bookingId} and status = 'payment_due'
  `;
	await sql`
    insert into booking_events (id, booking_id, actor_id, from_status, to_status, note)
    values (${crypto.randomUUID()}, ${bookingId}, 'razorpay', 'payment_due', 'confirmed', ${"Webhook verified payment " + paymentId})
  `;
	try {
		const { sendBookingConfirmedNotifications } = await import("./notifications.server-Ome8FtC8.mjs");
		await sendBookingConfirmedNotifications(sql, {
			bookingId,
			paymentReference: paymentId
		});
	} catch {}
	return Response.json({ ok: true });
}
export { handleRazorpayWebhook as n, gateway_server_exports as t };
