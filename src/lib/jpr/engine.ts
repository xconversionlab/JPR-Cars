/** Server-side fare maths. The browser may display the result; it never decides it. */

export type PriceRow = {
  hourly_paise: number;
  daily_paise: number;
  weekly_paise: number;
  monthly_paise: number;
  included_km_per_day: number;
  extra_km_paise: number;
  unlimited_per_day_paise: number;
  fuel_inclusive_per_day_paise: number;
  weekend_surcharge_pct: number;
  min_hours: number;
};

export type Policy = {
  gst_pct: number;
  free_cancel_hours: number;
  cancel_fee_pct: number;
  cancel_fee_pct_after_start: number;
  late_per_hour_paise: number;
  fuel_short_per_10pct_paise: number;
  fuel_service_fee_paise: number;
  delivery_rate_per_km_paise: number;
  default_deposit_paise: number;
  speed_limit_kmh: number;
  speed_tier1_max_kmh: number;
  speed_tier1_fee_paise: number;
  speed_tier2_fee_paise: number;
  cleaning_fee_paise: number;
  reservation_hold_minutes: number;
  payment_hold_hours: number;
  max_days: number;
  support_phone: string;
  support_email: string;
  hub_address: string;
  terms_version: string;
  legal_name: string;
  operator: string;
  currency: string;
};

export type SeasonRow = {
  name: string;
  starts_on: string;
  ends_on: string;
  surcharge_pct: number;
};

export type CouponRow = {
  code: string;
  kind: "percent" | "flat";
  amount: number;
  min_days: number;
};

export type QuoteLine = { code: string; paise: number };

export type Quote = {
  hours: number;
  billingDays: number;
  mode: "hourly" | "daily" | "weekly" | "monthly";
  lines: QuoteLine[];
  seasonNames: string[];
  discountPaise: number;
  coupon: string | null;
  taxablePaise: number;
  gstPct: number;
  gstPaise: number;
  rentTotalPaise: number;
  depositPaise: number;
  payableNowPaise: number;
  includedKm: number | null;
  extraKmPaise: number;
  weekendSurchargePct: number;
  isHub?: boolean;
  distanceKm?: number;
  transitHours?: number;
  deliveryRatePerKmPaise?: number;
};

const IST = 5.5 * 60 * 60 * 1000;

export function istParts(d: Date) {
  const x = new Date(d.getTime() + IST);
  return {
    y: x.getUTCFullYear(),
    m: x.getUTCMonth() + 1,
    d: x.getUTCDate(),
    wd: x.getUTCDay(),
    hh: x.getUTCHours(),
    mm: x.getUTCMinutes(),
  };
}

function ymd(p: { y: number; m: number; d: number }) {
  return p.y * 10000 + p.m * 100 + p.d;
}

function calendarDates(pickup: Date, ret: Date) {
  const start = istParts(pickup);
  const last = istParts(new Date(ret.getTime() - 1));
  const out: { y: number; m: number; d: number; wd: number }[] = [];
  let t = Date.UTC(start.y, start.m - 1, start.d);
  const endT = Date.UTC(last.y, last.m - 1, last.d);
  for (; t <= endT; t += 86400000) {
    const x = new Date(t);
    out.push({
      y: x.getUTCFullYear(),
      m: x.getUTCMonth() + 1,
      d: x.getUTCDate(),
      wd: x.getUTCDay(),
    });
  }
  return out;
}

function minutesOfDay(d: Date) {
  const p = istParts(d);
  return p.hh * 60 + p.mm;
}

function parseHHMM(value: string) {
  const [h, m] = value.split(":").map((n) => Number(n));
  if (!Number.isFinite(h) || !Number.isFinite(m)) {
    throw new Error("Operating hours are not configured.");
  }
  return h * 60 + m;
}

function withinHours(d: Date, open: string, close: string) {
  const mins = minutesOfDay(d);
  return mins >= parseHHMM(open) && mins <= parseHHMM(close);
}

const NUM_KEYS = [
  "gst_pct",
  "free_cancel_hours",
  "cancel_fee_pct",
  "cancel_fee_pct_after_start",
  "late_per_hour_paise",
  "fuel_short_per_10pct_paise",
  "fuel_service_fee_paise",
  "delivery_rate_per_km_paise",
  "default_deposit_paise",
  "speed_limit_kmh",
  "speed_tier1_max_kmh",
  "speed_tier1_fee_paise",
  "speed_tier2_fee_paise",
  "cleaning_fee_paise",
  "reservation_hold_minutes",
  "payment_hold_hours",
  "max_days",
] as const;

const STR_KEYS = ["legal_name", "operator", "currency"] as const;
const OPT_STR_KEYS = ["support_phone", "support_email", "hub_address", "terms_version"] as const;

export function asPolicy(value: unknown): Policy {
  if (!value || typeof value !== "object") {
    throw new Error("Business policies are not configured.");
  }
  const o = value as Record<string, unknown>;
  for (const key of NUM_KEYS) {
    if (typeof o[key] !== "number" || !Number.isFinite(o[key])) {
      throw new Error("Business policies are incomplete. Finish them in the operations desk.");
    }
  }
  for (const key of STR_KEYS) {
    if (typeof o[key] !== "string" || !o[key]) {
      throw new Error("Business policies are incomplete. Finish them in the operations desk.");
    }
  }
  for (const key of OPT_STR_KEYS) {
    if (o[key] != null && typeof o[key] !== "string") {
      throw new Error("Business policies are incomplete. Finish them in the operations desk.");
    }
  }
  return {
    ...o,
    support_phone: typeof o.support_phone === "string" ? o.support_phone : "",
    support_email: typeof o.support_email === "string" ? o.support_email : "",
    hub_address: typeof o.hub_address === "string" && o.hub_address.trim() ? o.hub_address : "Coimbatore",
    terms_version: typeof o.terms_version === "string" && o.terms_version.trim() ? o.terms_version : "2027.1",
  } as Policy;
}

export function computeQuote(input: {
  pickup: Date;
  returnAt: Date;
  price: PriceRow;
  depositPaise: number;
  deliveryFeePaise: number;
  isHub: boolean;
  distanceKm: number;
  transitHours: number;
  returnIsHub?: boolean;
  returnDistanceKm?: number;
  returnTransitHours?: number;
  returnDeliveryFeePaise?: number;
  fulfillment: "doorstep" | "self";
  kmPlan: "fixed" | "unlimited";
  fuelPlan: "inclusive" | "exclusive";
  policy: Policy;
  seasons: SeasonRow[];
  coupon: CouponRow | null;
  open: string;
  close: string;
}): Quote {
  const ms = input.returnAt.getTime() - input.pickup.getTime();
  if (!(ms > 0)) throw new Error("Return must be after pickup.");
  const hours = Math.ceil(ms / 3_600_000);
  if (hours < input.price.min_hours) {
    throw new Error(`This car has a minimum rental of ${input.price.min_hours} hours.`);
  }
  if (hours > input.policy.max_days * 24) {
    throw new Error(`Rentals longer than ${input.policy.max_days} days need the desk.`);
  }
  if (!withinHours(input.pickup, input.open, input.close) || !withinHours(input.returnAt, input.open, input.close)) {
    throw new Error(`The desk is open ${input.open}–${input.close} IST. Choose times inside those hours.`);
  }

  let mode: Quote["mode"];
  let base: number;
  let billingDays: number;
  if (hours < 24) {
    mode = "hourly";
    billingDays = 1;
    base = Math.min(input.price.hourly_paise * hours, input.price.daily_paise);
  } else {
    const days = Math.ceil(hours / 24);
    billingDays = days;
    if (days >= 28) {
      mode = "monthly";
      base = input.price.monthly_paise * Math.ceil(days / 30);
    } else if (days >= 7) {
      mode = "weekly";
      const weeks = Math.floor(days / 7);
      const rem = days % 7;
      base = weeks * input.price.weekly_paise + rem * input.price.daily_paise;
    } else {
      mode = "daily";
      base = days * input.price.daily_paise;
    }
  }

  const dates = calendarDates(input.pickup, input.returnAt);
  const weekendDays = dates.filter((d) => d.wd === 0 || d.wd === 6).length;
  const weekendPaise = Math.round(
    base * (input.price.weekend_surcharge_pct / 100) * (weekendDays / Math.max(dates.length, 1)),
  );

  let seasonPaise = 0;
  const seasonNames = new Set<string>();
  for (const day of dates) {
    const key = ymd(day);
    let pct = 0;
    let name = "";
    for (const season of input.seasons) {
      const start = Number(season.starts_on.slice(0, 4)) * 10000
        + Number(season.starts_on.slice(5, 7)) * 100
        + Number(season.starts_on.slice(8, 10));
      const end = Number(season.ends_on.slice(0, 4)) * 10000
        + Number(season.ends_on.slice(5, 7)) * 100
        + Number(season.ends_on.slice(8, 10));
      if (key >= start && key <= end && season.surcharge_pct > pct) {
        pct = season.surcharge_pct;
        name = season.name;
      }
    }
    if (pct > 0) {
      seasonNames.add(name);
      seasonPaise += Math.round((base * (pct / 100)) / dates.length);
    }
  }

  const unlimitedPaise = input.kmPlan === "unlimited" ? input.price.unlimited_per_day_paise * billingDays : 0;
  const fuelPaise = input.fuelPlan === "inclusive" ? input.price.fuel_inclusive_per_day_paise * billingDays : 0;
  const rental = base + weekendPaise + seasonPaise + unlimitedPaise + fuelPaise;

  let discount = 0;
  let couponCode: string | null = null;
  if (input.coupon) {
    if (billingDays < input.coupon.min_days) {
      throw new Error(`This coupon needs at least ${input.coupon.min_days} billing days.`);
    }
    discount = input.coupon.kind === "percent"
      ? Math.round(rental * (input.coupon.amount / 100))
      : Math.min(input.coupon.amount, rental);
    couponCode = input.coupon.code;
  }

  // Coimbatore hub collection is free; outstation legs pay published charge out and/or back.
  const delivery = input.isHub
    ? 0
    : input.distanceKm > 0
      ? input.distanceKm * input.policy.delivery_rate_per_km_paise
      : input.deliveryFeePaise;
  const retIsHub = input.returnIsHub ?? input.isHub;
  const retDistKm = input.returnDistanceKm ?? input.distanceKm;
  const retFallbackFee = input.returnDeliveryFeePaise ?? input.deliveryFeePaise;
  const collection = retIsHub
    ? 0
    : retDistKm > 0
      ? retDistKm * input.policy.delivery_rate_per_km_paise
      : retFallbackFee;
  const taxable = rental - discount + delivery + collection;
  const gstPaise = Math.round(taxable * (input.policy.gst_pct / 100));
  const rentTotal = taxable + gstPaise;

  const lines: QuoteLine[] = [{ code: "base", paise: base }];
  if (weekendPaise) lines.push({ code: "weekend", paise: weekendPaise });
  if (seasonPaise) lines.push({ code: "season", paise: seasonPaise });
  if (unlimitedPaise) lines.push({ code: "unlimited", paise: unlimitedPaise });
  if (fuelPaise) lines.push({ code: "fuel", paise: fuelPaise });
  if (delivery) lines.push({ code: "delivery", paise: delivery });
  if (collection) lines.push({ code: "collection", paise: collection });

  return {
    hours,
    billingDays,
    mode,
    lines,
    seasonNames: [...seasonNames],
    discountPaise: discount,
    coupon: couponCode,
    taxablePaise: taxable,
    gstPct: input.policy.gst_pct,
    gstPaise,
    rentTotalPaise: rentTotal,
    depositPaise: input.depositPaise,
    payableNowPaise: rentTotal + input.depositPaise,
    includedKm: input.kmPlan === "unlimited" ? null : input.price.included_km_per_day * billingDays,
    extraKmPaise: input.price.extra_km_paise,
    weekendSurchargePct: input.price.weekend_surcharge_pct,
    isHub: input.isHub && (input.returnIsHub ?? input.isHub),
    distanceKm: Math.max(input.distanceKm, input.returnDistanceKm ?? input.distanceKm),
    transitHours: Math.max(input.transitHours, input.returnTransitHours ?? input.transitHours),
    deliveryRatePerKmPaise: input.policy.delivery_rate_per_km_paise,
  };
}

export function cancellationAmounts(input: {
  quote: Quote;
  pickup: Date;
  now: Date;
  status: string;
  policy: Policy;
  paymentCaptured: boolean;
}) {
  const prepay = ["reserved", "verification", "verification_rejected", "payment_due", "payment_failed"];
  if (!input.paymentCaptured || prepay.includes(input.status)) {
    return { feePaise: 0, refundPaise: 0, captured: input.paymentCaptured };
  }
  const hoursUntil = (input.pickup.getTime() - input.now.getTime()) / 3_600_000;
  let feePct = 0;
  if (input.now.getTime() >= input.pickup.getTime()) feePct = input.policy.cancel_fee_pct_after_start;
  else if (hoursUntil < input.policy.free_cancel_hours) feePct = input.policy.cancel_fee_pct;
  const feePaise = Math.round(input.quote.rentTotalPaise * (feePct / 100));
  const refundPaise = input.quote.depositPaise + (input.quote.rentTotalPaise - feePaise);
  return { feePaise, refundPaise, captured: true };
}

export function settlementAmounts(input: {
  quote: Quote;
  dailyPaise: number;
  scheduledReturn: Date;
  actualReturn: Date;
  startOdometer: number;
  endOdometer: number;
  startFuel: number;
  endFuel: number;
  fuelRefillPaise: number;
  fastagPaise: number;
  overspeed126Count: number;
  overspeed136Count: number;
  dirtyReturned: boolean;
  cleaningPaise: number;
  damagePaise: number;
  downtimeDays: number;
  challanPaise: number;
  otherPaise: number;
  policy: Policy;
}) {
  if (input.endOdometer < input.startOdometer) {
    throw new Error("The return odometer cannot be lower than the handover reading.");
  }
  const driven = input.endOdometer - input.startOdometer;
  const included = input.quote.includedKm;
  const extraKm = included == null ? 0 : Math.max(0, driven - included);
  const extraKmPaise = extraKm * input.quote.extraKmPaise;
  const lateMs = input.actualReturn.getTime() - input.scheduledReturn.getTime();
  const lateHours = lateMs > 0 ? Math.ceil(lateMs / 3_600_000) : 0;
  const latePaise = lateHours * input.policy.late_per_hour_paise;

  const fuelInclusive = input.quote.lines.some((l) => l.code === "fuel");
  const fuelShort = !fuelInclusive && (input.endFuel < input.startFuel || input.fuelRefillPaise > 0);
  const fuelRefillPaise = fuelShort ? Math.max(0, Math.round(input.fuelRefillPaise)) : 0;
  const fuelServiceFeePaise = fuelShort ? input.policy.fuel_service_fee_paise : 0;
  const fuelPaise = fuelRefillPaise + fuelServiceFeePaise;

  const fastagPaise = Math.max(0, Math.round(input.fastagPaise));
  const overspeed126Count = Math.max(0, Math.round(input.overspeed126Count));
  const overspeed136Count = Math.max(0, Math.round(input.overspeed136Count));
  const overspeedPaise =
    overspeed126Count * input.policy.speed_tier1_fee_paise +
    overspeed136Count * input.policy.speed_tier2_fee_paise;

  const cleaningPaise = input.dirtyReturned
    ? input.cleaningPaise > 0
      ? Math.round(input.cleaningPaise)
      : input.policy.cleaning_fee_paise
    : Math.max(0, Math.round(input.cleaningPaise));

  const damagePaise = Math.max(0, Math.round(input.damagePaise));
  const downtimeDays = Math.max(0, Math.round(input.downtimeDays));
  const downtimePaise = downtimeDays * Math.max(0, Math.round(input.dailyPaise));
  const challanPaise = Math.max(0, Math.round(input.challanPaise));
  const otherPaise = Math.max(0, Math.round(input.otherPaise));

  const charges =
    extraKmPaise +
    latePaise +
    fuelPaise +
    fastagPaise +
    overspeedPaise +
    cleaningPaise +
    damagePaise +
    downtimePaise +
    challanPaise +
    otherPaise;

  const deposit = input.quote.depositPaise;
  const refundPaise = Math.max(0, deposit - charges);
  const balanceDuePaise = Math.max(0, charges - deposit);
  return {
    driven,
    extraKm,
    extraKmPaise,
    lateHours,
    latePaise,
    fuelRefillPaise,
    fuelServiceFeePaise,
    fuelPaise,
    fastagPaise,
    overspeed126Count,
    overspeed136Count,
    overspeedPaise,
    cleaningPaise,
    damagePaise,
    downtimeDays,
    downtimePaise,
    challanPaise,
    otherPaise,
    charges,
    refundPaise,
    balanceDuePaise,
  };
}
