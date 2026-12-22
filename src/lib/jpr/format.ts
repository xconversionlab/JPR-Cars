const IST = 5.5 * 60 * 60 * 1000;

export function inr(paise: number) {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(rupees);
}

export function when(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function dayLabel(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function istLocalToIso(local: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local);
  if (!match) throw new Error("Choose a pickup and return time.");
  const [, y, m, d, h, min] = match;
  const utc = Date.UTC(Number(y), Number(m) - 1, Number(d), Number(h), Number(min)) - IST;
  return new Date(utc).toISOString();
}

export function isoToIstLocal(iso: string) {
  const x = new Date(new Date(iso).getTime() + IST);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${x.getUTCFullYear()}-${p(x.getUTCMonth() + 1)}-${p(x.getUTCDate())}T${p(x.getUTCHours())}:${p(x.getUTCMinutes())}`;
}

export function lineLabel(code: string) {
  const labels: Record<string, string> = {
    base: "Base fare",
    weekend: "Weekend surcharge",
    season: "Seasonal surcharge",
    unlimited: "Unlimited kilometres",
    fuel: "Fuel included",
    delivery: "Delivery (out)",
    collection: "Return trip (back)",
  };
  return labels[code] ?? code;
}

export function statusLabel(status: string) {
  const labels: Record<string, string> = {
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
    expired: "Expired",
  };
  return labels[status] ?? status;
}
