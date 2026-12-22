// node_modules/.nitro/vite/services/ssr/assets/format-BXVlgKx2.js
var IST = 198e5;
function inr(paise) {
	const rupees = paise / 100;
	return new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: paise % 100 === 0 ? 0 : 2
	}).format(rupees);
}
function when(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return iso;
	return new Intl.DateTimeFormat("en-IN", {
		timeZone: "Asia/Kolkata",
		day: "numeric",
		month: "short",
		hour: "2-digit",
		minute: "2-digit"
	}).format(d);
}
function istLocalToIso(local) {
	const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local);
	if (!match) throw new Error("Choose a pickup and return time.");
	const [, y, m, d, h, min] = match;
	const utc = Date.UTC(Number(y), Number(m) - 1, Number(d), Number(h), Number(min)) - IST;
	return new Date(utc).toISOString();
}
function isoToIstLocal(iso) {
	const x = new Date(new Date(iso).getTime() + IST);
	const p = (n) => String(n).padStart(2, "0");
	return `${x.getUTCFullYear()}-${p(x.getUTCMonth() + 1)}-${p(x.getUTCDate())}T${p(x.getUTCHours())}:${p(x.getUTCMinutes())}`;
}
function lineLabel(code) {
	return {
		base: "Base fare",
		weekend: "Weekend surcharge",
		season: "Seasonal surcharge",
		unlimited: "Unlimited kilometres",
		fuel: "Fuel included",
		delivery: "Delivery (out)",
		collection: "Return trip (back)"
	}[code] ?? code;
}
function statusLabel(status) {
	return {
		reserved: "Reserved",
		awaiting_approval: "Awaiting delivery approval",
		verification: "Verification",
		verification_rejected: "Documents rejected",
		payment_due: "Payment due",
		payment_failed: "Payment failed",
		confirmed: "Confirmed",
		preparing: "Preparing the car",
		handover: "Ready for handover",
		active: "On the road",
		returned: "Returned",
		inspection: "Inspection",
		settlement: "Settlement",
		deposit_refund: "Deposit refund",
		completed: "Completed",
		cancelled: "Cancelled",
		expired: "Expired"
	}[status] ?? status;
}
export { statusLabel as a, lineLabel as i, isoToIstLocal as n, when as o, istLocalToIso as r, inr as t };
