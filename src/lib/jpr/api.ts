import { createServerFn } from "@tanstack/react-start";
import { getSql, type Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  asPolicy,
  cancellationAmounts,
  computeQuote,
  settlementAmounts,
  type CouponRow,
  type Policy,
  type PriceRow,
  type Quote,
  type SeasonRow,
} from "@/lib/jpr/engine";
import {
  defaultChecklist,
  emptySheetCharges,
  normalizeCarMarks,
  normalizeChecklist,
  normalizeSheetCharges,
  type HandoverSheet,
} from "@/lib/jpr/sheet";

const IST = 5.5 * 60 * 60 * 1000;
const CATS = new Set(["hatchback", "sedan", "suv", "muv", "premium"]);
const TRANS = new Set(["manual", "automatic"]);
const FUELS = new Set(["petrol", "diesel", "electric"]);

type Detail = { [key: string]: string | number | boolean | null };

function detailOf(value: unknown): Detail {
  let raw: unknown = value;
  if (typeof value === "string") {
    try { raw = JSON.parse(value) as unknown; } catch { raw = {}; }
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Detail = {};
  for (const [key, item] of Object.entries(raw as Record<string, unknown>)) {
    if (item == null || typeof item === "string" || typeof item === "number" || typeof item === "boolean") out[key] = item ?? null;
    else out[key] = JSON.stringify(item);
  }
  return out;
}

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}
function str(value: unknown, field: string) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${field} is required.`);
  return value.trim();
}
function opt(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
function when(value: string, label: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new Error(`${label} is not a valid time.`);
  return d;
}
function stamp(value: unknown) {
  if (value == null) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}
function num(value: unknown) {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return 0;
  return n;
}
function json<T>(value: unknown): T {
  if (typeof value === "string") return JSON.parse(value) as T;
  return value as T;
}
function mapDb(error: unknown): never {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes("vehicle_overlap")) throw new Error("That vehicle is already committed for those times.");
  if (msg.includes("vehicle_maintenance")) throw new Error("That vehicle is in service during those times.");
  if (msg.includes("none_available")) throw new Error("No car of that model is free at this desk for those times.");
  if (msg.includes("coupon_used")) throw new Error("You have already used this coupon.");
  if (msg.includes("coupon_exhausted")) throw new Error("This coupon can no longer be applied.");
  if (msg.includes("payment_reference_required")) throw new Error("Enter the payment reference from the transfer.");
  if (msg.includes("idempotency_conflict")) throw new Error("This reservation key belongs to another driver.");
  if (msg.includes("bad_window")) throw new Error("Return must be after pickup.");
  throw error instanceof Error ? error : new Error(msg);
}
function publicCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  let tail = "";
  for (const b of bytes) tail += alphabet[b % alphabet.length];
  const now = new Date();
  return `JPR-${String(now.getUTCFullYear()).slice(2)}${String(now.getUTCMonth() + 1).padStart(2, "0")}-${tail}`;
}
function suggestedWindow(now = new Date()) {
  const x = new Date(now.getTime() + IST);
  const start = Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate() + 1, 10, 0) - IST;
  const end = Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate() + 2, 10, 0) - IST;
  return { pickup: new Date(start).toISOString(), returnAt: new Date(end).toISOString() };
}
function plans(input: Record<string, unknown>) {
  const kmPlan = input.kmPlan === "unlimited" ? "unlimited" : "fixed";
  const fuelPlan = input.fuelPlan === "inclusive" ? "inclusive" : "exclusive";
  const fulfillment = input.fulfillment === "doorstep" ? "doorstep" : "self";
  return { kmPlan, fuelPlan, fulfillment } as const;
}

async function bump(sql: Sql, bucket: string, limit: number) {
  const rows = await sql<{ hits: number }>`
    insert into rate_limits (bucket, hits, window_start) values (${bucket}, 1, now())
    on conflict (bucket) do update set
      hits = case when rate_limits.window_start < now() - interval '1 minute' then 1 else rate_limits.hits + 1 end,
      window_start = case when rate_limits.window_start < now() - interval '1 minute' then now() else rate_limits.window_start end
    returning hits
  `;
  if (num(rows[0]?.hits) > limit) throw new Error("Too many requests. Wait a minute and try again.");
}
async function sweep(sql: Sql) {
  const rows = await sql<{ id: string; from_status: string; customer_user_id: string | null; public_code: string }>`
    with due as (
      select id, status, customer_user_id, public_code from bookings
      where status in ('reserved', 'payment_due') and expires_at is not null and expires_at < now()
    )
    update bookings b set status = 'expired', updated_at = now()
    from due where b.id = due.id
    returning b.id, due.status as from_status, b.customer_user_id, b.public_code
  `;
  for (const row of rows) {
    await sql`insert into booking_events (id, booking_id, actor_id, from_status, to_status, note)
      values (${crypto.randomUUID()}, ${row.id}, 'system', ${row.from_status}, 'expired', 'The hold ended before the next step.')`;
    if (row.customer_user_id) {
      await sql`insert into notifications (id, user_id, title, body, href) values (
        ${crypto.randomUUID()}, ${row.customer_user_id}, 'Reservation expired',
        ${`${row.public_code} was released because the hold ended.`}, ${`/bookings/${row.id}`}
      )`;
    }
  }
}
async function audit(sql: Sql, actor: string, action: string, entity: string, entityId: string, detail: unknown) {
  await sql`insert into audit_log (actor_id, action, entity, entity_id, detail)
    values (${actor}, ${action}, ${entity}, ${entityId}, ${JSON.stringify(detail)}::jsonb)`;
}
async function notify(sql: Sql, userId: string | null, title: string, body: string, href: string) {
  if (!userId) return;
  await sql`insert into notifications (id, user_id, title, body, href)
    values (${crypto.randomUUID()}, ${userId}, ${title}, ${body}, ${href})`;
}
async function event(sql: Sql, bookingId: string, actor: string, from: string | null, to: string, note: string) {
  await sql`insert into booking_events (id, booking_id, actor_id, from_status, to_status, note)
    values (${crypto.randomUUID()}, ${bookingId}, ${actor}, ${from}, ${to}, ${note})`;
}
async function loadPolicy(sql: Sql) {
  const rows = await sql<{ value: unknown }>`select value from business_config where key = 'policies'`;
  return asPolicy(rows[0]?.value);
}
async function ensureProfile(sql: Sql, userId: string) {
  const users = await sql<{ name: string; email: string }>`
    select "name" as name, "email" as email from "user" where "id" = ${userId}
  `;
  await sql`
    insert into profiles (user_id, email, display_name)
    values (${userId}, ${users[0]?.email ?? ""}, ${users[0]?.name ?? "Driver"})
    on conflict (user_id) do update set email = excluded.email
  `;
  const rows = await sql<{
    user_id: string; email: string; display_name: string; phone: string; locale: string; role: string; licence_number: string;
  }>`select user_id, email, display_name, phone, locale, role, licence_number from profiles where user_id = ${userId}`;
  return rows[0];
}
async function requireAdmin(sql: Sql, userId: string) {
  const profile = await ensureProfile(sql, userId);
  if (profile.role !== "admin") throw new Error("You do not have operations access.");
  return profile;
}
function blockWindow(pickup: Date, returnAt: Date, transitHours: number) {
  const shift = Math.max(0, transitHours) * 3_600_000;
  return {
    blockStart: new Date(pickup.getTime() - shift),
    blockEnd: new Date(returnAt.getTime() + shift),
  };
}

async function countFree(sql: Sql, model: string, blockStart: Date, blockEnd: Date) {
  const rows = await sql<{ n: number }>`
    select count(*)::int as n from vehicles v
    join locations l on l.id = v.location_id
    where v.model_slug = ${model} and v.status = 'active'
      and (l.is_hub = true or v.location_id = 'cbe-rspuram')
      and not exists (
        select 1 from bookings b where b.vehicle_id = v.id
          and b.status in ('reserved','verification','payment_due','confirmed','preparing','handover','active','returned','inspection')
          and coalesce(b.block_start_at, b.pickup_at) < ${blockEnd.toISOString()}::timestamptz
          and coalesce(b.block_end_at, b.return_at) > ${blockStart.toISOString()}::timestamptz
      )
      and not exists (
        select 1 from maintenance m where m.vehicle_id = v.id
          and m.status in ('open','in_progress')
          and m.starts_at < ${blockEnd.toISOString()}::timestamptz
          and m.ends_at > ${blockStart.toISOString()}::timestamptz
      )
  `;
  return num(rows[0]?.n);
}

async function loadLocations(sql: Sql) {
  return sql<{
    id: string; city: string; name: string; address: string; lat: number; lng: number;
    delivery_fee_paise: number; operating_open: string; operating_close: string;
    is_hub: boolean; distance_km: number; transit_hours: number;
  }>`select id, city, name, address, lat, lng, delivery_fee_paise, operating_open, operating_close,
            is_hub, distance_km, transit_hours
     from locations where active = true order by is_hub desc, distance_km asc, city, name`;
}

async function priceFor(sql: Sql, input: {
  model: string; location: string; pickup: Date; returnAt: Date;
  kmPlan: "fixed" | "unlimited"; fuelPlan: "inclusive" | "exclusive"; fulfillment: "doorstep" | "self";
  coupon: string; userId: string | null;
}) {
  const models = await sql<{
    slug: string; name: string; deposit_paise: number; active: boolean; hero_image: string;
    hourly_paise: number; daily_paise: number; weekly_paise: number; monthly_paise: number;
    included_km_per_day: number; extra_km_paise: number; unlimited_per_day_paise: number;
    fuel_inclusive_per_day_paise: number; weekend_surcharge_pct: number; min_hours: number;
  }>`
    select m.slug, m.name, m.deposit_paise, m.active, m.hero_image,
           p.hourly_paise, p.daily_paise, p.weekly_paise, p.monthly_paise,
           p.included_km_per_day, p.extra_km_paise, p.unlimited_per_day_paise,
           p.fuel_inclusive_per_day_paise, p.weekend_surcharge_pct, p.min_hours
    from models m join model_prices p on p.model_slug = m.slug
    where m.slug = ${input.model}
  `;
  const model = models[0];
  if (!model || !model.active) throw new Error("That car is not on the fleet.");
  const locs = await sql<{
    id: string; delivery_fee_paise: number; operating_open: string; operating_close: string; active: boolean;
    name: string; city: string; is_hub: boolean; distance_km: number; transit_hours: number;
  }>`select id, delivery_fee_paise, operating_open, operating_close, active, name, city,
            is_hub, distance_km, transit_hours
     from locations where id = ${input.location}`;
  const location = locs[0];
  if (!location || !location.active) throw new Error("Choose a collection or delivery city.");
  const policy = await loadPolicy(sql);
  const seasons = await sql<SeasonRow>`
    select name, starts_on::text as starts_on, ends_on::text as ends_on, surcharge_pct
    from seasons where active = true
  `;
  let coupon: CouponRow | null = null;
  const code = input.coupon.trim().toUpperCase();
  if (code) {
    const rows = await sql<{ code: string; kind: "percent" | "flat"; amount: number; min_days: number; per_user: number }>`
      select code, kind, amount, min_days, per_user from coupons
      where code = ${code} and active = true
        and (starts_at is null or starts_at <= now())
        and (ends_at is null or ends_at >= now())
    `;
    if (!rows[0]) throw new Error("That coupon is not active.");
    if (input.userId) {
      const used = await sql<{ n: number }>`
        select count(*)::int as n from coupon_redemptions where code = ${code} and user_id = ${input.userId}
      `;
      if (num(used[0]?.n) >= rows[0].per_user) throw new Error("You have already used this coupon.");
    }
    coupon = rows[0];
  }
  const price: PriceRow = model;
  const effectiveFulfillment = location.is_hub ? "self" : "doorstep";
  const quote = computeQuote({
    pickup: input.pickup,
    returnAt: input.returnAt,
    price,
    depositPaise: model.deposit_paise || policy.default_deposit_paise,
    deliveryFeePaise: location.delivery_fee_paise,
    isHub: location.is_hub,
    distanceKm: location.distance_km,
    transitHours: location.transit_hours,
    fulfillment: effectiveFulfillment,
    kmPlan: input.kmPlan,
    fuelPlan: input.fuelPlan,
    policy,
    seasons,
    coupon,
    open: location.operating_open,
    close: location.operating_close,
  });
  const { blockStart, blockEnd } = blockWindow(input.pickup, input.returnAt, location.transit_hours);
  const available = await countFree(sql, model.slug, blockStart, blockEnd);
  return { quote, available, model, location, policy, blockStart, blockEnd, fulfillment: effectiveFulfillment };
}

function searchBody(value: unknown) {
  const o = obj(value);
  const category = CATS.has(opt(o.category)) ? opt(o.category) : "";
  const transmission = TRANS.has(opt(o.transmission)) ? opt(o.transmission) : "";
  const fuel = FUELS.has(opt(o.fuel)) ? opt(o.fuel) : "";
  const seats = opt(o.seats) === "7" ? "7" : opt(o.seats) === "5" ? "5" : "";
  return {
    location: opt(o.location),
    pickup: opt(o.pickup),
    returnAt: opt(o.returnAt),
    category,
    transmission,
    fuel,
    seats,
    ...plans(o),
    coupon: opt(o.coupon).toUpperCase(),
    slug: opt(o.slug),
  };
}

async function modelCards(sql: Sql, filter: ReturnType<typeof searchBody>, pickup: Date, ret: Date) {
  let transitHours = 0;
  if (filter.location) {
    const locs = await sql<{ transit_hours: number }>`
      select transit_hours from locations where id = ${filter.location} and active = true
    `;
    transitHours = locs[0]?.transit_hours ?? 0;
  }
  const { blockStart, blockEnd } = blockWindow(pickup, ret, transitHours);
  const rows = await sql<{
    slug: string; name: string; category: string; transmission: string; fuel: string; seats: number;
    blurb: string; hero_image: string; deposit_paise: number; daily_paise: number;
    included_km_per_day: number; extra_km_paise: number; features: unknown;
  }>`
    select m.slug, m.name, m.category, m.transmission, m.fuel, m.seats, m.blurb, m.hero_image,
           m.deposit_paise, p.daily_paise, p.included_km_per_day, p.extra_km_paise, m.features
    from models m join model_prices p on p.model_slug = m.slug
    where m.active = true
      and (${filter.category} = '' or m.category = ${filter.category})
      and (${filter.transmission} = '' or m.transmission = ${filter.transmission})
      and (${filter.fuel} = '' or m.fuel = ${filter.fuel})
      and (${filter.seats} = '' or m.seats >= ${Number(filter.seats || 0)})
    order by p.daily_paise
  `;
  const cards = [];
  for (const row of rows) {
    const reviews = await sql<{ n: number; rating: string | null }>`
      select count(*)::int as n, avg(rating)::text as rating from reviews where model_slug = ${row.slug}
    `;
    cards.push({
      slug: row.slug,
      name: row.name,
      category: row.category,
      transmission: row.transmission,
      fuel: row.fuel,
      seats: row.seats,
      blurb: row.blurb,
      hero: row.hero_image,
      features: Array.isArray(row.features) ? row.features.filter((f) => typeof f === "string") : [],
      depositPaise: row.deposit_paise,
      dailyPaise: row.daily_paise,
      includedKmPerDay: row.included_km_per_day,
      extraKmPaise: row.extra_km_paise,
      available: await countFree(sql, row.slug, blockStart, blockEnd),
      reviewCount: num(reviews[0]?.n),
      rating: reviews[0]?.rating ? Number(reviews[0].rating) : null,
    });
  }
  return cards;
}

function brandOf(policy: Policy) {
  return {
    legalName: policy.legal_name,
    operator: policy.operator,
    phone: policy.support_phone,
    email: policy.support_email,
    deliveryRatePerKmPaise: policy.delivery_rate_per_km_paise,
    defaultDepositPaise: policy.default_deposit_paise,
  };
}

export const getHome = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  await sweep(sql);
  const policy = await loadPolicy(sql);
  const window = suggestedWindow();
  const filter = searchBody({});
  const pickup = when(window.pickup, "Pickup");
  const ret = when(window.returnAt, "Return");
  return {
    locations: await loadLocations(sql),
    models: await modelCards(sql, filter, pickup, ret),
    suggested: window,
    brand: brandOf(policy),
    policy,
  };
});

export const searchFleet = createServerFn({ method: "POST" })
  .validator(searchBody)
  .handler(async ({ data }) => {
    const sql = await getSql();
    await sweep(sql);
    const policy = await loadPolicy(sql);
    const fallback = suggestedWindow();
    const pickupIso = data.pickup || fallback.pickup;
    const returnIso = data.returnAt || fallback.returnAt;
    const pickup = when(pickupIso, "Pickup");
    const ret = when(returnIso, "Return");
    return {
      locations: await loadLocations(sql),
      models: await modelCards(sql, data, pickup, ret),
      window: { pickup: pickup.toISOString(), returnAt: ret.toISOString() },
      brand: brandOf(policy),
      policy,
    };
  });

export const getCar = createServerFn({ method: "POST" })
  .validator(searchBody)
  .handler(async ({ data }) => {
    const sql = await getSql();
    await sweep(sql);
    const slug = data.slug;
    if (!slug) throw new Error("Choose a car.");
    const modelRows = await sql<{
      slug: string; name: string; category: string; transmission: string; fuel: string; seats: number;
      blurb: string; hero_image: string; deposit_paise: number; features: unknown; active: boolean;
      hourly_paise: number; daily_paise: number; weekly_paise: number; monthly_paise: number;
      included_km_per_day: number; extra_km_paise: number; unlimited_per_day_paise: number;
      fuel_inclusive_per_day_paise: number; weekend_surcharge_pct: number; min_hours: number;
    }>`
      select m.*, p.hourly_paise, p.daily_paise, p.weekly_paise, p.monthly_paise, p.included_km_per_day,
             p.extra_km_paise, p.unlimited_per_day_paise, p.fuel_inclusive_per_day_paise,
             p.weekend_surcharge_pct, p.min_hours
      from models m join model_prices p on p.model_slug = m.slug where m.slug = ${slug}
    `;
    const model = modelRows[0];
    if (!model || !model.active) throw new Error("That car is not on the fleet.");
    const policy = await loadPolicy(sql);
    const images = await sql<{ id: string; url: string }>`
      select id, url from model_images where model_slug = ${slug} order by sort, id
    `;
    const hasFleetUnits = await sql<{ n: number }>`
      select count(*)::int as n from vehicles where model_slug = ${slug} and status <> 'inactive'
    `;
    const locations = num(hasFleetUnits[0]?.n) > 0 ? await loadLocations(sql) : [];
    const reviews = await sql<{ rating: number; body: string; created_at: unknown }>`
      select rating, body, created_at from reviews where model_slug = ${slug} order by created_at desc limit 8
    `;
    const fallback = suggestedWindow();
    const location = data.location || locations[0]?.id || "";
    let quote: Quote | null = null;
    let available = 0;
    let quoteError: string | null = null;
    try {
      const priced = await priceFor(sql, {
        model: slug,
        location,
        pickup: when(data.pickup || fallback.pickup, "Pickup"),
        returnAt: when(data.returnAt || fallback.returnAt, "Return"),
        kmPlan: data.kmPlan,
        fuelPlan: data.fuelPlan,
        fulfillment: data.fulfillment,
        coupon: data.coupon,
        userId: null,
      });
      quote = priced.quote;
      available = priced.available;
    } catch (error) {
      quoteError = error instanceof Error ? error.message : "The fare could not be calculated.";
    }
    return {
      model: {
        slug: model.slug,
        name: model.name,
        category: model.category,
        transmission: model.transmission,
        fuel: model.fuel,
        seats: model.seats,
        blurb: model.blurb,
        hero: model.hero_image,
        features: Array.isArray(model.features) ? model.features : [],
        depositPaise: model.deposit_paise,
        rates: {
          hourlyPaise: model.hourly_paise,
          dailyPaise: model.daily_paise,
          weeklyPaise: model.weekly_paise,
          monthlyPaise: model.monthly_paise,
          includedKmPerDay: model.included_km_per_day,
          extraKmPaise: model.extra_km_paise,
          minHours: model.min_hours,
        },
      },
      images: images.length ? images : [{ id: "hero", url: model.hero_image }],
      locations,
      reviews: reviews.map((r) => ({ rating: r.rating, body: r.body, at: stamp(r.created_at) })),
      quote,
      available,
      quoteError,
      policy,
      window: {
        pickup: data.pickup || fallback.pickup,
        returnAt: data.returnAt || fallback.returnAt,
        location,
      },
    };
  });

export const getPolicies = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  const policy = await loadPolicy(sql);
  const seasons = await sql<{ name: string; starts_on: string; ends_on: string; surcharge_pct: number }>`
    select name, starts_on::text as starts_on, ends_on::text as ends_on, surcharge_pct
    from seasons where active = true order by starts_on
  `;
  return { policy, seasons };
});

type BookingRow = {
  id: string;
  public_code: string;
  customer_user_id: string | null;
  guest_name: string | null;
  guest_phone: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  source: string;
  model_slug: string;
  vehicle_id: string | null;
  location_id: string;
  pickup_at: unknown;
  return_at: unknown;
  block_start_at: unknown;
  block_end_at: unknown;
  transit_hours: number;
  delivery_address: string;
  km_plan: string;
  fuel_plan: string;
  fulfillment: string;
  coupon_code: string | null;
  quote: unknown;
  status: string;
  expires_at: unknown;
  model_name: string;
  hero_image: string;
  registration: string | null;
  location_name: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  is_hub: boolean;
  distance_km: number;
};

async function loadBooking(sql: Sql, id: string) {
  const rows = await sql<BookingRow>`
    select b.id, b.public_code, b.customer_user_id, b.guest_name, b.guest_phone,
           p.display_name as customer_name, p.phone as customer_phone, p.email as customer_email,
           b.source, b.model_slug, b.vehicle_id, b.location_id, b.pickup_at, b.return_at,
           coalesce(b.block_start_at, b.pickup_at) as block_start_at,
           coalesce(b.block_end_at, b.return_at) as block_end_at,
           b.transit_hours, b.delivery_address,
           b.km_plan, b.fuel_plan, b.fulfillment, b.coupon_code, b.quote, b.status, b.expires_at,
           m.name as model_name, m.hero_image, v.registration, l.name as location_name,
           l.city, l.address, l.lat, l.lng, l.is_hub, l.distance_km
    from bookings b
    join models m on m.slug = b.model_slug
    left join vehicles v on v.id = b.vehicle_id
    left join profiles p on p.user_id = b.customer_user_id
    join locations l on l.id = b.location_id
    where b.id = ${id}
  `;
  const row = rows[0];
  if (!row) throw new Error("Booking not found.");
  return row;
}

type SheetRow = {
  phase: "delivery" | "return";
  hub_odometer: number | null;
  customer_odometer: number | null;
  fuel_level: number | null;
  fastag_balance_paise: number;
  checklist: unknown;
  car_marks: unknown;
  charges: unknown;
  remarks: string;
  office_signed_by: string;
  office_signed_at: unknown;
  customer_signed_by: string;
  customer_signature_data: string;
  customer_signed_at: unknown;
  updated_at: unknown;
};

function toSheet(row: SheetRow): HandoverSheet {
  return {
    phase: row.phase,
    hubOdometer: row.hub_odometer,
    customerOdometer: row.customer_odometer,
    fuelLevel: row.fuel_level,
    fastagBalancePaise: row.fastag_balance_paise,
    checklist: normalizeChecklist(json(row.checklist)),
    carMarks: normalizeCarMarks(json(row.car_marks)),
    charges: normalizeSheetCharges(json(row.charges)),
    remarks: row.remarks ?? "",
    officeSignedBy: row.office_signed_by ?? "",
    officeSignedAt: stamp(row.office_signed_at),
    customerSignedBy: row.customer_signed_by ?? "",
    customerSignatureData: row.customer_signature_data ?? "",
    customerSignedAt: stamp(row.customer_signed_at),
    updatedAt: stamp(row.updated_at),
  };
}

async function presentBooking(sql: Sql, row: BookingRow) {
  const policy = await loadPolicy(sql);
  const events = await sql<{ from_status: string | null; to_status: string; note: string; created_at: unknown }>`
    select from_status, to_status, note, created_at from booking_events where booking_id = ${row.id} order by created_at
  `;
  const documents = await sql<{ id: string; kind: string; filename: string; status: string; reviewer_note: string | null }>`
    select id, kind, filename, status, reviewer_note from documents where booking_id = ${row.id} order by created_at
  `;
  const payments = await sql<{ id: string; amount_paise: number; kind: string; status: string; reference: string | null; gateway: string | null }>`
    select id, amount_paise, kind, status, reference, gateway from payments where booking_id = ${row.id} order by created_at
  `;
  const adjustments = await sql<{ id: string; kind: string; amount_paise: number; status: string; detail: unknown }>`
    select id, kind, amount_paise, status, detail from adjustments where booking_id = ${row.id} order by created_at
  `;
  const refunds = await sql<{ id: string; amount_paise: number; status: string; reason: string }>`
    select id, amount_paise, status, reason from refunds where booking_id = ${row.id} order by created_at
  `;
  const trips = await sql<{
    start_odometer: number | null; start_fuel: number | null; end_odometer: number | null; end_fuel: number | null;
    customer_confirmed_at: unknown; handover_note: string; return_note: string;
  }>`select start_odometer, start_fuel, end_odometer, end_fuel, customer_confirmed_at, handover_note, return_note from trips where booking_id = ${row.id}`;
  const sheets = await sql<SheetRow>`
    select phase, hub_odometer, customer_odometer, fuel_level, fastag_balance_paise,
           checklist, car_marks, charges, remarks, office_signed_by, office_signed_at,
           customer_signed_by, customer_signature_data, customer_signed_at, updated_at
    from handover_sheets where booking_id = ${row.id}
  `;
  const reviews = await sql<{ rating: number; body: string }>`select rating, body from reviews where booking_id = ${row.id}`;
  const photos = await sql<{ id: string; phase: string }>`select id, phase from inspection_photos where booking_id = ${row.id} order by created_at`;

  const deliverySheetRow = sheets.find((s) => s.phase === "delivery");
  const returnSheetRow = sheets.find((s) => s.phase === "return");
  const totalPaidPaise = payments.filter((p) => p.status === "captured").reduce((s, p) => s + p.amount_paise, 0);
  const refundTotalPaise = refunds.filter((r) => r.status !== "rejected").reduce((s, r) => s + r.amount_paise, 0);
  const balanceDuePaise = payments
    .filter((p) => ["initiated", "reference_submitted"].includes(p.status) && ["settlement", "adjustment", "challan"].includes(p.kind))
    .reduce((s, p) => s + p.amount_paise, 0);

  return {
    id: row.id,
    publicCode: row.public_code,
    status: row.status,
    source: row.source,
    modelName: row.model_name,
    modelSlug: row.model_slug,
    hero: row.hero_image,
    registration: row.registration,
    vehicleId: row.vehicle_id,
    locationId: row.location_id,
    locationName: row.location_name,
    city: row.city,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    isHub: row.is_hub,
    distanceKm: row.distance_km,
    transitHours: row.transit_hours,
    deliveryAddress: row.delivery_address || row.address,
    pickupAt: stamp(row.pickup_at) ?? "",
    returnAt: stamp(row.return_at) ?? "",
    blockStartAt: stamp(row.block_start_at) ?? "",
    blockEndAt: stamp(row.block_end_at) ?? "",
    expiresAt: stamp(row.expires_at),
    kmPlan: row.km_plan,
    fuelPlan: row.fuel_plan,
    fulfillment: row.fulfillment,
    coupon: row.coupon_code,
    quote: json<Quote>(row.quote),
    policy,
    guestName: row.guest_name,
    guestPhone: row.guest_phone,
    customerName: row.guest_name || row.customer_name || "Driver",
    customerPhone: row.guest_phone || row.customer_phone || "",
    customerEmail: row.customer_email || "",
    customerUserId: row.customer_user_id,
    totalPaidPaise,
    refundTotalPaise,
    balanceDuePaise,
    deliverySheet: deliverySheetRow ? toSheet(deliverySheetRow) : null,
    returnSheet: returnSheetRow ? toSheet(returnSheetRow) : null,
    events: events.map((e) => ({ from: e.from_status, to: e.to_status, note: e.note, at: stamp(e.created_at) })),
    documents,
    payments,
    adjustments: adjustments.map((a) => ({ id: a.id, kind: a.kind, amount_paise: a.amount_paise, status: a.status, detail: detailOf(a.detail) })),
    refunds,
    trip: trips[0]
      ? {
          startOdometer: trips[0].start_odometer,
          startFuel: trips[0].start_fuel,
          endOdometer: trips[0].end_odometer,
          endFuel: trips[0].end_fuel,
          customerConfirmedAt: stamp(trips[0].customer_confirmed_at),
          handoverNote: trips[0].handover_note,
          returnNote: trips[0].return_note,
        }
      : null,
    review: reviews[0] ?? null,
    photos,
  };
}

async function reserve(sql: Sql, input: {
  actor: string;
  userId: string | null;
  guestName: string;
  guestPhone: string;
  source: "web" | "telephone" | "offline";
  model: string;
  location: string;
  pickup: Date;
  returnAt: Date;
  kmPlan: "fixed" | "unlimited";
  fuelPlan: "inclusive" | "exclusive";
  fulfillment: "doorstep" | "self";
  deliveryAddress: string;
  coupon: string;
  idempotencyKey: string;
  confirmedReference: string;
}) {
  const priced = await priceFor(sql, { ...input, userId: input.userId });
  if (priced.available < 1) throw new Error("No car of that model is free for that trip and road-time window.");
  const address = priced.location.is_hub
    ? input.deliveryAddress || "48 DB Road, RS Puram, Coimbatore"
    : input.deliveryAddress;
  if (!priced.location.is_hub && address.trim().length < 5) {
    throw new Error(`Enter the delivery address in ${priced.location.city}.`);
  }
  const status = input.confirmedReference ? "confirmed" : "reserved";
  const expires = status === "reserved"
    ? new Date(Date.now() + priced.policy.reservation_hold_minutes * 60_000).toISOString()
    : "";
  const payload = {
    id: crypto.randomUUID(),
    public_code: publicCode(),
    idempotency_key: input.idempotencyKey,
    customer_user_id: input.userId ?? "",
    guest_name: input.guestName,
    guest_phone: input.guestPhone,
    source: input.source,
    model_slug: input.model,
    location_id: input.location,
    pickup_at: input.pickup.toISOString(),
    return_at: input.returnAt.toISOString(),
    block_start_at: priced.blockStart.toISOString(),
    block_end_at: priced.blockEnd.toISOString(),
    transit_hours: priced.location.transit_hours,
    delivery_address: address.trim().slice(0, 240),
    km_plan: input.kmPlan,
    fuel_plan: input.fuelPlan,
    fulfillment: priced.fulfillment,
    coupon_code: priced.quote.coupon ?? "",
    quote: priced.quote,
    status,
    expires_at: expires,
    event_id: crypto.randomUUID(),
    actor_id: input.actor,
    event_note: status === "confirmed" ? "Booked at the desk and marked paid." : "Reserved. One physical car is held (including transit road time).",
    payment_id: crypto.randomUUID(),
    payment_amount: priced.quote.payableNowPaise,
    payment_reference: input.confirmedReference,
  };
  try {
    const rows = await sql<{ result: unknown }>`select jpr_create_booking(${JSON.stringify(payload)}::jsonb) as result`;
    const result = json<{ id: string; public_code: string; replay: boolean }>(rows[0]?.result);
    if (!result.replay && input.userId) {
      await notify(sql, input.userId, "Reservation held", `${result.public_code} is held. Upload your licence and identity next.`, `/bookings/${result.id}`);
    }
    await audit(sql, input.actor, "booking.create", "booking", result.id, { status, code: result.public_code });
    return result;
  } catch (error) {
    mapDb(error);
  }
}

export const getAccount = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await sweep(sql);
    const profile = await ensureProfile(sql, context.userId);
    const bookings = await sql<{ id: string; public_code: string; status: string; pickup_at: unknown; model_name: string }>`
      select b.id, b.public_code, b.status, b.pickup_at, m.name as model_name
      from bookings b join models m on m.slug = b.model_slug
      where b.customer_user_id = ${context.userId}
      order by b.created_at desc
    `;
    const notes = await sql<{ id: string; title: string; body: string; href: string; read_at: unknown; created_at: unknown }>`
      select id, title, body, href, read_at, created_at from notifications
      where user_id = ${context.userId} order by created_at desc limit 30
    `;
    return {
      profile: {
        name: profile.display_name,
        email: profile.email,
        phone: profile.phone,
        licence: profile.licence_number,
        role: profile.role,
      },
      bookings: bookings.map((b) => ({
        id: b.id, code: b.public_code, status: b.status, model: b.model_name, pickupAt: stamp(b.pickup_at),
      })),
      notifications: notes.map((n) => ({
        id: n.id, title: n.title, body: n.body, href: n.href, read: Boolean(n.read_at), at: stamp(n.created_at),
      })),
    };
  });

export const saveProfile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    return {
      name: str(o.name, "Name").slice(0, 80),
      phone: opt(o.phone).slice(0, 20),
      licence: opt(o.licence).slice(0, 32),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await ensureProfile(sql, context.userId);
    await sql`update profiles set display_name = ${data.name}, phone = ${data.phone}, licence_number = ${data.licence}
      where user_id = ${context.userId}`;
    return { ok: true as const };
  });

export const createReservation = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const data = searchBody(value);
    const o = obj(value);
    return {
      ...data,
      deliveryAddress: opt(o.deliveryAddress).slice(0, 240),
      contactPhone: opt(o.contactPhone).slice(0, 20),
      idempotencyKey: opt(o.idempotencyKey).slice(0, 80),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await bump(sql, `book:${context.userId}`, 8);
    await sweep(sql);
    const profile = await ensureProfile(sql, context.userId);
    if (data.contactPhone && !profile.phone) {
      await sql`update profiles set phone = ${data.contactPhone} where user_id = ${context.userId}`;
    }
    return reserve(sql, {
      actor: context.userId,
      userId: context.userId,
      guestName: "",
      guestPhone: data.contactPhone,
      source: "web",
      model: str(data.slug, "Car"),
      location: str(data.location, "Desk"),
      pickup: when(data.pickup, "Pickup"),
      returnAt: when(data.returnAt, "Return"),
      kmPlan: data.kmPlan,
      fuelPlan: data.fuelPlan,
      fulfillment: data.fulfillment,
      deliveryAddress: data.deliveryAddress,
      coupon: data.coupon,
      idempotencyKey: data.idempotencyKey,
      confirmedReference: "",
    });
  });

export const getMyBooking = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Booking"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await sweep(sql);
    const row = await loadBooking(sql, id);
    if (row.customer_user_id !== context.userId) throw new Error("That booking is not yours.");
    return presentBooking(sql, row);
  });

export const uploadDocument = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const kind = o.kind === "identity" ? "identity" : o.kind === "licence" ? "licence" : "";
    if (!kind) throw new Error("Choose licence or identity.");
    const mime = str(o.mime, "File type");
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(mime)) {
      throw new Error("Use a JPG, PNG, WEBP or PDF.");
    }
    const base64 = str(o.base64, "File").replace(/^data:[^;]+;base64,/, "");
    if (base64.length > 1_800_000) throw new Error("Keep the file under 1.2 MB.");
    return { bookingId: str(o.bookingId, "Booking"), kind, mime, filename: str(o.filename, "Filename").slice(0, 120), base64 };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await bump(sql, `doc:${context.userId}`, 10);
    const row = await loadBooking(sql, data.bookingId);
    if (row.customer_user_id !== context.userId) throw new Error("That booking is not yours.");
    if (!["reserved", "verification", "verification_rejected"].includes(row.status)) {
      throw new Error("Documents are closed for this booking.");
    }
    const probe = Buffer.from(data.base64, "base64");
    if (probe.length < 32 || probe.length > 1_200_000) throw new Error("Keep the file under 1.2 MB.");
    await sql`insert into documents (id, user_id, booking_id, kind, filename, mime, bytes)
      values (${crypto.randomUUID()}, ${context.userId}, ${row.id}, ${data.kind}, ${data.filename}, ${data.mime}, decode(${data.base64}, 'base64'))`;
    const docs = await sql<{ kind: string; status: string }>`select kind, status from documents where booking_id = ${row.id}`;
    const has = (kind: string) => docs.some((d) => d.kind === kind && d.status !== "rejected");
    if (has("licence") && has("identity") && (row.status === "reserved" || row.status === "verification_rejected")) {
      await sql`update bookings set status = 'verification', updated_at = now() where id = ${row.id}`;
      await event(sql, row.id, context.userId, row.status, "verification", "Licence and identity uploaded.");
      await notify(sql, context.userId, "Documents received", `${row.public_code} is waiting for a desk review.`, `/bookings/${row.id}`);
    }
    return { ok: true as const };
  });

export const submitPaymentReference = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const reference = str(o.reference, "Payment reference");
    if (reference.length < 4) throw new Error("Enter the reference from your transfer.");
    return { bookingId: str(o.bookingId, "Booking"), reference: reference.slice(0, 80) };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const row = await loadBooking(sql, data.bookingId);
    if (row.customer_user_id !== context.userId) throw new Error("That booking is not yours.");
    if (row.status !== "payment_due") throw new Error("This booking is not waiting for a payment reference.");
    const updated = await sql`update payments set status = 'reference_submitted', reference = ${data.reference}, gateway = 'manual'
      where booking_id = ${row.id} and kind = 'rent' and status in ('initiated', 'reference_submitted') returning id`;
    if (!updated.length) throw new Error("There is no open payment on this booking.");
    await event(sql, row.id, context.userId, row.status, row.status, `Payment reference submitted: ${data.reference}`);
    await notify(sql, context.userId, "Reference received", `${row.public_code} stays unconfirmed until the desk matches the amount.`, `/bookings/${row.id}`);
    return { ok: true as const };
  });

export const cancelMyBooking = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Booking"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    const row = await loadBooking(sql, id);
    if (row.customer_user_id !== context.userId) throw new Error("That booking is not yours.");
    return cancelBooking(sql, row, context.userId);
  });

async function cancelBooking(sql: Sql, row: BookingRow, actor: string) {
  const allowed = ["reserved", "verification", "verification_rejected", "payment_due", "payment_failed", "confirmed", "preparing", "handover"];
  if (!allowed.includes(row.status)) throw new Error("This rental has started. Request a return instead.");
  const policy = await loadPolicy(sql);
  const quote = json<Quote>(row.quote);
  const captured = await sql<{ id: string }>`select id from payments where booking_id = ${row.id} and kind = 'rent' and status = 'captured'`;
  const amounts = cancellationAmounts({
    quote,
    pickup: new Date(stamp(row.pickup_at) ?? ""),
    now: new Date(),
    status: row.status,
    policy,
    paymentCaptured: captured.length > 0,
  });
  await sql`update bookings set status = 'cancelled', updated_at = now() where id = ${row.id} and status = ${row.status}`;
  await sql`update payments set status = 'failed' where booking_id = ${row.id} and status in ('initiated', 'reference_submitted')`;
  if (amounts.refundPaise > 0 && captured[0]) {
    await sql`insert into refunds (id, booking_id, payment_id, amount_paise, reason, status)
      values (${crypto.randomUUID()}, ${row.id}, ${captured[0].id}, ${amounts.refundPaise}, 'Cancellation', 'pending')`;
  }
  if (amounts.feePaise > 0) {
    await sql`insert into adjustments (id, booking_id, kind, amount_paise, detail, status)
      values (${crypto.randomUUID()}, ${row.id}, 'cancellation_fee', ${amounts.feePaise}, ${JSON.stringify({ feePaise: amounts.feePaise })}::jsonb, 'approved')`;
  }
  await event(sql, row.id, actor, row.status, "cancelled", `Cancellation fee ${amounts.feePaise} paise. Refund queued ${amounts.refundPaise} paise.`);
  await notify(sql, row.customer_user_id, "Booking cancelled", `${row.public_code} is cancelled.`, `/bookings/${row.id}`);
  await audit(sql, actor, "booking.cancel", "booking", row.id, amounts);
  return amounts;
}

export const requestExtension = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => ({ id: str(obj(value).id, "Booking"), returnAt: str(obj(value).returnAt, "Return") }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const row = await loadBooking(sql, data.id);
    if (row.customer_user_id !== context.userId) throw new Error("That booking is not yours.");
    if (row.status !== "active") throw new Error("Extensions are requested once the rental is on the road.");
    const next = when(data.returnAt, "Return");
    if (next.getTime() <= new Date(stamp(row.return_at) ?? "").getTime()) {
      throw new Error("The new return must be later than the current return.");
    }
    const open = await sql`select id from adjustments where booking_id = ${row.id} and kind = 'extension' and status = 'proposed'`;
    if (open.length) throw new Error("An extension is already waiting for the desk.");
    await sql`insert into adjustments (id, booking_id, kind, amount_paise, detail, status)
      values (${crypto.randomUUID()}, ${row.id}, 'extension', 0, ${JSON.stringify({ returnAt: next.toISOString() })}::jsonb, 'proposed')`;
    await event(sql, row.id, context.userId, row.status, row.status, "Extension requested.");
    await notify(sql, context.userId, "Extension requested", `${row.public_code} is waiting for the desk to price the extra time.`, `/bookings/${row.id}`);
    return { ok: true as const };
  });

export const confirmHandover = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const sig = opt(o.signatureData);
    if (sig && !sig.startsWith("data:image/png;base64,")) {
      throw new Error("Invalid signature format.");
    }
    if (sig.length > 350_000) throw new Error("Signature image is too large.");
    return {
      id: str(o.id, "Booking"),
      signerName: opt(o.signerName).slice(0, 80),
      signatureData: sig,
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const row = await loadBooking(sql, data.id);
    if (row.customer_user_id !== context.userId) throw new Error("That booking is not yours.");
    if (row.status !== "handover") throw new Error("The car is not at handover.");
    const profile = await ensureProfile(sql, context.userId);
    const signer = data.signerName || profile.display_name || "Customer";
    if (!data.signatureData && !signer) throw new Error("Sign to confirm handover.");
    await sql`
      insert into handover_sheets (booking_id, phase, customer_signed_by, customer_signature_data, customer_signed_at, updated_at)
      values (${row.id}, 'delivery', ${signer}, ${data.signatureData}, now(), now())
      on conflict (booking_id, phase) do update set
        customer_signed_by = ${signer},
        customer_signature_data = ${data.signatureData},
        customer_signed_at = now(),
        updated_at = now()
    `;
    await sql`update bookings set status = 'active', updated_at = now() where id = ${row.id} and status = 'handover'`;
    await sql`update trips set customer_confirmed_at = now() where booking_id = ${row.id}`;
    await event(sql, row.id, context.userId, "handover", "active", `Customer (${signer}) signed handover sheet and took the car.`);
    return { ok: true as const };
  });

export const uploadAccidentPhoto = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const mime = str(o.mime, "File type");
    if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
      throw new Error("Use a JPG, PNG, or WEBP image.");
    }
    const base64 = str(o.base64, "Photo").replace(/^data:[^;]+;base64,/, "");
    if (base64.length > 1_800_000) throw new Error("Keep each photo under 1.2 MB.");
    return { bookingId: str(o.bookingId, "Booking"), mime, base64 };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await bump(sql, `accident:${context.userId}`, 12);
    const row = await loadBooking(sql, data.bookingId);
    const profile = await ensureProfile(sql, context.userId);
    if (row.customer_user_id !== context.userId && profile.role !== "admin") {
      throw new Error("That booking is not yours.");
    }
    if (!["active", "returned", "inspection"].includes(row.status)) {
      throw new Error("Accident-scene photos can only be attached while the trip is active or under inspection.");
    }
    const probe = Buffer.from(data.base64, "base64");
    if (probe.length < 32 || probe.length > 1_200_000) throw new Error("Keep each photo under 1.2 MB.");
    await sql`insert into inspection_photos (id, booking_id, phase, mime, bytes)
      values (${crypto.randomUUID()}, ${row.id}, 'accident', ${data.mime}, decode(${data.base64}, 'base64'))`;
    await event(sql, row.id, context.userId, row.status, row.status, "Accident-scene photograph attached.");
    return { ok: true as const };
  });

export const readInspectionPhoto = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Photo"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    const profile = await ensureProfile(sql, context.userId);
    const rows = await sql<{ customer_user_id: string | null; mime: string; base64: string }>`
      select b.customer_user_id, p.mime, encode(p.bytes, 'base64') as base64
      from inspection_photos p join bookings b on b.id = p.booking_id
      where p.id = ${id}
    `;
    const photo = rows[0];
    if (!photo) throw new Error("Photo not found.");
    if (photo.customer_user_id !== context.userId && profile.role !== "admin") {
      throw new Error("You cannot view this photo.");
    }
    return { mime: photo.mime, base64: photo.base64 };
  });

export const requestReturn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Booking"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    const row = await loadBooking(sql, id);
    if (row.customer_user_id !== context.userId) throw new Error("That booking is not yours.");
    if (row.status !== "active") throw new Error("The rental is not on the road.");
    await sql`update bookings set status = 'returned', updated_at = now() where id = ${row.id} and status = 'active'`;
    await sql`update trips set returned_at = now() where booking_id = ${row.id}`;
    await event(sql, row.id, context.userId, "active", "returned", "Driver requested the return.");
    await notify(sql, context.userId, "Return requested", `${row.public_code} is waiting for inspection.`, `/bookings/${row.id}`);
    return { ok: true as const };
  });

export const addReview = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const rating = Number(o.rating);
    if (![1, 2, 3, 4, 5].includes(rating)) throw new Error("Choose a rating from 1 to 5.");
    const body = str(o.body, "Review").slice(0, 600);
    return { id: str(o.id, "Booking"), rating, body };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const row = await loadBooking(sql, data.id);
    if (row.customer_user_id !== context.userId) throw new Error("That booking is not yours.");
    if (row.status !== "completed") throw new Error("Reviews open after the rental is completed.");
    await sql`insert into reviews (id, booking_id, user_id, model_slug, rating, body)
      values (${crypto.randomUUID()}, ${row.id}, ${context.userId}, ${row.model_slug}, ${data.rating}, ${data.body})`;
    return { ok: true as const };
  });

export const createSupport = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const category = o.category === "roadside" ? "roadside" : "support";
    return { category, message: str(o.message, "Message").slice(0, 1000), bookingId: opt(o.bookingId) };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await bump(sql, `support:${context.userId}`, 6);
    await ensureProfile(sql, context.userId);
    let bookingId: string | null = null;
    if (data.bookingId) {
      const row = await loadBooking(sql, data.bookingId);
      if (row.customer_user_id !== context.userId) throw new Error("That booking is not yours.");
      bookingId = row.id;
    }
    const id = crypto.randomUUID();
    await sql`insert into support_requests (id, user_id, booking_id, category, message)
      values (${id}, ${context.userId}, ${bookingId}, ${data.category}, ${data.message})`;
    await notify(sql, context.userId, data.category === "roadside" ? "Roadside request received" : "Desk request received", "The operations desk has the message.", "/support");
    return { id };
  });

export const markNotificationsRead = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await sql`update notifications set read_at = now() where user_id = ${context.userId} and read_at is null`;
    return { ok: true as const };
  });

export const getOpsAccess = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const { getAdminEnv } = await import("./admin-onboarding.server");
    const profile = await ensureProfile(sql, context.userId);
    const admins = await sql<{ n: number }>`select count(*)::int as n from profiles where role = 'admin'`;
    const inviteRow = await sql<{ value: unknown }>`select value from business_config where key = 'ops_invite_hash'`;
    const hasInvite = typeof inviteRow[0]?.value === "string" && inviteRow[0].value.length > 0;
    const { email: adminEmail, setupCode } = getAdminEnv();
    const emailAuthorized = Boolean(adminEmail && profile.email.trim().toLowerCase() === adminEmail);
    const setupConfigured = Boolean(setupCode || hasInvite);
    return {
      role: profile.role,
      adminCount: num(admins[0]?.n),
      name: profile.display_name,
      emailAuthorized,
      setupConfigured,
    };
  });

export const claimDesk = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => ({ code: opt(obj(value).code) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await bump(sql, `ops-claim:${context.userId}`, 10);
    const { getAdminEnv, safeEqualSecret, verifyInviteCode } = await import("./admin-onboarding.server");
    const profile = await ensureProfile(sql, context.userId);
    if (profile.role === "admin") {
      return { ok: true as const };
    }
    const { email: adminEmail, setupCode } = getAdminEnv();
    if (adminEmail && profile.email.trim().toLowerCase() === adminEmail) {
      await sql`update profiles set role = 'admin' where user_id = ${context.userId}`;
      await audit(sql, context.userId, "ops.claim_email", "profile", context.userId, {});
      return { ok: true as const };
    }
    const inviteRow = await sql<{ value: unknown }>`select value from business_config where key = 'ops_invite_hash'`;
    const storedHash = typeof inviteRow[0]?.value === "string" ? inviteRow[0].value : "";
    if (!setupCode && !storedHash) {
      throw new Error("Administrator onboarding is restricted. Configure ADMIN_EMAIL or ADMIN_SETUP_CODE on the server, or ask an existing administrator to grant access.");
    }
    if (!data.code) {
      throw new Error("Enter a valid administrator setup or invite code.");
    }
    if (setupCode && safeEqualSecret(data.code, setupCode)) {
      await sql`update profiles set role = 'admin' where user_id = ${context.userId}`;
      await audit(sql, context.userId, "ops.claim_setup_code", "profile", context.userId, {});
      return { ok: true as const };
    }
    if (storedHash && verifyInviteCode(data.code, storedHash)) {
      await sql`update profiles set role = 'admin' where user_id = ${context.userId}`;
      await audit(sql, context.userId, "ops.claim_invite", "profile", context.userId, {});
      return { ok: true as const };
    }
    throw new Error("Invalid administrator setup or invite code.");
  });

async function owned(sql: Sql, userId: string) {
  return requireAdmin(sql, userId);
}

export const opsOverview = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    await sweep(sql);
    const captured = await sql<{ n: number }>`select coalesce(sum(amount_paise),0)::int as n from payments where status = 'captured'`;
    const active = await sql<{ n: number }>`select count(*)::int as n from bookings where status = 'active'`;
    const upcoming = await sql<{ n: number }>`select count(*)::int as n from bookings where status in ('reserved','verification','payment_due','confirmed','preparing','handover')`;
    const fleet = await sql<{ n: number }>`select count(*)::int as n from vehicles where status = 'active'`;
    const onRent = await sql<{ n: number }>`
      select count(distinct vehicle_id)::int as n from bookings
      where status in ('reserved','verification','payment_due','confirmed','preparing','handover','active','returned','inspection')
        and pickup_at <= now() and return_at > now()
    `;
    const outstanding = await sql<{ n: number }>`select coalesce(sum(amount_paise),0)::int as n from payments where status in ('initiated','reference_submitted')`;
    const refunds = await sql<{ n: number }>`select coalesce(sum(amount_paise),0)::int as n from refunds where status in ('pending','processing')`;
    const deposits = await sql<{ n: number }>`
      select coalesce(sum((quote->>'depositPaise')::int),0)::int as n from bookings
      where status in ('confirmed','preparing','handover','active','returned','inspection','settlement','deposit_refund')
    `;
    const popular = await sql<{ model_slug: string; model_name: string; n: number }>`
      select b.model_slug, coalesce(m.name, b.model_slug) as model_name, count(*)::int as n
      from bookings b
      left join models m on m.slug = b.model_slug
      where b.status not in ('cancelled','expired','payment_failed','verification_rejected')
      group by b.model_slug, m.name order by n desc
    `;
    const expiring = await sql<{ id: string; registration: string; insurance_expires: string | null; puc_expires: string | null }>`
      select id, registration, insurance_expires::text, puc_expires::text from vehicles
      where status <> 'inactive' and (
        insurance_expires < current_date + 30 or puc_expires < current_date + 30 or permit_expires < current_date + 30
      )
    `;
    return {
      capturedPaise: num(captured[0]?.n),
      depositsHeldPaise: num(deposits[0]?.n),
      active: num(active[0]?.n),
      upcoming: num(upcoming[0]?.n),
      fleet: num(fleet[0]?.n),
      onRent: num(onRent[0]?.n),
      outstandingPaise: num(outstanding[0]?.n),
      refundsPaise: num(refunds[0]?.n),
      popular,
      expiring,
    };
  });

export const opsFleet = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const vehicles = await sql<{
      id: string; registration: string; model_slug: string; model_name: string; location_id: string; location_name: string;
      color: string; year: number; status: string; odometer_km: number; insurance_expires: string | null; puc_expires: string | null;
    }>`
      select v.id, v.registration, v.model_slug, m.name as model_name, v.location_id, l.name as location_name,
             v.color, v.year, v.status, v.odometer_km, v.insurance_expires::text, v.puc_expires::text
      from vehicles v join models m on m.slug = v.model_slug join locations l on l.id = v.location_id
      order by m.name, v.registration
    `;
    const jobs = await sql<{ id: string; vehicle_id: string; kind: string; notes: string; starts_at: unknown; ends_at: unknown; status: string }>`
      select id, vehicle_id, kind, notes, starts_at, ends_at, status from maintenance order by starts_at desc limit 40
    `;
    const models = await sql<{
      slug: string; name: string; category: string; transmission: string; fuel: string; seats: number;
      hero_image: string; features: unknown; active: boolean; deposit_paise: number;
      daily_paise: number; hourly_paise: number; weekly_paise: number; monthly_paise: number;
      included_km_per_day: number; extra_km_paise: number; unlimited_per_day_paise: number;
      fuel_inclusive_per_day_paise: number; weekend_surcharge_pct: number; min_hours: number; blurb: string;
    }>`
      select m.slug, m.name, m.category, m.transmission, m.fuel, m.seats, m.hero_image, m.features, m.active, m.deposit_paise, m.blurb,
             p.hourly_paise, p.daily_paise, p.weekly_paise, p.monthly_paise, p.included_km_per_day, p.extra_km_paise,
             p.unlimited_per_day_paise, p.fuel_inclusive_per_day_paise, p.weekend_surcharge_pct, p.min_hours
      from models m join model_prices p on p.model_slug = m.slug order by m.name
    `;
    const images = await sql<{ id: string; model_slug: string; url: string; sort: number }>`
      select id, model_slug, url, sort from model_images order by model_slug, sort, id
    `;
    const locations = await loadLocations(sql);
    return {
      vehicles,
      locations,
      models: models.map((m) => ({
        ...m,
        features: json<string[]>(m.features),
      })),
      images,
      jobs: jobs.map((j) => ({
        id: j.id,
        vehicle_id: j.vehicle_id,
        kind: j.kind,
        notes: j.notes,
        status: j.status,
        startsAt: stamp(j.starts_at),
        endsAt: stamp(j.ends_at),
      })),
    };
  });

export const saveModel = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const rawSlug = str(o.slug, "Slug").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
    if (!rawSlug) throw new Error("Provide a valid model slug.");
    const category = opt(o.category).toLowerCase();
    if (!CATS.has(category)) throw new Error("Choose a valid category.");
    const transmission = opt(o.transmission).toLowerCase();
    if (!TRANS.has(transmission)) throw new Error("Choose manual or automatic.");
    const fuel = opt(o.fuel).toLowerCase();
    if (!FUELS.has(fuel)) throw new Error("Choose petrol, diesel, or electric.");
    const seats = Number(o.seats);
    if (!Number.isInteger(seats) || seats < 2 || seats > 10) throw new Error("Seats must be between 2 and 10.");
    const intOr = (v: unknown, fallback: number) => {
      if (v === undefined || v === null || v === "") return fallback;
      const n = Number(v);
      if (!Number.isInteger(n) || n < 0) throw new Error("Tariff values must be whole numbers.");
      return n;
    };
    const features = Array.isArray(o.features)
      ? o.features.map((f) => String(f).trim()).filter(Boolean).slice(0, 12)
      : opt(o.features).split(",").map((f) => f.trim()).filter(Boolean).slice(0, 12);
    return {
      slug: rawSlug,
      name: str(o.name, "Model name").slice(0, 80),
      category,
      transmission,
      fuel,
      seats,
      blurb: opt(o.blurb).slice(0, 400),
      features,
      heroImage: opt(o.heroImage).slice(0, 500),
      depositPaise: intOr(o.depositPaise, 300000),
      dailyPaise: intOr(o.dailyPaise, 250000),
      hourlyPaise: intOr(o.hourlyPaise, 18000),
      weeklyPaise: intOr(o.weeklyPaise, 1500000),
      monthlyPaise: intOr(o.monthlyPaise, 5200000),
      includedKm: intOr(o.includedKm, 300),
      extraKmPaise: intOr(o.extraKmPaise, 800),
      active: o.active !== false,
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const { isSafeImageUrl } = await import("./storage.server");
    const heroImage = data.heroImage && isSafeImageUrl(data.heroImage) ? data.heroImage : "";
    if (data.heroImage && !heroImage) {
      throw new Error("Hero image must be an https://, http://, or local / image path.");
    }
    await sql`
      insert into models (slug, name, category, transmission, fuel, seats, blurb, features, hero_image, deposit_paise, active)
      values (${data.slug}, ${data.name}, ${data.category}, ${data.transmission}, ${data.fuel}, ${data.seats}, ${data.blurb}, ${JSON.stringify(data.features)}::jsonb, ${heroImage}, ${data.depositPaise}, ${data.active})
      on conflict (slug) do update set
        name = excluded.name,
        category = excluded.category,
        transmission = excluded.transmission,
        fuel = excluded.fuel,
        seats = excluded.seats,
        blurb = excluded.blurb,
        features = excluded.features,
        hero_image = case when excluded.hero_image <> '' then excluded.hero_image else models.hero_image end,
        deposit_paise = excluded.deposit_paise,
        active = excluded.active
    `;
    await sql`
      insert into model_prices (model_slug, hourly_paise, daily_paise, weekly_paise, monthly_paise, included_km_per_day, extra_km_paise, unlimited_per_day_paise, fuel_inclusive_per_day_paise, weekend_surcharge_pct, min_hours)
      values (${data.slug}, ${data.hourlyPaise}, ${data.dailyPaise}, ${data.weeklyPaise}, ${data.monthlyPaise}, ${data.includedKm}, ${data.extraKmPaise}, 0, 0, 0, 24)
      on conflict (model_slug) do nothing
    `;
    await audit(sql, context.userId, "model.save", "model", data.slug, { name: data.name, active: data.active });
    return { slug: data.slug };
  });

export const uploadModelImage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    return {
      modelSlug: str(o.modelSlug, "Model"),
      mime: str(o.mime, "Image type"),
      base64: str(o.base64, "Image file"),
      makeHero: Boolean(o.makeHero),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const exists = await sql<{ slug: string; hero_image: string }>`select slug, hero_image from models where slug = ${data.modelSlug}`;
    if (!exists[0]) throw new Error("Model not found.");
    const { validateVehicleImageUpload } = await import("./storage.server");
    const validated = validateVehicleImageUpload({
      mime: data.mime,
      base64: data.base64,
    });
    const id = crypto.randomUUID();
    const url = `/api/images/${id}`;
    const maxRows = await sql<{ n: number }>`select coalesce(max(sort), 0)::int as n from model_images where model_slug = ${data.modelSlug}`;
    const sort = num(maxRows[0]?.n) + 1;
    await sql`
      insert into model_images (id, model_slug, url, sort, mime, bytes, size_bytes)
      values (${id}, ${data.modelSlug}, ${url}, ${sort}, ${validated.mime}, decode(${validated.base64}, 'base64'), ${validated.sizeBytes})
    `;
    if (data.makeHero || !exists[0].hero_image) {
      await sql`update models set hero_image = ${url} where slug = ${data.modelSlug}`;
    }
    await audit(sql, context.userId, "model.image_upload", "model", data.modelSlug, {
      id,
      mime: validated.mime,
      sizeBytes: validated.sizeBytes,
    });
    return { id, url };
  });

export const addModelImageUrl = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    return {
      modelSlug: str(o.modelSlug, "Model"),
      url: str(o.url, "Image URL").slice(0, 500),
      makeHero: Boolean(o.makeHero),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const { isSafeImageUrl } = await import("./storage.server");
    if (!isSafeImageUrl(data.url)) {
      throw new Error("Enter a valid https://, http://, or local / image URL.");
    }
    const exists = await sql<{ slug: string; hero_image: string }>`select slug, hero_image from models where slug = ${data.modelSlug}`;
    if (!exists[0]) throw new Error("Model not found.");
    const id = crypto.randomUUID();
    const maxRows = await sql<{ n: number }>`select coalesce(max(sort), 0)::int as n from model_images where model_slug = ${data.modelSlug}`;
    const sort = num(maxRows[0]?.n) + 1;
    await sql`insert into model_images (id, model_slug, url, sort) values (${id}, ${data.modelSlug}, ${data.url}, ${sort})`;
    if (data.makeHero || !exists[0].hero_image) {
      await sql`update models set hero_image = ${data.url} where slug = ${data.modelSlug}`;
    }
    await audit(sql, context.userId, "model.image_url", "model", data.modelSlug, { id });
    return { id, url: data.url };
  });

export const deleteModelImage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => ({ id: str(obj(value).id, "Image") }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const deleted = await sql<{ model_slug: string; url: string }>`
      delete from model_images where id = ${data.id} returning model_slug, url
    `;
    const row = deleted[0];
    if (row) {
      const m = await sql<{ hero_image: string }>`select hero_image from models where slug = ${row.model_slug}`;
      if (m[0]?.hero_image === row.url) {
        const next = await sql<{ url: string }>`
          select url from model_images where model_slug = ${row.model_slug} order by sort, id limit 1
        `;
        await sql`update models set hero_image = ${next[0]?.url ?? ""} where slug = ${row.model_slug}`;
      }
      await audit(sql, context.userId, "model.image_delete", "model", row.model_slug, { id: data.id });
    }
    return { ok: true as const };
  });

export const savePrices = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const int = (key: string) => {
      const n = Number(o[key]);
      if (!Number.isInteger(n) || n < 0) throw new Error(`${key} must be a whole number of paise.`);
      return n;
    };
    return {
      slug: str(o.slug, "Model"),
      hourlyPaise: int("hourlyPaise"),
      dailyPaise: int("dailyPaise"),
      weeklyPaise: int("weeklyPaise"),
      monthlyPaise: int("monthlyPaise"),
      includedKm: int("includedKm"),
      extraKmPaise: int("extraKmPaise"),
      unlimitedPaise: int("unlimitedPaise"),
      fuelPaise: int("fuelPaise"),
      weekendPct: int("weekendPct"),
      minHours: int("minHours"),
      depositPaise: int("depositPaise"),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    if (data.weekendPct > 100 || data.minHours < 1 || data.minHours > 72) throw new Error("Check the weekend percent and minimum hours.");
    await sql`update model_prices set hourly_paise=${data.hourlyPaise}, daily_paise=${data.dailyPaise}, weekly_paise=${data.weeklyPaise},
      monthly_paise=${data.monthlyPaise}, included_km_per_day=${data.includedKm}, extra_km_paise=${data.extraKmPaise},
      unlimited_per_day_paise=${data.unlimitedPaise}, fuel_inclusive_per_day_paise=${data.fuelPaise},
      weekend_surcharge_pct=${data.weekendPct}, min_hours=${data.minHours} where model_slug=${data.slug}`;
    await sql`update models set deposit_paise=${data.depositPaise} where slug=${data.slug}`;
    await audit(sql, context.userId, "price.save", "model", data.slug, data);
    return { ok: true as const };
  });

export const addVehicle = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    return {
      model: str(o.model, "Model"),
      location: str(o.location, "Desk"),
      registration: str(o.registration, "Registration").toUpperCase().slice(0, 16),
      color: str(o.color, "Colour").slice(0, 40),
      year: Number(o.year),
      odometer: Number(o.odometer),
      insurance: opt(o.insurance),
      puc: opt(o.puc),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    if (data.year < 2015 || data.year > 2035) throw new Error("Check the year.");
    const id = crypto.randomUUID();
    await sql`insert into vehicles (id, model_slug, location_id, registration, color, year, odometer_km, insurance_expires, puc_expires, permit_expires)
      values (${id}, ${data.model}, ${data.location}, ${data.registration}, ${data.color}, ${data.year}, ${Math.max(0, Math.round(data.odometer || 0))},
        ${data.insurance || null}, ${data.puc || null}, ${data.insurance || null})`;
    await audit(sql, context.userId, "vehicle.add", "vehicle", id, data);
    return { id };
  });

export const setVehicleStatus = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const status = opt(obj(value).status);
    if (!["active", "maintenance", "inactive"].includes(status)) throw new Error("Unknown status.");
    return { id: str(obj(value).id, "Vehicle"), status };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    await sql`update vehicles set status = ${data.status} where id = ${data.id}`;
    await audit(sql, context.userId, "vehicle.status", "vehicle", data.id, data);
    return { ok: true as const };
  });

export const addMaintenance = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    return {
      vehicleId: str(o.vehicleId, "Vehicle"),
      kind: str(o.kind, "Kind").slice(0, 80),
      notes: opt(o.notes).slice(0, 400),
      startsAt: str(o.startsAt, "Start"),
      endsAt: str(o.endsAt, "End"),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const id = crypto.randomUUID();
    try {
      await sql`insert into maintenance (id, vehicle_id, kind, notes, starts_at, ends_at, status)
        values (${id}, ${data.vehicleId}, ${data.kind}, ${data.notes}, ${data.startsAt}::timestamptz, ${data.endsAt}::timestamptz, 'open')`;
    } catch (error) {
      mapDb(error);
    }
    await audit(sql, context.userId, "maintenance.add", "vehicle", data.vehicleId, data);
    return { id };
  });

export const finishMaintenance = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Job"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    await sql`update maintenance set status = 'done' where id = ${id}`;
    return { ok: true as const };
  });

export const addModelImage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const url = str(obj(value).url, "Image");
    if (url.startsWith("data:") && url.length > 900_000) throw new Error("Image is too large.");
    if (!url.startsWith("data:image/") && !url.startsWith("/")) throw new Error("Use an uploaded image.");
    return { slug: str(obj(value).slug, "Model"), url };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const id = crypto.randomUUID();
    await sql`insert into model_images (id, model_slug, url, sort) values (${id}, ${data.slug}, ${data.url}, 10)`;
    return { id };
  });

export const opsBookings = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => opt(obj(value).status))
  .handler(async ({ context, data: status }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    await sweep(sql);
    const rows = await sql<{
      id: string; public_code: string; status: string; pickup_at: unknown; return_at: unknown;
      model_name: string; registration: string | null; guest_name: string | null; source: string; location_name: string;
    }>`
      select b.id, b.public_code, b.status, b.pickup_at, b.return_at, m.name as model_name, v.registration,
             b.guest_name, b.source, l.name as location_name
      from bookings b
      join models m on m.slug = b.model_slug
      left join vehicles v on v.id = b.vehicle_id
      join locations l on l.id = b.location_id
      where (${status} = '' or b.status = ${status})
      order by b.pickup_at desc limit 80
    `;
    return rows.map((r) => ({
      id: r.id, code: r.public_code, status: r.status, model: r.model_name, registration: r.registration,
      guest: r.guest_name, source: r.source, desk: r.location_name, pickupAt: stamp(r.pickup_at), returnAt: stamp(r.return_at),
    }));
  });

export const opsBooking = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Booking"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    await sweep(sql);
    const view = await presentBooking(sql, await loadBooking(sql, id));
    const units = await sql<{ id: string; registration: string; location_id: string; status: string }>`
      select id, registration, location_id, status from vehicles where model_slug = ${view.modelSlug} and status <> 'inactive' order by registration
    `;
    return { ...view, units };
  });

export const reviewDocument = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const decision = o.decision === "approved" ? "approved" : o.decision === "rejected" ? "rejected" : "";
    if (!decision) throw new Error("Approve or reject the document.");
    return { id: str(o.id, "Document"), decision, note: opt(o.note).slice(0, 240) };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const docs = await sql<{ id: string; booking_id: string; kind: string }>`select id, booking_id, kind from documents where id = ${data.id}`;
    const doc = docs[0];
    if (!doc?.booking_id) throw new Error("Document not found.");
    await sql`update documents set status = ${data.decision}, reviewer_note = ${data.note} where id = ${doc.id}`;
    const row = await loadBooking(sql, doc.booking_id);
    const all = await sql<{ kind: string; status: string }>`select kind, status from documents where booking_id = ${row.id}`;
    const approved = (kind: string) => all.some((d) => d.kind === kind && d.status === "approved");
    if (data.decision === "rejected" && row.status === "verification") {
      await sql`update bookings set status = 'verification_rejected', updated_at = now() where id = ${row.id}`;
      await event(sql, row.id, context.userId, "verification", "verification_rejected", data.note || "A document was rejected.");
      await notify(sql, row.customer_user_id, "Document needs a new copy", row.public_code, `/bookings/${row.id}`);
    }
    if (approved("licence") && approved("identity") && row.status === "verification") {
      const quote = json<Quote>(row.quote);
      const expires = new Date(Date.now() + (await loadPolicy(sql)).payment_hold_hours * 3_600_000).toISOString();
      await sql`update bookings set status = 'payment_due', expires_at = ${expires}::timestamptz, updated_at = now() where id = ${row.id}`;
      await sql`insert into payments (id, booking_id, amount_paise, kind, status) values (${crypto.randomUUID()}, ${row.id}, ${quote.payableNowPaise}, 'rent', 'initiated')`;
      await event(sql, row.id, context.userId, "verification", "payment_due", "Documents approved. Payment is due.");
      await notify(sql, row.customer_user_id, "Documents approved", `Pay ${row.public_code} and send the reference. The desk confirms the amount.`, `/bookings/${row.id}`);
    }
    await audit(sql, context.userId, "document.review", "document", doc.id, data);
    return { ok: true as const };
  });

export const capturePayment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => ({ id: str(obj(value).id, "Booking"), reference: opt(obj(value).reference).slice(0, 80) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const row = await loadBooking(sql, data.id);
    if (row.status !== "payment_due") throw new Error("This booking is not waiting for payment.");
    const quote = json<Quote>(row.quote);
    const updated = await sql`update payments set status = 'captured', gateway = coalesce(gateway, 'desk'), reference = coalesce(${data.reference || null}, reference),
      captured_at = now(), captured_by = ${context.userId}
      where booking_id = ${row.id} and kind = 'rent' and status in ('initiated','reference_submitted') and amount_paise = ${quote.payableNowPaise}
      returning id`;
    if (!updated.length) {
      const already = await sql`select id from payments where booking_id = ${row.id} and kind = 'rent' and status = 'captured'`;
      if (!already.length) throw new Error("No matching payment amount is waiting.");
    }
    await sql`update bookings set status = 'confirmed', expires_at = null, updated_at = now() where id = ${row.id} and status = 'payment_due'`;
    await event(sql, row.id, context.userId, "payment_due", "confirmed", "Desk confirmed the payment.");
    await notify(sql, row.customer_user_id, "Booking confirmed", row.public_code, `/bookings/${row.id}`);
    await audit(sql, context.userId, "payment.capture", "booking", row.id, { reference: data.reference });
    return { ok: true as const };
  });

export const failPayment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Booking"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const row = await loadBooking(sql, id);
    if (row.status !== "payment_due") throw new Error("This booking is not waiting for payment.");
    await sql`update payments set status = 'failed' where booking_id = ${row.id} and kind = 'rent' and status in ('initiated','reference_submitted')`;
    await sql`update bookings set status = 'payment_failed', updated_at = now() where id = ${row.id}`;
    await event(sql, row.id, context.userId, "payment_due", "payment_failed", "Desk could not match the payment.");
    await notify(sql, row.customer_user_id, "Payment not matched", row.public_code, `/bookings/${row.id}`);
    return { ok: true as const };
  });

export const reopenPayment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Booking"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const row = await loadBooking(sql, id);
    if (row.status !== "payment_failed") throw new Error("Only a failed payment can be reopened.");
    const quote = json<Quote>(row.quote);
    const expires = new Date(Date.now() + (await loadPolicy(sql)).payment_hold_hours * 3_600_000).toISOString();
    await sql`update bookings set status = 'payment_due', expires_at = ${expires}::timestamptz, updated_at = now() where id = ${row.id} and status = 'payment_failed'`;
    await sql`insert into payments (id, booking_id, amount_paise, kind, status) values (${crypto.randomUUID()}, ${row.id}, ${quote.payableNowPaise}, 'rent', 'initiated')`;
    await event(sql, row.id, context.userId, "payment_failed", "payment_due", "Payment reopened.");
    await notify(sql, row.customer_user_id, "Payment reopened", row.public_code, `/bookings/${row.id}`);
    return { ok: true as const };
  });

export const markPreparing = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Booking"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const row = await loadBooking(sql, id);
    if (row.status !== "confirmed") throw new Error("Confirm payment before preparation.");
    await sql`update bookings set status = 'preparing', updated_at = now() where id = ${row.id} and status = 'confirmed'`;
    await event(sql, row.id, context.userId, "confirmed", "preparing", "Car pulled for preparation.");
    await notify(sql, row.customer_user_id, "Car being prepared", row.public_code, `/bookings/${row.id}`);
    return { ok: true as const };
  });

export const recordHandover = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const customerOdometer = Number(o.customerOdometer ?? o.odometer);
    const hubOdometer = o.hubOdometer != null && o.hubOdometer !== "" ? Number(o.hubOdometer) : customerOdometer;
    const fuel = Number(o.fuel);
    const fastagBalancePaise = Math.max(0, Math.round(Number(o.fastagBalancePaise ?? 0) || 0));
    if (!Number.isInteger(customerOdometer) || customerOdometer < 0) throw new Error("Enter the handover odometer with customer.");
    if (!Number.isInteger(hubOdometer) || hubOdometer < 0 || hubOdometer > customerOdometer) {
      throw new Error("Hub odometer must be a whole number not exceeding the customer handover odometer.");
    }
    if (!Number.isInteger(fuel) || fuel < 0 || fuel > 100) throw new Error("Fuel is a percentage from 0 to 100.");
    const remarks = opt(o.remarks || o.note).slice(0, 500);
    return {
      id: str(o.id, "Booking"),
      hubOdometer,
      customerOdometer,
      fuel,
      fastagBalancePaise,
      deliveryAddress: opt(o.deliveryAddress).slice(0, 240),
      checklist: o.checklist ? normalizeChecklist(o.checklist) : defaultChecklist(true),
      carMarks: o.carMarks ? normalizeCarMarks(o.carMarks) : [],
      remarks,
      officeSignedBy: opt(o.officeSignedBy).slice(0, 80),
      photo: opt(o.photo),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const profile = await owned(sql, context.userId);
    const row = await loadBooking(sql, data.id);
    if (!["preparing", "handover"].includes(row.status)) throw new Error("The car is not ready to hand over.");
    const signer = data.officeSignedBy || profile.display_name || "Desk";
    await sql`
      insert into handover_sheets (
        booking_id, phase, hub_odometer, customer_odometer, fuel_level, fastag_balance_paise,
        checklist, car_marks, charges, remarks, office_signed_by, office_signed_at, updated_at
      ) values (
        ${row.id}, 'delivery', ${data.hubOdometer}, ${data.customerOdometer}, ${data.fuel}, ${data.fastagBalancePaise},
        ${JSON.stringify(data.checklist)}::jsonb, ${JSON.stringify(data.carMarks)}::jsonb, ${JSON.stringify(emptySheetCharges())}::jsonb,
        ${data.remarks}, ${signer}, now(), now()
      )
      on conflict (booking_id, phase) do update set
        hub_odometer = excluded.hub_odometer,
        customer_odometer = excluded.customer_odometer,
        fuel_level = excluded.fuel_level,
        fastag_balance_paise = excluded.fastag_balance_paise,
        checklist = excluded.checklist,
        car_marks = excluded.car_marks,
        remarks = excluded.remarks,
        office_signed_by = excluded.office_signed_by,
        office_signed_at = now(),
        updated_at = now()
    `;
    if (data.deliveryAddress) {
      await sql`update bookings set delivery_address = ${data.deliveryAddress} where id = ${row.id}`;
    }
    await sql`insert into trips (booking_id, start_odometer, start_fuel, handover_at, handover_note)
      values (${row.id}, ${data.customerOdometer}, ${data.fuel}, now(), ${data.remarks})
      on conflict (booking_id) do update set start_odometer = ${data.customerOdometer}, start_fuel = ${data.fuel}, handover_at = now(), handover_note = ${data.remarks}`;
    if (data.photo.startsWith("data:image/")) {
      const b64 = data.photo.replace(/^data:[^;]+;base64,/, "");
      if (b64.length < 1_600_000) {
        await sql`insert into inspection_photos (id, booking_id, phase, mime, bytes)
          values (${crypto.randomUUID()}, ${row.id}, 'handover', 'image/jpeg', decode(${b64}, 'base64'))`;
      }
    }
    if (row.vehicle_id) await sql`update vehicles set odometer_km = ${data.customerOdometer} where id = ${row.vehicle_id}`;
    await sql`update bookings set status = 'handover', updated_at = now() where id = ${row.id} and status = 'preparing'`;
    await event(sql, row.id, context.userId, row.status, "handover", `Delivery sheet saved (hub ${data.hubOdometer} km, customer ${data.customerOdometer} km, fuel ${data.fuel}%).`);
    await notify(sql, row.customer_user_id, "Car ready", `Review the handover sheet and sign to take ${row.public_code}.`, `/bookings/${row.id}`);
    return { ok: true as const };
  });

export const deskHandover = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    return { id: str(o.id, "Booking"), signerName: opt(o.signerName).slice(0, 80) };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const row = await loadBooking(sql, data.id);
    if (row.status !== "handover") throw new Error("Record the handover sheet first.");
    if (data.signerName) {
      await sql`
        update handover_sheets
           set customer_signed_by = ${data.signerName},
               customer_signed_at = coalesce(customer_signed_at, now()),
               updated_at = now()
         where booking_id = ${row.id} and phase = 'delivery'
      `;
    }
    await sql`update bookings set status = 'active', updated_at = now() where id = ${row.id} and status = 'handover'`;
    await event(sql, row.id, context.userId, "handover", "active", "Desk released the car.");
    return { ok: true as const };
  });

export const recordReturn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const customerOdometer = Number(o.customerOdometer ?? o.odometer);
    const hubOdometer = o.hubOdometer != null && o.hubOdometer !== "" ? Number(o.hubOdometer) : customerOdometer;
    const fuel = Number(o.fuel);
    const fastagBalancePaise = Math.max(0, Math.round(Number(o.fastagBalancePaise ?? 0) || 0));
    if (!Number.isInteger(customerOdometer) || customerOdometer < 0) throw new Error("Enter the return odometer from customer.");
    if (!Number.isInteger(hubOdometer) || hubOdometer < customerOdometer) {
      throw new Error("Hub return odometer must be a whole number at or above the customer return odometer.");
    }
    if (!Number.isInteger(fuel) || fuel < 0 || fuel > 100) throw new Error("Fuel is a percentage from 0 to 100.");
    const remarks = opt(o.remarks || o.note).slice(0, 500);
    return {
      id: str(o.id, "Booking"),
      customerOdometer,
      hubOdometer,
      fuel,
      fastagBalancePaise,
      checklist: o.checklist ? normalizeChecklist(o.checklist) : defaultChecklist(true),
      carMarks: o.carMarks ? normalizeCarMarks(o.carMarks) : [],
      remarks,
      officeSignedBy: opt(o.officeSignedBy).slice(0, 80),
      photo: opt(o.photo),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const profile = await owned(sql, context.userId);
    const row = await loadBooking(sql, data.id);
    if (!["active", "returned"].includes(row.status)) throw new Error("The rental is not ready for return.");
    const signer = data.officeSignedBy || profile.display_name || "Desk";
    await sql`
      insert into handover_sheets (
        booking_id, phase, hub_odometer, customer_odometer, fuel_level, fastag_balance_paise,
        checklist, car_marks, charges, remarks, office_signed_by, office_signed_at, updated_at
      ) values (
        ${row.id}, 'return', ${data.hubOdometer}, ${data.customerOdometer}, ${data.fuel}, ${data.fastagBalancePaise},
        ${JSON.stringify(data.checklist)}::jsonb, ${JSON.stringify(data.carMarks)}::jsonb, ${JSON.stringify(emptySheetCharges())}::jsonb,
        ${data.remarks}, ${signer}, now(), now()
      )
      on conflict (booking_id, phase) do update set
        hub_odometer = excluded.hub_odometer,
        customer_odometer = excluded.customer_odometer,
        fuel_level = excluded.fuel_level,
        fastag_balance_paise = excluded.fastag_balance_paise,
        checklist = excluded.checklist,
        car_marks = excluded.car_marks,
        remarks = excluded.remarks,
        office_signed_by = excluded.office_signed_by,
        office_signed_at = now(),
        updated_at = now()
    `;
    await sql`update trips set end_odometer = ${data.customerOdometer}, end_fuel = ${data.fuel}, returned_at = now(), return_note = ${data.remarks} where booking_id = ${row.id}`;
    if (data.photo.startsWith("data:image/")) {
      const b64 = data.photo.replace(/^data:[^;]+;base64,/, "");
      if (b64.length < 1_600_000) {
        await sql`insert into inspection_photos (id, booking_id, phase, mime, bytes)
          values (${crypto.randomUUID()}, ${row.id}, 'return', 'image/jpeg', decode(${b64}, 'base64'))`;
      }
    }
    await sql`update bookings set status = 'inspection', updated_at = now() where id = ${row.id} and status in ('active','returned')`;
    await event(sql, row.id, context.userId, row.status, "inspection", `Return sheet saved (customer ${data.customerOdometer} km, hub ${data.hubOdometer} km, fuel ${data.fuel}%).`);
    return { ok: true as const };
  });

export const settleBooking = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const int = (key: string) => {
      const raw = o[key];
      if (raw == null || raw === "") return 0;
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 0) throw new Error(`${key} must be a non-negative whole number.`);
      return n;
    };
    const damagePaise = int("damagePaise");
    const downtimeDays = int("downtimeDays");
    const remarks = opt(o.remarks || o.note).slice(0, 500);
    if ((damagePaise > 0 || downtimeDays > 0) && remarks.length < 3) {
      throw new Error("Describe the damage or downtime assessment in remarks.");
    }
    return {
      id: str(o.id, "Booking"),
      actualReturn: opt(o.actualReturn),
      fuelRefillPaise: int("fuelRefillPaise"),
      fastagPaise: int("fastagPaise"),
      overspeed126Count: int("overspeed126Count"),
      overspeed136Count: int("overspeed136Count"),
      dirtyReturned: Boolean(o.dirtyReturned),
      cleaningPaise: int("cleaningPaise"),
      damagePaise,
      downtimeDays,
      challanPaise: int("challanPaise"),
      otherPaise: int("otherPaise"),
      remarks,
      officeSignedBy: opt(o.officeSignedBy).slice(0, 80),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const profile = await owned(sql, context.userId);
    const row = await loadBooking(sql, data.id);
    if (row.status !== "inspection") throw new Error("Inspect the car before settlement.");
    const trip = await sql<{ start_odometer: number | null; end_odometer: number | null; start_fuel: number | null; end_fuel: number | null }>`
      select start_odometer, end_odometer, start_fuel, end_fuel from trips where booking_id = ${row.id}
    `;
    const t = trip[0];
    if (t?.start_odometer == null || t.end_odometer == null || t.start_fuel == null || t.end_fuel == null) {
      throw new Error("Handover and return readings are required.");
    }
    const priceRows = await sql<{ daily_paise: number }>`
      select daily_paise from model_prices where model_slug = ${row.model_slug}
    `;
    const dailyPaise = priceRows[0]?.daily_paise ?? 0;
    const policy = await loadPolicy(sql);
    const quote = json<Quote>(row.quote);
    const actual = data.actualReturn ? when(data.actualReturn, "Return") : new Date();
    const amounts = settlementAmounts({
      quote,
      dailyPaise,
      scheduledReturn: new Date(stamp(row.return_at) ?? ""),
      actualReturn: actual,
      startOdometer: t.start_odometer,
      endOdometer: t.end_odometer,
      startFuel: t.start_fuel,
      endFuel: t.end_fuel,
      fuelRefillPaise: data.fuelRefillPaise,
      fastagPaise: data.fastagPaise,
      overspeed126Count: data.overspeed126Count,
      overspeed136Count: data.overspeed136Count,
      dirtyReturned: data.dirtyReturned,
      cleaningPaise: data.cleaningPaise,
      damagePaise: data.damagePaise,
      downtimeDays: data.downtimeDays,
      challanPaise: data.challanPaise,
      otherPaise: data.otherPaise,
      policy,
    });
    const lines = [
      ["extra_km", amounts.extraKmPaise],
      ["late", amounts.latePaise],
      ["fuel_short", amounts.fuelPaise],
      ["fastag", amounts.fastagPaise],
      ["overspeed", amounts.overspeedPaise],
      ["cleaning", amounts.cleaningPaise],
      ["damage", amounts.damagePaise],
      ["downtime", amounts.downtimePaise],
      ["challan", amounts.challanPaise],
      ["other", amounts.otherPaise],
    ] as const;
    for (const [kind, amount] of lines) {
      if (amount > 0) {
        await sql`insert into adjustments (id, booking_id, kind, amount_paise, detail, status)
          values (${crypto.randomUUID()}, ${row.id}, ${kind}, ${amount}, ${JSON.stringify({ note: data.remarks, ...amounts })}::jsonb, 'approved')`;
      }
    }
    const charges = {
      extraKmPaise: amounts.extraKmPaise,
      fastagPaise: amounts.fastagPaise,
      fuelPaise: amounts.fuelPaise,
      damagePaise: amounts.damagePaise,
      downtimePaise: amounts.downtimePaise,
      overspeedPaise: amounts.overspeedPaise,
      cleaningPaise: amounts.cleaningPaise,
      latePaise: amounts.latePaise,
      challanPaise: amounts.challanPaise,
      otherPaise: amounts.otherPaise,
    };
    const signer = data.officeSignedBy || profile.display_name || "Desk";
    await sql`
      update handover_sheets
         set charges = ${JSON.stringify(charges)}::jsonb,
             remarks = case when ${data.remarks} <> '' then ${data.remarks} else remarks end,
             office_signed_by = ${signer},
             office_signed_at = now(),
             updated_at = now()
       where booking_id = ${row.id} and phase = 'return'
    `;
    if (amounts.balanceDuePaise > 0) {
      await sql`insert into payments (id, booking_id, amount_paise, kind, status)
        values (${crypto.randomUUID()}, ${row.id}, ${amounts.balanceDuePaise}, 'settlement', 'initiated')`;
    }
    if (amounts.refundPaise > 0) {
      await sql`insert into refunds (id, booking_id, amount_paise, reason, status)
        values (${crypto.randomUUID()}, ${row.id}, ${amounts.refundPaise}, 'Deposit after settlement', 'pending')`;
    }
    const next = amounts.balanceDuePaise > 0 ? "settlement" : amounts.refundPaise > 0 ? "deposit_refund" : "completed";
    await sql`update bookings set status = ${next}, updated_at = now() where id = ${row.id} and status = 'inspection'`;
    const returnSheets = await sql<{ hub_odometer: number | null }>`
      select hub_odometer from handover_sheets where booking_id = ${row.id} and phase = 'return'
    `;
    const finalOdo = returnSheets[0]?.hub_odometer ?? t.end_odometer;
    if (row.vehicle_id) await sql`update vehicles set odometer_km = ${finalOdo} where id = ${row.vehicle_id}`;
    await event(sql, row.id, context.userId, "inspection", next, data.remarks || `Settlement finalised (${amounts.charges} paise).`);
    await notify(sql, row.customer_user_id, "Settlement ready", row.public_code, `/bookings/${row.id}`);
    await audit(sql, context.userId, "booking.settle", "booking", row.id, amounts);
    return amounts;
  });

export const recordChallan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const amountPaise = Number(o.amountPaise);
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) throw new Error("Challan amount must be greater than zero.");
    return {
      id: str(o.id, "Booking"),
      amountPaise,
      reference: opt(o.reference).slice(0, 80),
      note: str(o.note, "Challan details").slice(0, 240),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const row = await loadBooking(sql, data.id);
    if (!["active", "returned", "inspection", "settlement", "deposit_refund", "completed"].includes(row.status)) {
      throw new Error("Challans apply only to trips that went on the road.");
    }
    await sql`insert into adjustments (id, booking_id, kind, amount_paise, detail, status)
      values (${crypto.randomUUID()}, ${row.id}, 'challan', ${data.amountPaise}, ${JSON.stringify({ note: data.note, reference: data.reference })}::jsonb, 'approved')`;
    await sql`insert into payments (id, booking_id, amount_paise, kind, status, reference)
      values (${crypto.randomUUID()}, ${row.id}, ${data.amountPaise}, 'challan', 'initiated', ${data.reference || null})`;
    await event(sql, row.id, context.userId, row.status, row.status, `Traffic challan recorded: ${data.note}`);
    await notify(sql, row.customer_user_id, "Traffic challan notice", `${row.public_code}: ${data.note}`, `/bookings/${row.id}`);
    await audit(sql, context.userId, "booking.challan", "booking", row.id, data);
    return { ok: true as const };
  });

export const confirmSettlementPayment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => ({ id: str(obj(value).id, "Payment"), reference: opt(obj(value).reference).slice(0, 80) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const rows = await sql<{ id: string; booking_id: string; kind: string; status: string }>`
      select id, booking_id, kind, status from payments where id = ${data.id}
    `;
    const pay = rows[0];
    if (!pay || !["initiated", "reference_submitted"].includes(pay.status)) {
      throw new Error("That payment is not open.");
    }
    await sql`update payments set status = 'captured', gateway = coalesce(gateway, 'desk'),
      reference = coalesce(${data.reference || null}, reference), captured_at = now(), captured_by = ${context.userId}
      where id = ${pay.id}`;
    const booking = await loadBooking(sql, pay.booking_id);
    if (booking.status === "settlement") {
      const open = await sql`select id from payments where booking_id = ${booking.id} and status in ('initiated', 'reference_submitted')`;
      if (!open.length) {
        const openRefund = await sql`select id from refunds where booking_id = ${booking.id} and status in ('pending', 'processing')`;
        const next = openRefund.length ? "deposit_refund" : "completed";
        await sql`update bookings set status = ${next}, updated_at = now() where id = ${booking.id} and status = 'settlement'`;
        await event(sql, booking.id, context.userId, "settlement", next, "Settlement balance received.");
      }
    }
    await audit(sql, context.userId, "payment.settle_capture", "payment", pay.id, { reference: data.reference });
    return { ok: true as const };
  });

export const markRefund = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => ({ id: str(obj(value).id, "Refund"), decision: opt(obj(value).decision) === "rejected" ? "rejected" : "refunded" }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const rows = await sql<{ id: string; booking_id: string; status: string }>`select id, booking_id, status from refunds where id = ${data.id}`;
    const refund = rows[0];
    if (!refund || !["pending", "processing"].includes(refund.status)) throw new Error("That refund is not open.");
    await sql`update refunds set status = ${data.decision}, updated_at = now() where id = ${refund.id}`;
    if (data.decision === "refunded") {
      const open = await sql`select id from refunds where booking_id = ${refund.booking_id} and status in ('pending','processing')`;
      if (!open.length) {
        await sql`update bookings set status = 'completed', updated_at = now() where id = ${refund.booking_id} and status = 'deposit_refund'`;
        await event(sql, refund.booking_id, context.userId, "deposit_refund", "completed", "Deposit refund marked.");
      }
    }
    await audit(sql, context.userId, "refund.mark", "refund", refund.id, data);
    return { ok: true as const };
  });

export const decideExtension = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => ({ id: str(obj(value).id, "Request"), accept: Boolean(obj(value).accept) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const rows = await sql<{ id: string; booking_id: string; detail: unknown; status: string }>`
      select id, booking_id, detail, status from adjustments where id = ${data.id} and kind = 'extension'
    `;
    const req = rows[0];
    if (!req || req.status !== "proposed") throw new Error("That extension is not open.");
    const row = await loadBooking(sql, req.booking_id);
    if (!data.accept) {
      await sql`update adjustments set status = 'rejected' where id = ${req.id}`;
      await event(sql, row.id, context.userId, row.status, row.status, "Extension declined.");
      return { ok: true as const };
    }
    const detail = json<{ returnAt?: string }>(req.detail);
    const nextReturn = when(detail.returnAt ?? "", "Return");
    const priced = await priceFor(sql, {
      model: row.model_slug,
      location: row.location_id,
      pickup: new Date(stamp(row.pickup_at) ?? ""),
      returnAt: nextReturn,
      kmPlan: row.km_plan === "unlimited" ? "unlimited" : "fixed",
      fuelPlan: row.fuel_plan === "inclusive" ? "inclusive" : "exclusive",
      fulfillment: row.fulfillment === "doorstep" ? "doorstep" : "self",
      coupon: "",
      userId: row.customer_user_id,
    });
    const old = json<Quote>(row.quote);
    const delta = Math.max(0, priced.quote.rentTotalPaise - old.rentTotalPaise);
    const merged = { ...priced.quote, depositPaise: old.depositPaise, payableNowPaise: priced.quote.rentTotalPaise + old.depositPaise };
    try {
      const updated = await sql`
        update bookings
           set return_at = ${nextReturn.toISOString()}::timestamptz,
               block_end_at = ${priced.blockEnd.toISOString()}::timestamptz,
               quote = ${JSON.stringify(merged)}::jsonb,
               updated_at = now()
         where id = ${row.id} and status = 'active'
         returning id
      `;
      if (!updated.length) throw new Error("The rental is no longer active.");
    } catch (error) {
      mapDb(error);
    }
    await sql`update adjustments set status = 'approved', amount_paise = ${delta} where id = ${req.id}`;
    if (delta > 0) {
      await sql`insert into payments (id, booking_id, amount_paise, kind, status)
        values (${crypto.randomUUID()}, ${row.id}, ${delta}, 'adjustment', 'initiated')`;
    }
    await event(sql, row.id, context.userId, "active", "active", `Return moved. Extra rent ${delta} paise.`);
    await notify(sql, row.customer_user_id, "Extension updated", row.public_code, `/bookings/${row.id}`);
    return { deltaPaise: delta };
  });

export const reassignVehicle = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => ({ id: str(obj(value).id, "Booking"), vehicleId: str(obj(value).vehicleId, "Vehicle") }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const row = await loadBooking(sql, data.id);
    const units = await sql<{ id: string; model_slug: string; location_id: string }>`select id, model_slug, location_id from vehicles where id = ${data.vehicleId} and status = 'active'`;
    const unit = units[0];
    if (!unit || unit.model_slug !== row.model_slug) throw new Error("Choose an active car of the same model.");
    try {
      await sql`update bookings set vehicle_id = ${unit.id}, updated_at = now() where id = ${row.id}`;
    } catch (error) {
      mapDb(error);
    }
    await event(sql, row.id, context.userId, row.status, row.status, `Reassigned to ${unit.id}.`);
    await audit(sql, context.userId, "booking.reassign", "booking", row.id, data);
    return { ok: true as const };
  });

export const createDeskBooking = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const data = searchBody(value);
    const o = obj(value);
    return {
      ...data,
      guestName: str(o.guestName, "Guest name").slice(0, 80),
      guestPhone: str(o.guestPhone, "Phone").slice(0, 20),
      deliveryAddress: opt(o.deliveryAddress).slice(0, 240),
      reference: opt(o.reference).slice(0, 80),
      source: o.source === "offline" ? "offline" as const : "telephone" as const,
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    await sweep(sql);
    if (data.reference && data.reference.length < 4) throw new Error("A paid desk booking needs a reference of at least 4 characters.");
    return reserve(sql, {
      actor: context.userId,
      userId: null,
      guestName: data.guestName,
      guestPhone: data.guestPhone,
      source: data.source,
      model: str(data.slug, "Car"),
      location: str(data.location, "Desk"),
      pickup: when(data.pickup, "Pickup"),
      returnAt: when(data.returnAt, "Return"),
      kmPlan: data.kmPlan,
      fuelPlan: data.fuelPlan,
      fulfillment: data.fulfillment,
      deliveryAddress: data.deliveryAddress,
      coupon: data.coupon,
      idempotencyKey: "",
      confirmedReference: data.reference,
    });
  });

export const opsCancel = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Booking"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    return cancelBooking(sql, await loadBooking(sql, id), context.userId);
  });

export const savePolicies = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => asPolicy(value))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    if (data.gst_pct < 0 || data.gst_pct > 40) throw new Error("GST percent looks wrong.");
    if (data.cancel_fee_pct > 100 || data.cancel_fee_pct_after_start > 100) throw new Error("Cancellation percent looks wrong.");
    await sql`insert into business_config (key, value) values ('policies', ${JSON.stringify(data)}::jsonb)
      on conflict (key) do update set value = excluded.value, updated_at = now()`;
    await audit(sql, context.userId, "policy.save", "config", "policies", data);
    return { ok: true as const };
  });

export const saveSeason = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const pct = Number(o.surchargePct);
    if (!Number.isInteger(pct) || pct < 0 || pct > 100) throw new Error("Season percent looks wrong.");
    return { id: opt(o.id) || crypto.randomUUID(), name: str(o.name, "Name").slice(0, 60), starts: str(o.starts, "Start"), ends: str(o.ends, "End"), pct, active: o.active !== false };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    await sql`insert into seasons (id, name, starts_on, ends_on, surcharge_pct, active)
      values (${data.id}, ${data.name}, ${data.starts}::date, ${data.ends}::date, ${data.pct}, ${data.active})
      on conflict (id) do update set name = excluded.name, starts_on = excluded.starts_on, ends_on = excluded.ends_on,
        surcharge_pct = excluded.surcharge_pct, active = excluded.active`;
    await audit(sql, context.userId, "season.save", "season", data.id, data);
    return { ok: true as const };
  });

export const saveCoupon = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const kind = o.kind === "flat" ? "flat" : "percent";
    const amount = Number(o.amount);
    if (!Number.isInteger(amount) || amount <= 0) throw new Error("Coupon amount looks wrong.");
    if (kind === "percent" && amount > 80) throw new Error("Keep a percent coupon at 80 or below.");
    return {
      code: str(o.code, "Code").toUpperCase().slice(0, 20),
      label: str(o.label, "Label").slice(0, 80),
      kind, amount, minDays: Math.max(1, Number(o.minDays) || 1),
      maxUses: o.maxUses === "" || o.maxUses == null ? null : Number(o.maxUses),
      active: o.active !== false,
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    await sql`insert into coupons (code, label, kind, amount, min_days, max_uses, active)
      values (${data.code}, ${data.label}, ${data.kind}, ${data.amount}, ${data.minDays}, ${data.maxUses}, ${data.active})
      on conflict (code) do update set label = excluded.label, kind = excluded.kind, amount = excluded.amount,
        min_days = excluded.min_days, max_uses = excluded.max_uses, active = excluded.active`;
    await audit(sql, context.userId, "coupon.save", "coupon", data.code, data);
    return { ok: true as const };
  });

export const saveLocation = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const isHub = Boolean(o.isHub);
    const distanceKm = isHub ? 0 : Math.max(0, Math.round(Number(o.distanceKm ?? 0) || 0));
    const transitHours = isHub ? 0 : Math.max(0, Math.round(Number(o.transitHours ?? 0) || 0));
    const fee = isHub ? 0 : Number(o.deliveryFeePaise ?? 0);
    if (!Number.isInteger(fee) || fee < 0) throw new Error("Delivery fee looks wrong.");
    return {
      id: opt(o.id) || crypto.randomUUID(),
      city: str(o.city, "City").slice(0, 40),
      name: str(o.name, "Name").slice(0, 60),
      address: str(o.address, "Address").slice(0, 160),
      lat: Number(o.lat),
      lng: Number(o.lng),
      deliveryFeePaise: fee,
      isHub,
      distanceKm,
      transitHours,
      open: str(o.open, "Opens"),
      close: str(o.close, "Closes"),
      active: o.active !== false,
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const policy = await loadPolicy(sql);
    const computedFee = data.isHub
      ? 0
      : data.distanceKm > 0
        ? data.distanceKm * policy.delivery_rate_per_km_paise
        : data.deliveryFeePaise;
    await sql`insert into locations (id, city, name, address, lat, lng, delivery_fee_paise, operating_open, operating_close, active, is_hub, distance_km, transit_hours)
      values (${data.id}, ${data.city}, ${data.name}, ${data.address}, ${data.lat}, ${data.lng}, ${computedFee}, ${data.open}, ${data.close}, ${data.active}, ${data.isHub}, ${data.distanceKm}, ${data.transitHours})
      on conflict (id) do update set city=excluded.city, name=excluded.name, address=excluded.address, lat=excluded.lat, lng=excluded.lng,
        delivery_fee_paise=excluded.delivery_fee_paise, operating_open=excluded.operating_open, operating_close=excluded.operating_close,
        active=excluded.active, is_hub=excluded.is_hub, distance_km=excluded.distance_km, transit_hours=excluded.transit_hours`;
    await audit(sql, context.userId, "location.save", "location", data.id, data);
    return { ok: true as const };
  });

export const opsCatalog = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const policy = await loadPolicy(sql);
    const seasons = await sql<{ id: string; name: string; starts_on: string; ends_on: string; surcharge_pct: number; active: boolean }>`select id, name, starts_on::text as starts_on, ends_on::text as ends_on, surcharge_pct, active from seasons order by starts_on`;
    const coupons = await sql<{ code: string; label: string; kind: string; amount: number; min_days: number; max_uses: number | null; used_count: number; active: boolean }>`select code, label, kind, amount, min_days, max_uses, used_count, active from coupons order by code`;
    const locations = await sql<{ id: string; city: string; name: string; address: string; lat: number; lng: number; delivery_fee_paise: number; operating_open: string; operating_close: string; active: boolean; is_hub: boolean; distance_km: number; transit_hours: number }>`
      select id, city, name, address, lat, lng, delivery_fee_paise, operating_open, operating_close, active, is_hub, distance_km, transit_hours
      from locations order by is_hub desc, distance_km asc, city, name
    `;
    const invite = await sql<{ value: unknown }>`select value from business_config where key = 'ops_invite_hash'`;
    const models = await sql<{ slug: string; name: string }>`select slug, name from models where active = true order by name`;
    const inviteConfigured = typeof invite[0]?.value === "string" && invite[0].value.length > 0;
    const { getRazorpayPublicConfig } = await import("./gateway.server");
    const razorpay = await getRazorpayPublicConfig(sql);
    return { policy, seasons, coupons, locations, models, inviteConfigured, razorpay };
  });

export const saveRazorpayConfig = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    return {
      enabled: Boolean(o.enabled),
      keyId: opt(o.keyId).slice(0, 100),
      webhookSecret: opt(o.webhookSecret).slice(0, 160),
      clearSecret: Boolean(o.clearSecret),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const { loadRazorpayConfig, getRazorpayPublicConfig } = await import("./gateway.server");
    const current = await loadRazorpayConfig(sql);
    const nextSecret = data.clearSecret
      ? ""
      : data.webhookSecret
        ? data.webhookSecret
        : current.webhookSecret;
    const nextKeyId = data.keyId || (data.enabled ? current.keyId : "");
    if (data.enabled && (!nextKeyId || !nextSecret)) {
      throw new Error("Enter both a Razorpay Key ID and Webhook Secret to enable online payments.");
    }
    const payload = {
      enabled: data.enabled,
      keyId: data.enabled ? nextKeyId : data.keyId,
      webhookSecret: nextSecret,
    };
    await sql`
      insert into business_config (key, value)
      values ('razorpay_settings', ${JSON.stringify(payload)}::jsonb)
      on conflict (key) do update set value = excluded.value, updated_at = now()
    `;
    await audit(sql, context.userId, "payments.razorpay_config", "config", "razorpay_settings", {
      enabled: payload.enabled,
      hasKeyId: Boolean(payload.keyId),
      hasWebhookSecret: Boolean(payload.webhookSecret),
    });
    return getRazorpayPublicConfig(sql);
  });

export const setInvite = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const code = str(obj(value).code, "Invite code");
    if (code.length < 10) throw new Error("Invite code must be at least 10 characters.");
    return code.slice(0, 64);
  })
  .handler(async ({ context, data: code }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const { hashInviteCode } = await import("./admin-onboarding.server");
    const hash = hashInviteCode(code);
    await sql`insert into business_config (key, value) values ('ops_invite_hash', ${JSON.stringify(hash)}::jsonb)
      on conflict (key) do update set value = excluded.value, updated_at = now()`;
    await sql`delete from business_config where key = 'ops_invite'`;
    await audit(sql, context.userId, "ops.invite_rotate", "config", "ops_invite_hash", {});
    return { ok: true as const };
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const role = o.role === "admin" ? "admin" : o.role === "customer" ? "customer" : "";
    if (!role) throw new Error("Invalid role.");
    return { userId: str(o.userId, "User"), role };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const target = await sql<{ user_id: string; role: string }>`
      select user_id, role from profiles where user_id = ${data.userId}
    `;
    if (!target[0]) throw new Error("User not found.");
    if (target[0].role === "admin" && data.role === "customer") {
      const admins = await sql<{ n: number }>`select count(*)::int as n from profiles where role = 'admin'`;
      if (num(admins[0]?.n) <= 1) {
        throw new Error("Cannot remove the last administrator.");
      }
    }
    await sql`update profiles set role = ${data.role} where user_id = ${data.userId}`;
    await audit(sql, context.userId, "ops.role_change", "profile", data.userId, { role: data.role });
    return { ok: true as const };
  });

export const opsCustomers = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const people = await sql<{ user_id: string; display_name: string; email: string; phone: string; role: string; trips: number }>`
      select p.user_id, p.display_name, p.email, p.phone, p.role,
             (select count(*)::int from bookings b where b.customer_user_id = p.user_id) as trips
      from profiles p order by p.created_at desc limit 80
    `;
    const queue = await sql<{ id: string; booking_id: string; kind: string; filename: string; status: string; public_code: string }>`
      select d.id, d.booking_id, d.kind, d.filename, d.status, b.public_code
      from documents d join bookings b on b.id = d.booking_id
      where d.status = 'pending' order by d.created_at limit 40
    `;
    return { people, queue };
  });

export const readDocument = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => str(obj(value).id, "Document"))
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    const profile = await ensureProfile(sql, context.userId);
    const rows = await sql<{ user_id: string; mime: string; filename: string; base64: string }>`
      select user_id, mime, filename, encode(bytes, 'base64') as base64 from documents where id = ${id}
    `;
    const doc = rows[0];
    if (!doc) throw new Error("Document not found.");
    if (doc.user_id !== context.userId && profile.role !== "admin") throw new Error("You cannot open this document.");
    return { mime: doc.mime, filename: doc.filename, base64: doc.base64 };
  });

export const opsSupport = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const rows = await sql<{ id: string; category: string; message: string; status: string; reply: string | null; created_at: unknown; booking_id: string | null }>`
      select id, category, message, status, reply, created_at, booking_id from support_requests order by created_at desc limit 60
    `;
    return rows.map((r) => ({
      id: r.id,
      category: r.category,
      message: r.message,
      status: r.status,
      reply: r.reply,
      booking_id: r.booking_id,
      at: stamp(r.created_at),
    }));
  });

export const replySupport = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => {
    const o = obj(value);
    const status = o.status === "resolved" ? "resolved" : o.status === "in_progress" ? "in_progress" : "open";
    return { id: str(o.id, "Request"), reply: str(o.reply, "Reply").slice(0, 800), status };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const rows = await sql<{ user_id: string }>`update support_requests set reply = ${data.reply}, status = ${data.status}, updated_at = now()
      where id = ${data.id} returning user_id`;
    await notify(sql, rows[0]?.user_id ?? null, "The desk replied", data.reply, "/support");
    return { ok: true as const };
  });

export const mySupport = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ id: string; category: string; message: string; status: string; reply: string | null; created_at: unknown }>`
      select id, category, message, status, reply, created_at from support_requests
      where user_id = ${context.userId} order by created_at desc
    `;
    return rows.map((r) => ({
      id: r.id,
      category: r.category,
      message: r.message,
      status: r.status,
      reply: r.reply,
      at: stamp(r.created_at),
    }));
  });

export const exportLedger = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: unknown) => ({ from: str(obj(value).from, "From"), to: str(obj(value).to, "To") }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await owned(sql, context.userId);
    const bookings = await sql<{
      public_code: string; status: string; source: string; customer_name: string | null;
      model_name: string; registration: string | null; city: string;
      pickup_at: unknown; return_at: unknown; rent: number; gst: number; deposit: number;
    }>`
      select b.public_code, b.status, b.source,
             coalesce(nullif(p.display_name, ''), nullif(b.guest_name, ''), 'Guest') as customer_name,
             m.name as model_name, v.registration, l.city,
             b.pickup_at, b.return_at,
             coalesce((b.quote->>'rentTotalPaise')::int, 0) as rent,
             coalesce((b.quote->>'gstPaise')::int, 0) as gst,
             coalesce((b.quote->>'depositPaise')::int, 0) as deposit
      from bookings b
      join models m on m.slug = b.model_slug
      join locations l on l.id = b.location_id
      left join vehicles v on v.id = b.vehicle_id
      left join profiles p on p.user_id = b.customer_user_id
      where b.pickup_at >= ${data.from}::timestamptz and b.pickup_at < ${data.to}::timestamptz
      order by b.pickup_at
    `;
    const payments = await sql<{
      public_code: string; kind: string; status: string; gateway: string | null;
      reference: string | null; amount_paise: number; created_at: unknown;
    }>`
      select b.public_code, py.kind, py.status, py.gateway, py.reference, py.amount_paise, py.created_at
      from payments py join bookings b on b.id = py.booking_id
      where py.created_at >= ${data.from}::timestamptz and py.created_at < ${data.to}::timestamptz
      order by py.created_at
    `;
    const refunds = await sql<{
      public_code: string; status: string; reason: string; amount_paise: number; created_at: unknown;
    }>`
      select b.public_code, r.status, r.reason, r.amount_paise, r.created_at
      from refunds r join bookings b on b.id = r.booking_id
      where r.created_at >= ${data.from}::timestamptz and r.created_at < ${data.to}::timestamptz
      order by r.created_at
    `;
    const fleet = await sql<{
      registration: string; model_name: string; city: string; status: string;
      odometer_km: number; insurance_expires: string | null; puc_expires: string | null; trips_in_range: number;
    }>`
      select v.registration, m.name as model_name, l.city, v.status, v.odometer_km,
             v.insurance_expires::text, v.puc_expires::text,
             (select count(*)::int from bookings b
              where b.vehicle_id = v.id
                and b.pickup_at >= ${data.from}::timestamptz
                and b.pickup_at < ${data.to}::timestamptz) as trips_in_range
      from vehicles v
      join models m on m.slug = v.model_slug
      join locations l on l.id = v.location_id
      order by m.name, v.registration
    `;
    const { buildLedgerWorkbook } = await import("./reports.server");
    return buildLedgerWorkbook({
      from: data.from,
      to: data.to,
      bookings: bookings.map((b) => ({
        public_code: b.public_code,
        status: b.status,
        source: b.source,
        customer_name: b.customer_name ?? "Guest",
        model_name: b.model_name,
        registration: b.registration,
        city: b.city,
        pickup_at: stamp(b.pickup_at) ?? "",
        return_at: stamp(b.return_at) ?? "",
        rent_paise: num(b.rent),
        gst_paise: num(b.gst),
        deposit_paise: num(b.deposit),
      })),
      payments: payments.map((p) => ({
        public_code: p.public_code,
        kind: p.kind,
        status: p.status,
        gateway: p.gateway,
        reference: p.reference,
        amount_paise: num(p.amount_paise),
        created_at: stamp(p.created_at) ?? "",
      })),
      refunds: refunds.map((r) => ({
        public_code: r.public_code,
        status: r.status,
        reason: r.reason,
        amount_paise: num(r.amount_paise),
        created_at: stamp(r.created_at) ?? "",
      })),
      fleet: fleet.map((v) => ({
        registration: v.registration,
        model_name: v.model_name,
        city: v.city,
        status: v.status,
        odometer_km: num(v.odometer_km),
        insurance_expires: v.insurance_expires,
        puc_expires: v.puc_expires,
        trips_in_range: num(v.trips_in_range),
      })),
    });
  });



