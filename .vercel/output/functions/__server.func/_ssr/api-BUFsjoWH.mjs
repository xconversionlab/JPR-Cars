import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { a as computeQuote, d as normalizeCarMarks, f as normalizeChecklist, i as cancellationAmounts, m as settlementAmounts, n as asPolicy, o as defaultChecklist, p as normalizeSheetCharges, r as authMiddleware, s as emptySheetCharges, u as getSql } from "./sheet-BAVQFJQx.mjs";
// node_modules/.nitro/vite/services/ssr/assets/api-BUFsjoWH.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var IST = 198e5;
var CATS = /* @__PURE__ */ new Set([
	"hatchback",
	"sedan",
	"suv",
	"muv",
	"premium"
]);
var TRANS = /* @__PURE__ */ new Set(["manual", "automatic"]);
var FUELS = /* @__PURE__ */ new Set([
	"petrol",
	"diesel",
	"electric"
]);
function detailOf(value) {
	let raw = value;
	if (typeof value === "string") try {
		raw = JSON.parse(value);
	} catch {
		raw = {};
	}
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
	const out = {};
	for (const [key, item] of Object.entries(raw)) if (item == null || typeof item === "string" || typeof item === "number" || typeof item === "boolean") out[key] = item ?? null;
	else out[key] = JSON.stringify(item);
	return out;
}
function obj(value) {
	return value && typeof value === "object" ? value : {};
}
function str(value, field) {
	if (typeof value !== "string" || !value.trim()) throw new Error(`${field} is required.`);
	return value.trim();
}
function opt(value) {
	return typeof value === "string" ? value.trim() : "";
}
function when(value, label) {
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) throw new Error(`${label} is not a valid time.`);
	return d;
}
function stamp(value) {
	if (value == null) return null;
	if (value instanceof Date) return value.toISOString();
	return String(value);
}
function num(value) {
	const n = typeof value === "number" ? value : Number(value);
	if (!Number.isFinite(n)) return 0;
	return n;
}
function json(value) {
	if (typeof value === "string") return JSON.parse(value);
	return value;
}
function mapDb(error) {
	const msg = error instanceof Error ? error.message : String(error);
	if (msg.includes("vehicle_overlap")) throw new Error("That vehicle is already committed for those times.");
	if (msg.includes("vehicle_maintenance")) throw new Error("That vehicle is in service during those times.");
	if (msg.includes("none_available")) throw new Error("No car of that model is free for those dates and times.");
	if (msg.includes("coupon_used")) throw new Error("This coupon has already been used.");
	if (msg.includes("coupon_exhausted")) throw new Error("This coupon can no longer be applied.");
	if (msg.includes("payment_reference_required")) throw new Error("Enter the payment reference from the transfer.");
	if (msg.includes("idempotency_conflict")) throw new Error("This booking key belongs to another customer.");
	if (msg.includes("bad_window")) throw new Error("Return must be after pickup.");
	throw error instanceof Error ? error : new Error(msg);
}
function publicCode() {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
	const bytes = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(4));
	let tail = "";
	for (const b of bytes) tail += alphabet[b % 32];
	const now = /* @__PURE__ */ new Date();
	return `JPR-${String(now.getUTCFullYear()).slice(2)}${String(now.getUTCMonth() + 1).padStart(2, "0")}-${tail}`;
}
function suggestedWindow(now = /* @__PURE__ */ new Date()) {
	const x = new Date(now.getTime() + IST);
	const start = Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate() + 1, 10, 0) - IST;
	const end = Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate() + 2, 10, 0) - IST;
	return {
		pickup: new Date(start).toISOString(),
		returnAt: new Date(end).toISOString()
	};
}
function plans(input) {
	return {
		kmPlan: input.kmPlan === "unlimited" ? "unlimited" : "fixed",
		fuelPlan: input.fuelPlan === "inclusive" ? "inclusive" : "exclusive",
		fulfillment: input.fulfillment === "doorstep" ? "doorstep" : "self"
	};
}
async function bump(sql, bucket, limit) {
	if (num((await sql`
    insert into rate_limits (bucket, hits, window_start) values (${bucket}, 1, now())
    on conflict (bucket) do update set
      hits = case when rate_limits.window_start < now() - interval '1 minute' then 1 else rate_limits.hits + 1 end,
      window_start = case when rate_limits.window_start < now() - interval '1 minute' then now() else rate_limits.window_start end
    returning hits
  `)[0]?.hits) > limit) throw new Error("Too many requests. Wait a minute and try again.");
}
async function sweep(sql) {
	const rows = await sql`
    with due as (
      select id, status from bookings
      where status in ('reserved', 'awaiting_approval', 'payment_due')
        and expires_at is not null and expires_at < now()
    )
    update bookings b set status = 'expired', updated_at = now()
    from due where b.id = due.id
    returning b.id, due.status as from_status
  `;
	for (const row of rows) await sql`insert into booking_events (id, booking_id, actor_id, from_status, to_status, note)
      values (${crypto.randomUUID()}, ${row.id}, 'system', ${row.from_status}, 'expired', 'The hold ended before payment or approval.')`;
}
async function audit(sql, actor, action, entity, entityId, detail) {
	await sql`insert into audit_log (actor_id, action, entity, entity_id, detail)
    values (${actor}, ${action}, ${entity}, ${entityId}, ${JSON.stringify(detail)}::jsonb)`;
}
async function event(sql, bookingId, actor, from, to, note) {
	await sql`insert into booking_events (id, booking_id, actor_id, from_status, to_status, note)
    values (${crypto.randomUUID()}, ${bookingId}, ${actor}, ${from}, ${to}, ${note})`;
}
async function loadPolicy(sql) {
	const rows = await sql`select value from business_config where key = 'policies'`;
	return asPolicy(rows[0]?.value);
}
async function ensureProfile(sql, userId) {
	const users = await sql`
    select "name" as name, "email" as email from "user" where "id" = ${userId}
  `;
	await sql`
    insert into profiles (user_id, email, display_name)
    values (${userId}, ${users[0]?.email ?? ""}, ${users[0]?.name ?? "Admin"})
    on conflict (user_id) do update set email = excluded.email
  `;
	return (await sql`select user_id, email, display_name, phone, locale, role, licence_number from profiles where user_id = ${userId}`)[0];
}
async function requireAdmin(sql, userId) {
	const profile = await ensureProfile(sql, userId);
	if (profile.role !== "admin") throw new Error("You do not have administrator access.");
	return profile;
}
async function owned(sql, userId) {
	return requireAdmin(sql, userId);
}
function blockWindow(pickup, returnAt, pickupTransitHours, returnTransitHours) {
	return {
		blockStart: /* @__PURE__ */ new Date(pickup.getTime() - Math.max(0, pickupTransitHours) * 36e5),
		blockEnd: new Date(returnAt.getTime() + Math.max(0, returnTransitHours) * 36e5)
	};
}
async function verifyBookingToken(sql, bookingId, token) {
	if (!token || token.length < 20) return false;
	const stored = (await sql`
    select access_token_hash from bookings where id = ${bookingId}
  `)[0]?.access_token_hash;
	if (!stored) return false;
	const { hashToken, safeEqualHex } = await import("./otp.server-Dxshv5bu.mjs");
	return safeEqualHex(hashToken(token), stored);
}
async function countFree(sql, model, blockStart, blockEnd) {
	return num((await sql`
    select count(*)::int as n from vehicles v
    join locations l on l.id = v.location_id
    where v.model_slug = ${model} and v.status = 'active'
      and (l.is_hub = true or v.location_id = 'cbe-rspuram')
      and not exists (
        select 1 from bookings b where b.vehicle_id = v.id
          and b.status in ('reserved','awaiting_approval','verification','payment_due','confirmed','preparing','handover','active','returned','inspection')
          and coalesce(b.block_start_at, b.pickup_at) < ${blockEnd.toISOString()}::timestamptz
          and coalesce(b.block_end_at, b.return_at) > ${blockStart.toISOString()}::timestamptz
      )
      and not exists (
        select 1 from maintenance m where m.vehicle_id = v.id
          and m.status in ('open','in_progress')
          and m.starts_at < ${blockEnd.toISOString()}::timestamptz
          and m.ends_at > ${blockStart.toISOString()}::timestamptz
      )
  `)[0]?.n);
}
async function loadLocations(sql) {
	return sql`select id, city, name, address, lat, lng, delivery_fee_paise, operating_open, operating_close,
            is_hub, distance_km, transit_hours
     from locations where active = true order by is_hub desc, distance_km asc, city, name`;
}
async function priceFor(sql, input) {
	const model = (await sql`
    select m.slug, m.name, m.deposit_paise, m.active, m.hero_image,
           p.hourly_paise, p.daily_paise, p.weekly_paise, p.monthly_paise,
           p.included_km_per_day, p.extra_km_paise, p.unlimited_per_day_paise,
           p.fuel_inclusive_per_day_paise, p.weekend_surcharge_pct, p.min_hours
    from models m join model_prices p on p.model_slug = m.slug
    where m.slug = ${input.model}
  `)[0];
	if (!model || !model.active) throw new Error("That car is not on the fleet.");
	const retLocId = input.returnLocation || input.location;
	const locRows = await sql`select id, delivery_fee_paise, operating_open, operating_close, active, name, city,
            is_hub, distance_km, transit_hours
     from locations where id in (${input.location}, ${retLocId})`;
	const pickupLoc = locRows.find((l) => l.id === input.location);
	const returnLoc = locRows.find((l) => l.id === retLocId) ?? pickupLoc;
	if (!pickupLoc || !pickupLoc.active) throw new Error("Choose a valid pickup location.");
	if (!returnLoc || !returnLoc.active) throw new Error("Choose a valid return location.");
	const policy = await loadPolicy(sql);
	const seasons = await sql`
    select name, starts_on::text as starts_on, ends_on::text as ends_on, surcharge_pct
    from seasons where active = true
  `;
	let coupon = null;
	const code = input.coupon.trim().toUpperCase();
	if (code) {
		const rows = await sql`
      select code, kind, amount, min_days, per_user from coupons
      where code = ${code} and active = true
        and (starts_at is null or starts_at <= now())
        and (ends_at is null or ends_at >= now())
    `;
		if (!rows[0]) throw new Error("That coupon is not active.");
		coupon = rows[0];
	}
	const price = model;
	const isOutstation = !pickupLoc.is_hub || !returnLoc.is_hub;
	const effectiveFulfillment = isOutstation ? "doorstep" : "self";
	const quote = computeQuote({
		pickup: input.pickup,
		returnAt: input.returnAt,
		price,
		depositPaise: model.deposit_paise || policy.default_deposit_paise,
		deliveryFeePaise: pickupLoc.delivery_fee_paise,
		isHub: pickupLoc.is_hub,
		distanceKm: pickupLoc.distance_km,
		transitHours: pickupLoc.transit_hours,
		returnIsHub: returnLoc.is_hub,
		returnDistanceKm: returnLoc.distance_km,
		returnTransitHours: returnLoc.transit_hours,
		returnDeliveryFeePaise: returnLoc.delivery_fee_paise,
		fulfillment: effectiveFulfillment,
		kmPlan: input.kmPlan,
		fuelPlan: input.fuelPlan,
		policy,
		seasons,
		coupon,
		open: pickupLoc.operating_open,
		close: pickupLoc.operating_close
	});
	const { blockStart, blockEnd } = blockWindow(input.pickup, input.returnAt, pickupLoc.transit_hours, returnLoc.transit_hours);
	return {
		quote,
		available: await countFree(sql, model.slug, blockStart, blockEnd),
		model,
		location: pickupLoc,
		returnLocation: returnLoc,
		isOutstation,
		policy,
		blockStart,
		blockEnd,
		fulfillment: effectiveFulfillment
	};
}
function searchBody(value) {
	const o = obj(value);
	const category = CATS.has(opt(o.category)) ? opt(o.category) : "";
	const transmission = TRANS.has(opt(o.transmission)) ? opt(o.transmission) : "";
	const fuel = FUELS.has(opt(o.fuel)) ? opt(o.fuel) : "";
	const seats = opt(o.seats) === "7" ? "7" : opt(o.seats) === "5" ? "5" : "";
	return {
		location: opt(o.location),
		returnLocation: opt(o.returnLocation),
		pickup: opt(o.pickup),
		returnAt: opt(o.returnAt),
		category,
		transmission,
		fuel,
		seats,
		...plans(o),
		coupon: opt(o.coupon).toUpperCase(),
		slug: opt(o.slug)
	};
}
async function modelCards(sql, filter, pickup, ret) {
	let pickupTransit = 0;
	let returnTransit = 0;
	if (filter.location || filter.returnLocation) {
		const locs = await sql`
      select id, transit_hours from locations where id = any(${[filter.location, filter.returnLocation || filter.location].filter(Boolean)}) and active = true
    `;
		pickupTransit = locs.find((l) => l.id === filter.location)?.transit_hours ?? 0;
		returnTransit = locs.find((l) => l.id === (filter.returnLocation || filter.location))?.transit_hours ?? pickupTransit;
	}
	const { blockStart, blockEnd } = blockWindow(pickup, ret, pickupTransit, returnTransit);
	const rows = await sql`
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
	for (const row of rows) cards.push({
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
		available: await countFree(sql, row.slug, blockStart, blockEnd)
	});
	return cards;
}
function brandOf(policy) {
	return {
		legalName: policy.legal_name,
		operator: policy.operator,
		phone: policy.support_phone,
		email: policy.support_email,
		hubAddress: policy.hub_address,
		deliveryRatePerKmPaise: policy.delivery_rate_per_km_paise,
		defaultDepositPaise: policy.default_deposit_paise
	};
}
var getHome_createServerFn_handler = createServerRpc({
	id: "058d6772306c008096d09d8412efe24329a9524f881d8b5904e2e90e4aa03315",
	name: "getHome",
	filename: "src/lib/jpr/api.ts"
}, (opts) => getHome.__executeServer(opts));
var getHome = createServerFn({ method: "GET" }).handler(getHome_createServerFn_handler, async () => {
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
		policy
	};
});
var searchFleet_createServerFn_handler = createServerRpc({
	id: "a5c425be030033747e7de6a5b3f85ddc6bacde750e6558b1339c5b7c0ac40f31",
	name: "searchFleet",
	filename: "src/lib/jpr/api.ts"
}, (opts) => searchFleet.__executeServer(opts));
var searchFleet = createServerFn({ method: "POST" }).validator(searchBody).handler(searchFleet_createServerFn_handler, async ({ data }) => {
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
		window: {
			pickup: pickup.toISOString(),
			returnAt: ret.toISOString()
		},
		brand: brandOf(policy),
		policy
	};
});
var getCar_createServerFn_handler = createServerRpc({
	id: "2fb9da4d6af6d61b0b3b95e8ee661e5b2d86520ebe07bd8c586efff1f32c5d34",
	name: "getCar",
	filename: "src/lib/jpr/api.ts"
}, (opts) => getCar.__executeServer(opts));
var getCar = createServerFn({ method: "POST" }).validator(searchBody).handler(getCar_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	await sweep(sql);
	const slug = data.slug;
	if (!slug) throw new Error("Choose a car.");
	const model = (await sql`
      select m.*, p.hourly_paise, p.daily_paise, p.weekly_paise, p.monthly_paise, p.included_km_per_day,
             p.extra_km_paise, p.unlimited_per_day_paise, p.fuel_inclusive_per_day_paise,
             p.weekend_surcharge_pct, p.min_hours
      from models m join model_prices p on p.model_slug = m.slug where m.slug = ${slug}
    `)[0];
	if (!model || !model.active) throw new Error("That car is not on the fleet.");
	const policy = await loadPolicy(sql);
	const images = await sql`
      select id, url from model_images where model_slug = ${slug} order by sort, id
    `;
	const locations = num((await sql`
      select count(*)::int as n from vehicles where model_slug = ${slug} and status <> 'inactive'
    `)[0]?.n) > 0 ? await loadLocations(sql) : await loadLocations(sql);
	const fallback = suggestedWindow();
	const location = data.location || locations[0]?.id || "";
	const returnLocation = data.returnLocation || location;
	let quote = null;
	let available = 0;
	let isOutstation = false;
	let quoteError = null;
	try {
		const priced = await priceFor(sql, {
			model: slug,
			location,
			returnLocation,
			pickup: when(data.pickup || fallback.pickup, "Pickup"),
			returnAt: when(data.returnAt || fallback.returnAt, "Return"),
			kmPlan: data.kmPlan,
			fuelPlan: data.fuelPlan,
			fulfillment: data.fulfillment,
			coupon: data.coupon
		});
		quote = priced.quote;
		available = priced.available;
		isOutstation = priced.isOutstation;
	} catch (error) {
		quoteError = error instanceof Error ? error.message : "The fare could not be calculated.";
	}
	const { getSmsPublicConfig } = await import("./otp.server-Dxshv5bu.mjs");
	const { getRazorpayPublicConfig } = await import("./gateway.server-DHvqdPhW.mjs").then((n) => n.t);
	const [smsCfg, rzpCfg] = await Promise.all([getSmsPublicConfig(sql), getRazorpayPublicConfig(sql)]);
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
				minHours: model.min_hours
			}
		},
		images: images.length ? images : [{
			id: "hero",
			url: model.hero_image
		}],
		locations,
		quote,
		available,
		isOutstation,
		quoteError,
		policy,
		integrations: {
			smsOtpConfigured: smsCfg.configured,
			razorpayConfigured: rzpCfg.configured
		},
		window: {
			pickup: data.pickup || fallback.pickup,
			returnAt: data.returnAt || fallback.returnAt,
			location,
			returnLocation
		}
	};
});
var getPolicies_createServerFn_handler = createServerRpc({
	id: "9676a9bb948920011d6e0533e780063ed8eced306d13f28759c6c5d09fd8ecbc",
	name: "getPolicies",
	filename: "src/lib/jpr/api.ts"
}, (opts) => getPolicies.__executeServer(opts));
var getPolicies = createServerFn({ method: "GET" }).handler(getPolicies_createServerFn_handler, async () => {
	const sql = await getSql();
	return {
		policy: await loadPolicy(sql),
		seasons: await sql`
    select name, starts_on::text as starts_on, ends_on::text as ends_on, surcharge_pct
    from seasons where active = true order by starts_on
  `
	};
});
var sendBookingOtp_createServerFn_handler = createServerRpc({
	id: "e7f8739d24de16281de045ac958226ab192d92ee3af3bb4fe77a29384a7571d9",
	name: "sendBookingOtp",
	filename: "src/lib/jpr/api.ts"
}, (opts) => sendBookingOtp.__executeServer(opts));
var sendBookingOtp = createServerFn({ method: "POST" }).validator((value) => ({ phone: str(obj(value).phone, "Mobile number").slice(0, 20) })).handler(sendBookingOtp_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	await bump(sql, `otp:${data.phone.replace(/\D/g, "").slice(-10)}`, 5);
	const { issueSmsOtp } = await import("./otp.server-Dxshv5bu.mjs");
	return issueSmsOtp(sql, data.phone, "booking");
});
var verifyBookingOtp_createServerFn_handler = createServerRpc({
	id: "f019f198f7522d5daa74ca34f8f7187591bd04928d8ad7e244cd98f0988e9220",
	name: "verifyBookingOtp",
	filename: "src/lib/jpr/api.ts"
}, (opts) => verifyBookingOtp.__executeServer(opts));
var verifyBookingOtp = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		challengeId: str(o.challengeId, "OTP session"),
		phone: str(o.phone, "Mobile number").slice(0, 20),
		code: str(o.code, "OTP code").slice(0, 10)
	};
}).handler(verifyBookingOtp_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	await bump(sql, `otp-v:${data.phone.replace(/\D/g, "").slice(-10)}`, 10);
	const { verifySmsOtp } = await import("./otp.server-Dxshv5bu.mjs");
	return verifySmsOtp(sql, {
		...data,
		purpose: "booking"
	});
});
var sendLookupOtp_createServerFn_handler = createServerRpc({
	id: "fc4054729aa7375a4fea1a3e85ecc9348d18cb664871732fe4c69738bcc68a04",
	name: "sendLookupOtp",
	filename: "src/lib/jpr/api.ts"
}, (opts) => sendLookupOtp.__executeServer(opts));
var sendLookupOtp = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		bookingCode: str(o.bookingCode, "Booking ID").toUpperCase().slice(0, 24),
		phone: str(o.phone, "Mobile number").slice(0, 20)
	};
}).handler(sendLookupOtp_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	const { issueSmsOtp, normalizeIndianPhone } = await import("./otp.server-Dxshv5bu.mjs");
	const phone = normalizeIndianPhone(data.phone);
	await bump(sql, `otp-lookup:${phone.slice(-10)}`, 5);
	if (!(await sql`
      select id from bookings where public_code = ${data.bookingCode} and guest_phone = ${phone}
    `).length) throw new Error("No booking matches that Booking ID and mobile number.");
	return issueSmsOtp(sql, phone, "lookup");
});
var verifyLookupOtp_createServerFn_handler = createServerRpc({
	id: "09c7ed7e7d0ce7ba9d6f4a6037c8a869b7cfb3dced85a9549a95094ffdd8b7a2",
	name: "verifyLookupOtp",
	filename: "src/lib/jpr/api.ts"
}, (opts) => verifyLookupOtp.__executeServer(opts));
var verifyLookupOtp = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		bookingCode: str(o.bookingCode, "Booking ID").toUpperCase().slice(0, 24),
		challengeId: str(o.challengeId, "OTP session"),
		phone: str(o.phone, "Mobile number").slice(0, 20),
		code: str(o.code, "OTP code").slice(0, 10)
	};
}).handler(verifyLookupOtp_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	const { verifySmsOtp, consumeOtpVerification, hashToken } = await import("./otp.server-Dxshv5bu.mjs");
	const verified = await verifySmsOtp(sql, {
		challengeId: data.challengeId,
		phone: data.phone,
		code: data.code,
		purpose: "lookup"
	});
	await consumeOtpVerification(sql, verified.verificationToken, verified.phone, "lookup");
	const rows = await sql`
      select id from bookings where public_code = ${data.bookingCode} and guest_phone = ${verified.phone}
    `;
	if (!rows[0]) throw new Error("Booking not found.");
	const rawAccess = Buffer.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(32))).toString("base64url");
	await sql`update bookings set access_token_hash = ${hashToken(rawAccess)} where id = ${rows[0].id}`;
	return {
		id: rows[0].id,
		token: rawAccess
	};
});
async function loadBooking(sql, id) {
	const row = (await sql`
    select b.id, b.public_code, b.customer_user_id, b.guest_name, b.guest_phone,
           coalesce(b.guest_email, '') as guest_email,
           coalesce(b.guest_licence, '') as guest_licence,
           b.source, b.model_slug, b.vehicle_id, b.location_id, b.return_location_id,
           b.pickup_at, b.return_at,
           coalesce(b.block_start_at, b.pickup_at) as block_start_at,
           coalesce(b.block_end_at, b.return_at) as block_end_at,
           b.transit_hours, b.delivery_address,
           b.km_plan, b.fuel_plan, b.fulfillment, b.coupon_code, b.quote, b.status, b.expires_at,
           b.phone_verified_at, b.terms_accepted_at, coalesce(b.terms_version, '') as terms_version,
           b.approved_by, b.approved_at, coalesce(b.approval_note, '') as approval_note,
           m.name as model_name, m.hero_image, v.registration,
           l.name as location_name, l.city,
           rl.name as return_location_name, rl.city as return_city,
           l.address, l.lat, l.lng, l.is_hub, l.distance_km
    from bookings b
    join models m on m.slug = b.model_slug
    left join vehicles v on v.id = b.vehicle_id
    join locations l on l.id = b.location_id
    left join locations rl on rl.id = coalesce(b.return_location_id, b.location_id)
    where b.id = ${id}
  `)[0];
	if (!row) throw new Error("Booking not found.");
	return row;
}
function toSheet(row) {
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
		updatedAt: stamp(row.updated_at)
	};
}
async function presentBooking(sql, row) {
	const policy = await loadPolicy(sql);
	const events = await sql`
    select from_status, to_status, note, created_at from booking_events where booking_id = ${row.id} order by created_at
  `;
	const documents = await sql`
    select id, kind, filename, status, reviewer_note from documents where booking_id = ${row.id} order by created_at
  `;
	const payments = await sql`
    select id, amount_paise, kind, status, reference, gateway, gateway_payment_id, captured_at from payments where booking_id = ${row.id} order by created_at
  `;
	const adjustments = await sql`
    select id, kind, amount_paise, status, detail from adjustments where booking_id = ${row.id} order by created_at
  `;
	const refunds = await sql`
    select id, amount_paise, status, reason from refunds where booking_id = ${row.id} order by created_at
  `;
	const trips = await sql`select start_odometer, start_fuel, end_odometer, end_fuel, customer_confirmed_at, handover_note, return_note from trips where booking_id = ${row.id}`;
	const sheets = await sql`
    select phase, hub_odometer, customer_odometer, fuel_level, fastag_balance_paise,
           checklist, car_marks, charges, remarks, office_signed_by, office_signed_at,
           customer_signed_by, customer_signature_data, customer_signed_at, updated_at
    from handover_sheets where booking_id = ${row.id}
  `;
	const photos = await sql`select id, phase from inspection_photos where booking_id = ${row.id} order by created_at`;
	const { getRazorpayPublicConfig } = await import("./gateway.server-DHvqdPhW.mjs").then((n) => n.t);
	const razorpay = await getRazorpayPublicConfig(sql);
	const deliverySheetRow = sheets.find((s) => s.phase === "delivery");
	const returnSheetRow = sheets.find((s) => s.phase === "return");
	const totalPaidPaise = payments.filter((p) => p.status === "captured").reduce((s, p) => s + p.amount_paise, 0);
	const refundTotalPaise = refunds.filter((r) => r.status !== "rejected").reduce((s, r) => s + r.amount_paise, 0);
	const balanceDuePaise = payments.filter((p) => ["initiated", "reference_submitted"].includes(p.status) && [
		"settlement",
		"adjustment",
		"challan"
	].includes(p.kind)).reduce((s, p) => s + p.amount_paise, 0);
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
		returnLocationId: row.return_location_id ?? row.location_id,
		locationName: row.location_name,
		city: row.city,
		returnLocationName: row.return_location_name ?? row.location_name,
		returnCity: row.return_city ?? row.city,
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
		phoneVerifiedAt: stamp(row.phone_verified_at),
		termsAcceptedAt: stamp(row.terms_accepted_at),
		termsVersion: row.terms_version,
		approvedBy: row.approved_by,
		approvedAt: stamp(row.approved_at),
		approvalNote: row.approval_note,
		kmPlan: row.km_plan,
		fuelPlan: row.fuel_plan,
		fulfillment: row.fulfillment,
		coupon: row.coupon_code,
		quote: json(row.quote),
		policy,
		customerName: row.guest_name || "Customer",
		customerPhone: row.guest_phone || "",
		customerEmail: row.guest_email || "",
		customerLicence: row.guest_licence || "",
		totalPaidPaise,
		refundTotalPaise,
		balanceDuePaise,
		razorpayConfigured: razorpay.configured,
		deliverySheet: deliverySheetRow ? toSheet(deliverySheetRow) : null,
		returnSheet: returnSheetRow ? toSheet(returnSheetRow) : null,
		events: events.map((e) => ({
			from: e.from_status,
			to: e.to_status,
			note: e.note,
			at: stamp(e.created_at)
		})),
		documents,
		payments: payments.map((p) => ({
			...p,
			captured_at: stamp(p.captured_at)
		})),
		adjustments: adjustments.map((a) => ({
			id: a.id,
			kind: a.kind,
			amount_paise: a.amount_paise,
			status: a.status,
			detail: detailOf(a.detail)
		})),
		refunds,
		trip: trips[0] ? {
			startOdometer: trips[0].start_odometer,
			startFuel: trips[0].start_fuel,
			endOdometer: trips[0].end_odometer,
			endFuel: trips[0].end_fuel,
			customerConfirmedAt: stamp(trips[0].customer_confirmed_at),
			handoverNote: trips[0].handover_note,
			returnNote: trips[0].return_note
		} : null,
		photos
	};
}
async function reserve(sql, input) {
	const priced = await priceFor(sql, {
		...input,
		returnLocation: input.returnLocation
	});
	if (priced.available < 1) throw new Error("No car of that model is free for that trip and road-time window.");
	const address = priced.isOutstation ? input.deliveryAddress : input.deliveryAddress || priced.policy.hub_address;
	if (priced.isOutstation && address.trim().length < 5) throw new Error(`Enter the delivery address in ${priced.location.city || priced.returnLocation.city}.`);
	let status;
	let expires = "";
	let eventNote = "";
	if (input.confirmedReference) {
		status = "confirmed";
		eventNote = "Booked at the desk and marked paid.";
	} else if (priced.isOutstation) {
		status = "awaiting_approval";
		expires = new Date(Date.now() + priced.policy.payment_hold_hours * 36e5).toISOString();
		eventNote = "Outstation delivery requested. Waiting for desk approval of transportation charges and lead time before payment.";
	} else {
		status = "payment_due";
		expires = new Date(Date.now() + priced.policy.reservation_hold_minutes * 6e4).toISOString();
		eventNote = "Booking held. Ready for online payment.";
	}
	const payload = {
		id: crypto.randomUUID(),
		public_code: publicCode(),
		idempotency_key: input.idempotencyKey,
		customer_user_id: "",
		guest_name: input.guestName,
		guest_phone: input.guestPhone,
		guest_email: input.guestEmail,
		guest_licence: input.guestLicence,
		source: input.source,
		model_slug: input.model,
		location_id: input.location,
		return_location_id: priced.returnLocation.id,
		pickup_at: input.pickup.toISOString(),
		return_at: input.returnAt.toISOString(),
		block_start_at: priced.blockStart.toISOString(),
		block_end_at: priced.blockEnd.toISOString(),
		transit_hours: Math.max(priced.location.transit_hours, priced.returnLocation.transit_hours),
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
		event_note: eventNote,
		payment_id: crypto.randomUUID(),
		payment_amount: priced.quote.payableNowPaise,
		payment_reference: input.confirmedReference,
		access_token_hash: input.accessTokenHash ?? "",
		phone_verified_at: input.phoneVerifiedAt ?? "",
		terms_accepted_at: input.termsAcceptedAt ?? "",
		terms_version: input.termsVersion ?? ""
	};
	try {
		const result = json((await sql`select jpr_create_booking(${JSON.stringify(payload)}::jsonb) as result`)[0]?.result);
		await audit(sql, input.actor, "booking.create", "booking", result.id, {
			status,
			code: result.public_code,
			isOutstation: priced.isOutstation
		});
		if (!result.replay && status === "awaiting_approval") try {
			const { sendOutstationRequestedNotification } = await import("./notifications.server-Ome8FtC8.mjs");
			await sendOutstationRequestedNotification(sql, result.id);
		} catch {}
		return {
			...result,
			status
		};
	} catch (error) {
		mapDb(error);
	}
}
var createGuestReservation_createServerFn_handler = createServerRpc({
	id: "955973fb07028c0eef0d88da9af367e1a13e857abd3813262c91d94e9e596fd1",
	name: "createGuestReservation",
	filename: "src/lib/jpr/api.ts"
}, (opts) => createGuestReservation.__executeServer(opts));
var createGuestReservation = createServerFn({ method: "POST" }).validator((value) => {
	const data = searchBody(value);
	const o = obj(value);
	if (o.acceptedTerms !== true) throw new Error("You must accept the JPR Cars rental terms and conditions to proceed.");
	const guestEmail = opt(o.guestEmail).toLowerCase().slice(0, 120);
	if (!guestEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) throw new Error("Enter a valid email address for your booking confirmation and receipt.");
	return {
		...data,
		guestName: str(o.guestName, "Full name").slice(0, 80),
		guestPhone: str(o.guestPhone, "Mobile number").slice(0, 20),
		guestEmail,
		guestLicence: opt(o.guestLicence).toUpperCase().slice(0, 32),
		otpVerificationToken: str(o.otpVerificationToken, "SMS OTP verification"),
		deliveryAddress: opt(o.deliveryAddress).slice(0, 240),
		idempotencyKey: opt(o.idempotencyKey).slice(0, 80)
	};
}).handler(createGuestReservation_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	await sweep(sql);
	const { consumeOtpVerification, hashToken } = await import("./otp.server-Dxshv5bu.mjs");
	const verifiedPhone = await consumeOtpVerification(sql, data.otpVerificationToken, data.guestPhone, "booking");
	await bump(sql, `guest-book:${verifiedPhone.slice(-10)}`, 6);
	const policy = await loadPolicy(sql);
	const rawAccess = Buffer.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(32))).toString("base64url");
	const accessTokenHash = hashToken(rawAccess);
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	return {
		...await reserve(sql, {
			actor: `guest:${verifiedPhone}`,
			guestName: data.guestName,
			guestPhone: verifiedPhone,
			guestEmail: data.guestEmail,
			guestLicence: data.guestLicence,
			source: "web",
			model: str(data.slug, "Car"),
			location: str(data.location, "Pickup location"),
			returnLocation: data.returnLocation || data.location,
			pickup: when(data.pickup, "Pickup"),
			returnAt: when(data.returnAt, "Return"),
			kmPlan: data.kmPlan,
			fuelPlan: data.fuelPlan,
			fulfillment: data.fulfillment,
			deliveryAddress: data.deliveryAddress,
			coupon: data.coupon,
			idempotencyKey: data.idempotencyKey,
			confirmedReference: "",
			phoneVerifiedAt: nowIso,
			termsAcceptedAt: nowIso,
			termsVersion: policy.terms_version,
			accessTokenHash
		}),
		token: rawAccess
	};
});
var getGuestBooking_createServerFn_handler = createServerRpc({
	id: "dbcaf964da2c37b83ff47c6b6df91d64ca564db19252a15d847d0026e2ca716a",
	name: "getGuestBooking",
	filename: "src/lib/jpr/api.ts"
}, (opts) => getGuestBooking.__executeServer(opts));
var getGuestBooking = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(getGuestBooking_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	await sweep(sql);
	if (!await verifyBookingToken(sql, data.id, data.token)) throw new Error("Booking access link is invalid or expired. Verify your mobile number using Booking Lookup.");
	return presentBooking(sql, await loadBooking(sql, data.id));
});
var createPaymentOrder_createServerFn_handler = createServerRpc({
	id: "33cdf3457a3de005689e1ddae7f41906136362309c057eee35011bbd16a17790",
	name: "createPaymentOrder",
	filename: "src/lib/jpr/api.ts"
}, (opts) => createPaymentOrder.__executeServer(opts));
var createPaymentOrder = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(createPaymentOrder_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	await sweep(sql);
	if (!await verifyBookingToken(sql, data.id, data.token)) throw new Error("Booking access token is invalid.");
	const row = await loadBooking(sql, data.id);
	if (row.status !== "payment_due") throw new Error(row.status === "awaiting_approval" ? "Outstation delivery charges and lead time must be approved before payment." : "This booking is not open for payment.");
	const quote = json(row.quote);
	let payRows = await sql`
      select id, amount_paise from payments
       where booking_id = ${row.id} and kind = 'rent' and status in ('initiated', 'reference_submitted')
    `;
	if (!payRows.length) {
		const pid = crypto.randomUUID();
		await sql`insert into payments (id, booking_id, amount_paise, kind, status)
        values (${pid}, ${row.id}, ${quote.payableNowPaise}, 'rent', 'initiated')`;
		payRows = [{
			id: pid,
			amount_paise: quote.payableNowPaise
		}];
	}
	const { createRazorpayOrder } = await import("./gateway.server-DHvqdPhW.mjs").then((n) => n.t);
	return createRazorpayOrder(sql, {
		bookingId: row.id,
		publicCode: row.public_code,
		amountPaise: payRows[0].amount_paise,
		paymentRowId: payRows[0].id
	});
});
var verifyRazorpayPayment_createServerFn_handler = createServerRpc({
	id: "a62f82e36306c3cd916f288ac9042739f9c651c0e29d5712b4992482daff5c50",
	name: "verifyRazorpayPayment",
	filename: "src/lib/jpr/api.ts"
}, (opts) => verifyRazorpayPayment.__executeServer(opts));
var verifyRazorpayPayment = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token"),
		razorpayOrderId: str(o.razorpayOrderId, "Order ID"),
		razorpayPaymentId: str(o.razorpayPaymentId, "Payment ID"),
		razorpaySignature: str(o.razorpaySignature, "Signature"),
		bookingUrl: opt(o.bookingUrl).slice(0, 300)
	};
}).handler(verifyRazorpayPayment_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!await verifyBookingToken(sql, data.id, data.token)) throw new Error("Booking access token is invalid.");
	const { verifyRazorpaySignatureAndCapture } = await import("./gateway.server-DHvqdPhW.mjs").then((n) => n.t);
	const result = await verifyRazorpaySignatureAndCapture(sql, {
		bookingId: data.id,
		razorpayOrderId: data.razorpayOrderId,
		razorpayPaymentId: data.razorpayPaymentId,
		razorpaySignature: data.razorpaySignature
	});
	if (!result.duplicate) try {
		const { sendBookingConfirmedNotifications } = await import("./notifications.server-Ome8FtC8.mjs");
		await sendBookingConfirmedNotifications(sql, {
			bookingId: data.id,
			paymentReference: data.razorpayPaymentId,
			bookingUrl: data.bookingUrl || void 0
		});
	} catch {}
	return result;
});
var uploadDocument_createServerFn_handler = createServerRpc({
	id: "47b904a92afd51edc33991c81e501952053203a28e3efcbf74c8a934c6d60681",
	name: "uploadDocument",
	filename: "src/lib/jpr/api.ts"
}, (opts) => uploadDocument.__executeServer(opts));
var uploadDocument = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	const kind = o.kind === "identity" ? "identity" : o.kind === "licence" ? "licence" : "";
	if (!kind) throw new Error("Choose licence or identity.");
	const mime = str(o.mime, "File type");
	if (![
		"image/jpeg",
		"image/png",
		"image/webp",
		"application/pdf"
	].includes(mime)) throw new Error("Use a JPG, PNG, WEBP or PDF.");
	const base64 = str(o.base64, "File").replace(/^data:[^;]+;base64,/, "");
	if (base64.length > 18e5) throw new Error("Keep the file under 1.2 MB.");
	return {
		bookingId: str(o.bookingId, "Booking"),
		token: str(o.token, "Booking access token"),
		kind,
		mime,
		filename: str(o.filename, "Filename").slice(0, 120),
		base64
	};
}).handler(uploadDocument_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!await verifyBookingToken(sql, data.bookingId, data.token)) throw new Error("Booking access token is invalid.");
	await bump(sql, `doc:${data.bookingId}`, 10);
	const row = await loadBooking(sql, data.bookingId);
	if (![
		"awaiting_approval",
		"payment_due",
		"confirmed",
		"preparing",
		"verification",
		"verification_rejected",
		"reserved"
	].includes(row.status)) throw new Error("Documents are closed for this booking.");
	const probe = Buffer.from(data.base64, "base64");
	if (probe.length < 32 || probe.length > 12e5) throw new Error("Keep the file under 1.2 MB.");
	const ownerTag = `guest:${row.id}`;
	await sql`insert into documents (id, user_id, booking_id, kind, filename, mime, bytes)
      values (${crypto.randomUUID()}, ${ownerTag}, ${row.id}, ${data.kind}, ${data.filename}, ${data.mime}, decode(${data.base64}, 'base64'))`;
	await event(sql, row.id, ownerTag, row.status, row.status, `${data.kind} document uploaded.`);
	return { ok: true };
});
var submitPaymentReference_createServerFn_handler = createServerRpc({
	id: "d32ef4f6fbd03d8523bcfaf22d318c4ba1965cbb4c18538c0f5a003419e9d12c",
	name: "submitPaymentReference",
	filename: "src/lib/jpr/api.ts"
}, (opts) => submitPaymentReference.__executeServer(opts));
var submitPaymentReference = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	const reference = str(o.reference, "Payment reference");
	if (reference.length < 4) throw new Error("Enter the reference from your transfer.");
	return {
		bookingId: str(o.bookingId, "Booking"),
		token: str(o.token, "Booking access token"),
		reference: reference.slice(0, 80)
	};
}).handler(submitPaymentReference_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!await verifyBookingToken(sql, data.bookingId, data.token)) throw new Error("Booking access token is invalid.");
	const row = await loadBooking(sql, data.bookingId);
	if (row.status !== "payment_due") throw new Error("This booking is not waiting for a payment reference.");
	if (!(await sql`update payments set status = 'reference_submitted', reference = ${data.reference}, gateway = 'manual'
      where booking_id = ${row.id} and kind = 'rent' and status in ('initiated', 'reference_submitted') returning id`).length) throw new Error("There is no open payment on this booking.");
	await event(sql, row.id, `guest:${row.id}`, row.status, row.status, `Payment reference submitted: ${data.reference}`);
	return { ok: true };
});
var cancelGuestBooking_createServerFn_handler = createServerRpc({
	id: "f2f653ef82b59deed15898c52c7a461c5882a228239fc6089e6686ec011784e5",
	name: "cancelGuestBooking",
	filename: "src/lib/jpr/api.ts"
}, (opts) => cancelGuestBooking.__executeServer(opts));
var cancelGuestBooking = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(cancelGuestBooking_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!await verifyBookingToken(sql, data.id, data.token)) throw new Error("Booking access token is invalid.");
	const row = await loadBooking(sql, data.id);
	return cancelBooking(sql, row, `guest:${row.id}`);
});
async function cancelBooking(sql, row, actor) {
	if (![
		"reserved",
		"awaiting_approval",
		"verification",
		"verification_rejected",
		"payment_due",
		"payment_failed",
		"confirmed",
		"preparing",
		"handover"
	].includes(row.status)) throw new Error("This rental has started. Request a return instead.");
	const policy = await loadPolicy(sql);
	const quote = json(row.quote);
	const captured = await sql`select id from payments where booking_id = ${row.id} and kind = 'rent' and status = 'captured'`;
	const amounts = cancellationAmounts({
		quote,
		pickup: new Date(stamp(row.pickup_at) ?? ""),
		now: /* @__PURE__ */ new Date(),
		status: row.status,
		policy,
		paymentCaptured: captured.length > 0
	});
	await sql`update bookings set status = 'cancelled', updated_at = now() where id = ${row.id} and status = ${row.status}`;
	await sql`update payments set status = 'failed' where booking_id = ${row.id} and status in ('initiated', 'reference_submitted')`;
	if (amounts.refundPaise > 0 && captured[0]) await sql`insert into refunds (id, booking_id, payment_id, amount_paise, reason, status)
      values (${crypto.randomUUID()}, ${row.id}, ${captured[0].id}, ${amounts.refundPaise}, 'Cancellation', 'pending')`;
	if (amounts.feePaise > 0) await sql`insert into adjustments (id, booking_id, kind, amount_paise, detail, status)
      values (${crypto.randomUUID()}, ${row.id}, 'cancellation_fee', ${amounts.feePaise}, ${JSON.stringify({ feePaise: amounts.feePaise })}::jsonb, 'approved')`;
	await event(sql, row.id, actor, row.status, "cancelled", `Cancellation fee ${amounts.feePaise} paise. Refund queued ${amounts.refundPaise} paise.`);
	await audit(sql, actor, "booking.cancel", "booking", row.id, amounts);
	return amounts;
}
var requestExtension_createServerFn_handler = createServerRpc({
	id: "17ee51860c23a157fb48e1453433be8ad9901336b7170acba9c4ad3c5e617bb9",
	name: "requestExtension",
	filename: "src/lib/jpr/api.ts"
}, (opts) => requestExtension.__executeServer(opts));
var requestExtension = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token"),
		returnAt: str(o.returnAt, "Return")
	};
}).handler(requestExtension_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!await verifyBookingToken(sql, data.id, data.token)) throw new Error("Booking access token is invalid.");
	const row = await loadBooking(sql, data.id);
	if (row.status !== "active") throw new Error("Extensions are requested once the rental is on the road.");
	const next = when(data.returnAt, "Return");
	if (next.getTime() <= new Date(stamp(row.return_at) ?? "").getTime()) throw new Error("The new return must be later than the current return.");
	if ((await sql`select id from adjustments where booking_id = ${row.id} and kind = 'extension' and status = 'proposed'`).length) throw new Error("An extension is already waiting for the desk.");
	await sql`insert into adjustments (id, booking_id, kind, amount_paise, detail, status)
      values (${crypto.randomUUID()}, ${row.id}, 'extension', 0, ${JSON.stringify({ returnAt: next.toISOString() })}::jsonb, 'proposed')`;
	await event(sql, row.id, `guest:${row.id}`, row.status, row.status, "Extension requested.");
	return { ok: true };
});
var confirmHandover_createServerFn_handler = createServerRpc({
	id: "a81608a1f63b8227f53b43d496b82c838f55f1329605bfaa5a22e87c22af8c07",
	name: "confirmHandover",
	filename: "src/lib/jpr/api.ts"
}, (opts) => confirmHandover.__executeServer(opts));
var confirmHandover = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	const sig = opt(o.signatureData);
	if (sig && !sig.startsWith("data:image/png;base64,")) throw new Error("Invalid signature format.");
	if (sig.length > 35e4) throw new Error("Signature image is too large.");
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token"),
		signerName: opt(o.signerName).slice(0, 80),
		signatureData: sig
	};
}).handler(confirmHandover_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!await verifyBookingToken(sql, data.id, data.token)) throw new Error("Booking access token is invalid.");
	const row = await loadBooking(sql, data.id);
	if (row.status !== "handover") throw new Error("The car is not at handover.");
	const signer = data.signerName || row.guest_name || "Customer";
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
	await event(sql, row.id, `guest:${row.id}`, "handover", "active", `Customer (${signer}) signed handover sheet and took the car.`);
	return { ok: true };
});
var uploadAccidentPhoto_createServerFn_handler = createServerRpc({
	id: "d0183218119815af6369e5c16638f6913afd9c703b34649ff958a16be2879c06",
	name: "uploadAccidentPhoto",
	filename: "src/lib/jpr/api.ts"
}, (opts) => uploadAccidentPhoto.__executeServer(opts));
var uploadAccidentPhoto = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	const mime = str(o.mime, "File type");
	if (![
		"image/jpeg",
		"image/png",
		"image/webp"
	].includes(mime)) throw new Error("Use a JPG, PNG, or WEBP image.");
	const base64 = str(o.base64, "Photo").replace(/^data:[^;]+;base64,/, "");
	if (base64.length > 18e5) throw new Error("Keep each photo under 1.2 MB.");
	return {
		bookingId: str(o.bookingId, "Booking"),
		token: str(o.token, "Booking access token"),
		mime,
		base64
	};
}).handler(uploadAccidentPhoto_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!await verifyBookingToken(sql, data.bookingId, data.token)) throw new Error("Booking access token is invalid.");
	await bump(sql, `accident:${data.bookingId}`, 12);
	const row = await loadBooking(sql, data.bookingId);
	if (![
		"active",
		"returned",
		"inspection"
	].includes(row.status)) throw new Error("Accident-scene photos can only be attached while the trip is active or under inspection.");
	const probe = Buffer.from(data.base64, "base64");
	if (probe.length < 32 || probe.length > 12e5) throw new Error("Keep each photo under 1.2 MB.");
	await sql`insert into inspection_photos (id, booking_id, phase, mime, bytes)
      values (${crypto.randomUUID()}, ${row.id}, 'accident', ${data.mime}, decode(${data.base64}, 'base64'))`;
	await event(sql, row.id, `guest:${row.id}`, row.status, row.status, "Accident-scene photograph attached.");
	return { ok: true };
});
var readInspectionPhotoGuest_createServerFn_handler = createServerRpc({
	id: "f22017599f7b3d9004b0bcd9a4c6355698385d33954e97070963840fc1643c58",
	name: "readInspectionPhotoGuest",
	filename: "src/lib/jpr/api.ts"
}, (opts) => readInspectionPhotoGuest.__executeServer(opts));
var readInspectionPhotoGuest = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Photo"),
		bookingId: str(o.bookingId, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(readInspectionPhotoGuest_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!await verifyBookingToken(sql, data.bookingId, data.token)) throw new Error("Booking access token is invalid.");
	const photo = (await sql`
      select mime, encode(bytes, 'base64') as base64
      from inspection_photos
      where id = ${data.id} and booking_id = ${data.bookingId}
    `)[0];
	if (!photo) throw new Error("Photo not found.");
	return {
		mime: photo.mime,
		base64: photo.base64
	};
});
var readInspectionPhoto_createServerFn_handler = createServerRpc({
	id: "6ed6c5b559584e673aae9ec0e83d46f55ad3f2595735ce16e49b67d56fede883",
	name: "readInspectionPhoto",
	filename: "src/lib/jpr/api.ts"
}, (opts) => readInspectionPhoto.__executeServer(opts));
var readInspectionPhoto = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Photo")).handler(readInspectionPhoto_createServerFn_handler, async ({ context, data: id }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const photo = (await sql`
      select mime, encode(bytes, 'base64') as base64 from inspection_photos where id = ${id}
    `)[0];
	if (!photo) throw new Error("Photo not found.");
	return {
		mime: photo.mime,
		base64: photo.base64
	};
});
var requestReturn_createServerFn_handler = createServerRpc({
	id: "6683b0dbe5c561373da4c9040790cc036c48ac6be15222acbd7a11599bce6aca",
	name: "requestReturn",
	filename: "src/lib/jpr/api.ts"
}, (opts) => requestReturn.__executeServer(opts));
var requestReturn = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		id: str(o.id, "Booking"),
		token: str(o.token, "Booking access token")
	};
}).handler(requestReturn_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!await verifyBookingToken(sql, data.id, data.token)) throw new Error("Booking access token is invalid.");
	const row = await loadBooking(sql, data.id);
	if (row.status !== "active") throw new Error("The rental is not on the road.");
	await sql`update bookings set status = 'returned', updated_at = now() where id = ${row.id} and status = 'active'`;
	await sql`update trips set returned_at = now() where booking_id = ${row.id}`;
	await event(sql, row.id, `guest:${row.id}`, "active", "returned", "Customer requested vehicle return.");
	return { ok: true };
});
var createSupport_createServerFn_handler = createServerRpc({
	id: "db4aac9e03b20782e0d82fd0384c73db217fa8da121d2c3ca1811c753dbfbb7b",
	name: "createSupport",
	filename: "src/lib/jpr/api.ts"
}, (opts) => createSupport.__executeServer(opts));
var createSupport = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		category: o.category === "roadside" ? "roadside" : "support",
		contactName: str(o.contactName, "Name").slice(0, 80),
		contactPhone: str(o.contactPhone, "Mobile number").slice(0, 20),
		contactEmail: opt(o.contactEmail).slice(0, 120),
		bookingCode: opt(o.bookingCode).toUpperCase().slice(0, 24),
		message: str(o.message, "Message").slice(0, 1e3)
	};
}).handler(createSupport_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	await bump(sql, `support:${data.contactPhone.replace(/\D/g, "").slice(-10)}`, 6);
	let bookingId = null;
	if (data.bookingCode) bookingId = (await sql`select id from bookings where public_code = ${data.bookingCode}`)[0]?.id ?? null;
	const id = crypto.randomUUID();
	await sql`
      insert into support_requests (id, user_id, booking_id, category, message, contact_name, contact_phone, contact_email, booking_code)
      values (${id}, ${`guest:${data.contactPhone}`}, ${bookingId}, ${data.category}, ${data.message}, ${data.contactName}, ${data.contactPhone}, ${data.contactEmail}, ${data.bookingCode})
    `;
	return { id };
});
var getAdminAuthStatus_createServerFn_handler = createServerRpc({
	id: "f1e5aea9388dfb375de8f041541a570c04b363825b763c53275ca22f7f6bb739",
	name: "getAdminAuthStatus",
	filename: "src/lib/jpr/api.ts"
}, (opts) => getAdminAuthStatus.__executeServer(opts));
var getAdminAuthStatus = createServerFn({ method: "GET" }).handler(getAdminAuthStatus_createServerFn_handler, async () => {
	const sql = await getSql();
	const { getAdminEnv } = await import("./admin-onboarding.server-xPYeObp_.mjs");
	const admins = await sql`select count(*)::int as n from profiles where role = 'admin'`;
	const { email, setupCode } = getAdminEnv();
	return {
		hasAdmin: num(admins[0]?.n) > 0,
		envEmailConfigured: Boolean(email),
		setupCodeConfigured: Boolean(setupCode)
	};
});
var bootstrapAdmin_createServerFn_handler = createServerRpc({
	id: "bcdae052550711fec136d9bd280d0a8ec7e192b71e41ef6b9371a20cf6cb9ac7",
	name: "bootstrapAdmin",
	filename: "src/lib/jpr/api.ts"
}, (opts) => bootstrapAdmin.__executeServer(opts));
var bootstrapAdmin = createServerFn({ method: "POST" }).validator((value) => {
	const o = obj(value);
	return {
		name: str(o.name, "Name").slice(0, 80),
		email: str(o.email, "Email").toLowerCase().slice(0, 120),
		password: str(o.password, "Password"),
		setupCode: opt(o.setupCode)
	};
}).handler(bootstrapAdmin_createServerFn_handler, async ({ data }) => {
	if (data.password.length < 8) throw new Error("Password must be at least 8 characters.");
	const sql = await getSql();
	await bump(sql, "admin-bootstrap", 6);
	if (num((await sql`select count(*)::int as n from profiles where role = 'admin'`)[0]?.n) > 0) throw new Error("An administrator account already exists. Sign in with your admin email and password.");
	const { getAdminEnv, safeEqualSecret } = await import("./admin-onboarding.server-xPYeObp_.mjs");
	const env = getAdminEnv();
	if (env.email && data.email !== env.email) throw new Error("This email is not authorized as the initial administrator.");
	if (env.setupCode && !safeEqualSecret(data.setupCode, env.setupCode)) throw new Error("Invalid administrator setup code.");
	const { auth } = await import("./server-DqKYX9VS.mjs").then((n) => n.n);
	const userId = (await auth.api.signUpEmail({ body: {
		name: data.name,
		email: data.email,
		password: data.password
	} }))?.user?.id;
	if (!userId) throw new Error("Could not create administrator account.");
	await sql`
      insert into profiles (user_id, email, display_name, role)
      values (${userId}, ${data.email}, ${data.name}, 'admin')
      on conflict (user_id) do update set role = 'admin', email = excluded.email, display_name = excluded.display_name
    `;
	await audit(sql, userId, "admin.bootstrap", "profile", userId, {});
	return { ok: true };
});
var getOpsAccess_createServerFn_handler = createServerRpc({
	id: "19633d9b9482d705e182fa22ca768422bc8ed2511d630b011b70d547af452d72",
	name: "getOpsAccess",
	filename: "src/lib/jpr/api.ts"
}, (opts) => getOpsAccess.__executeServer(opts));
var getOpsAccess = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getOpsAccess_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const { getAdminEnv } = await import("./admin-onboarding.server-xPYeObp_.mjs");
	const profile = await ensureProfile(sql, context.userId);
	const admins = await sql`select count(*)::int as n from profiles where role = 'admin'`;
	const inviteRow = await sql`select value from business_config where key = 'ops_invite_hash'`;
	const hasInvite = typeof inviteRow[0]?.value === "string" && inviteRow[0].value.length > 0;
	const { email: adminEmail, setupCode } = getAdminEnv();
	const emailAuthorized = Boolean(adminEmail && profile.email.trim().toLowerCase() === adminEmail);
	const setupConfigured = Boolean(setupCode || hasInvite);
	return {
		role: profile.role,
		adminCount: num(admins[0]?.n),
		name: profile.display_name,
		emailAuthorized,
		setupConfigured
	};
});
var claimDesk_createServerFn_handler = createServerRpc({
	id: "8e21302cfeff09404385bf97acd44102783550c5bf5a505c65fc7db5dbcb6de3",
	name: "claimDesk",
	filename: "src/lib/jpr/api.ts"
}, (opts) => claimDesk.__executeServer(opts));
var claimDesk = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({ code: opt(obj(value).code) })).handler(claimDesk_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await bump(sql, `ops-claim:${context.userId}`, 10);
	const { getAdminEnv, safeEqualSecret, verifyInviteCode } = await import("./admin-onboarding.server-xPYeObp_.mjs");
	const profile = await ensureProfile(sql, context.userId);
	if (profile.role === "admin") return { ok: true };
	const { email: adminEmail, setupCode } = getAdminEnv();
	if (adminEmail && profile.email.trim().toLowerCase() === adminEmail) {
		await sql`update profiles set role = 'admin' where user_id = ${context.userId}`;
		await audit(sql, context.userId, "ops.claim_email", "profile", context.userId, {});
		return { ok: true };
	}
	const inviteRow = await sql`select value from business_config where key = 'ops_invite_hash'`;
	const storedHash = typeof inviteRow[0]?.value === "string" ? inviteRow[0].value : "";
	if (!setupCode && !storedHash) throw new Error("Administrator access is restricted.");
	if (!data.code) throw new Error("Enter a valid administrator setup or invite code.");
	if (setupCode && safeEqualSecret(data.code, setupCode)) {
		await sql`update profiles set role = 'admin' where user_id = ${context.userId}`;
		await audit(sql, context.userId, "ops.claim_setup_code", "profile", context.userId, {});
		return { ok: true };
	}
	if (storedHash && verifyInviteCode(data.code, storedHash)) {
		await sql`update profiles set role = 'admin' where user_id = ${context.userId}`;
		await audit(sql, context.userId, "ops.claim_invite", "profile", context.userId, {});
		return { ok: true };
	}
	throw new Error("Invalid administrator setup or invite code.");
});
var opsOverview_createServerFn_handler = createServerRpc({
	id: "bc8c82338de3cacce50c33fefa2af51b0769bbb23ccf80bcca3517f4e469c954",
	name: "opsOverview",
	filename: "src/lib/jpr/api.ts"
}, (opts) => opsOverview.__executeServer(opts));
var opsOverview = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(opsOverview_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	await sweep(sql);
	const captured = await sql`select coalesce(sum(amount_paise),0)::int as n from payments where status = 'captured'`;
	const active = await sql`select count(*)::int as n from bookings where status = 'active'`;
	const awaitingApproval = await sql`select count(*)::int as n from bookings where status = 'awaiting_approval'`;
	const upcoming = await sql`select count(*)::int as n from bookings where status in ('reserved','awaiting_approval','verification','payment_due','confirmed','preparing','handover')`;
	const fleet = await sql`select count(*)::int as n from vehicles where status = 'active'`;
	const onRent = await sql`
      select count(distinct vehicle_id)::int as n from bookings
      where status in ('reserved','awaiting_approval','verification','payment_due','confirmed','preparing','handover','active','returned','inspection')
        and pickup_at <= now() and return_at > now()
    `;
	const outstanding = await sql`select coalesce(sum(amount_paise),0)::int as n from payments where status in ('initiated','reference_submitted')`;
	const refunds = await sql`select coalesce(sum(amount_paise),0)::int as n from refunds where status in ('pending','processing')`;
	const deposits = await sql`
      select coalesce(sum((quote->>'depositPaise')::int),0)::int as n from bookings
      where status in ('confirmed','preparing','handover','active','returned','inspection','settlement','deposit_refund')
    `;
	const popular = await sql`
      select b.model_slug, coalesce(m.name, b.model_slug) as model_name, count(*)::int as n
      from bookings b
      left join models m on m.slug = b.model_slug
      where b.status not in ('cancelled','expired','payment_failed','verification_rejected')
      group by b.model_slug, m.name order by n desc
    `;
	const expiring = await sql`
      select id, registration, insurance_expires::text, puc_expires::text from vehicles
      where status <> 'inactive' and (
        insurance_expires < current_date + 30 or puc_expires < current_date + 30 or permit_expires < current_date + 30
      )
    `;
	return {
		capturedPaise: num(captured[0]?.n),
		depositsHeldPaise: num(deposits[0]?.n),
		active: num(active[0]?.n),
		awaitingApproval: num(awaitingApproval[0]?.n),
		upcoming: num(upcoming[0]?.n),
		fleet: num(fleet[0]?.n),
		onRent: num(onRent[0]?.n),
		outstandingPaise: num(outstanding[0]?.n),
		refundsPaise: num(refunds[0]?.n),
		popular,
		expiring
	};
});
var opsFleet_createServerFn_handler = createServerRpc({
	id: "1391971083551d2eacdc5f23d4e83e4b30388bbe3983140d80df043c624df786",
	name: "opsFleet",
	filename: "src/lib/jpr/api.ts"
}, (opts) => opsFleet.__executeServer(opts));
var opsFleet = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(opsFleet_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const vehicles = await sql`
      select v.id, v.registration, v.model_slug, m.name as model_name, v.location_id, l.name as location_name,
             v.color, v.year, v.status, v.odometer_km, v.insurance_expires::text, v.puc_expires::text
      from vehicles v join models m on m.slug = v.model_slug join locations l on l.id = v.location_id
      order by m.name, v.registration
    `;
	const jobs = await sql`
      select id, vehicle_id, kind, notes, starts_at, ends_at, status from maintenance order by starts_at desc limit 40
    `;
	const models = await sql`
      select m.slug, m.name, m.category, m.transmission, m.fuel, m.seats, m.hero_image, m.features, m.active, m.deposit_paise, m.blurb,
             p.hourly_paise, p.daily_paise, p.weekly_paise, p.monthly_paise, p.included_km_per_day, p.extra_km_paise,
             p.unlimited_per_day_paise, p.fuel_inclusive_per_day_paise, p.weekend_surcharge_pct, p.min_hours
      from models m join model_prices p on p.model_slug = m.slug order by m.name
    `;
	const images = await sql`
      select id, model_slug, url, sort from model_images order by model_slug, sort, id
    `;
	return {
		vehicles,
		locations: await loadLocations(sql),
		models: models.map((m) => ({
			...m,
			features: json(m.features)
		})),
		images,
		jobs: jobs.map((j) => ({
			id: j.id,
			vehicle_id: j.vehicle_id,
			kind: j.kind,
			notes: j.notes,
			status: j.status,
			startsAt: stamp(j.starts_at),
			endsAt: stamp(j.ends_at)
		}))
	};
});
var saveModel_createServerFn_handler = createServerRpc({
	id: "5995b67acdd9a1f2f663eccbc4a93026228cb9f6460201ecc24b5364b9ec595b",
	name: "saveModel",
	filename: "src/lib/jpr/api.ts"
}, (opts) => saveModel.__executeServer(opts));
var saveModel = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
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
	const intOr = (v, fallback) => {
		if (v === void 0 || v === null || v === "") return fallback;
		const n = Number(v);
		if (!Number.isInteger(n) || n < 0) throw new Error("Tariff values must be whole numbers.");
		return n;
	};
	const features = Array.isArray(o.features) ? o.features.map((f) => String(f).trim()).filter(Boolean).slice(0, 12) : opt(o.features).split(",").map((f) => f.trim()).filter(Boolean).slice(0, 12);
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
		depositPaise: intOr(o.depositPaise, 3e5),
		dailyPaise: intOr(o.dailyPaise, 25e4),
		hourlyPaise: intOr(o.hourlyPaise, 18e3),
		weeklyPaise: intOr(o.weeklyPaise, 15e5),
		monthlyPaise: intOr(o.monthlyPaise, 52e5),
		includedKm: intOr(o.includedKm, 300),
		extraKmPaise: intOr(o.extraKmPaise, 800),
		active: o.active !== false
	};
}).handler(saveModel_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const { isSafeImageUrl } = await import("./storage.server-CwZFJbmf.mjs");
	const heroImage = data.heroImage && isSafeImageUrl(data.heroImage) ? data.heroImage : "";
	if (data.heroImage && !heroImage) throw new Error("Hero image must be an https://, http://, or local / image path.");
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
	await audit(sql, context.userId, "model.save", "model", data.slug, {
		name: data.name,
		active: data.active
	});
	return { slug: data.slug };
});
var uploadModelImage_createServerFn_handler = createServerRpc({
	id: "aea7ba484fecf1f88dcd1b805560c93756175f49b79091f89477af1ba321cbd4",
	name: "uploadModelImage",
	filename: "src/lib/jpr/api.ts"
}, (opts) => uploadModelImage.__executeServer(opts));
var uploadModelImage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		modelSlug: str(o.modelSlug, "Model"),
		mime: str(o.mime, "Image type"),
		base64: str(o.base64, "Image file"),
		makeHero: Boolean(o.makeHero)
	};
}).handler(uploadModelImage_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const exists = await sql`select slug, hero_image from models where slug = ${data.modelSlug}`;
	if (!exists[0]) throw new Error("Model not found.");
	const { validateVehicleImageUpload } = await import("./storage.server-CwZFJbmf.mjs");
	const validated = validateVehicleImageUpload({
		mime: data.mime,
		base64: data.base64
	});
	const id = crypto.randomUUID();
	const url = `/api/images/${id}`;
	const sort = num((await sql`select coalesce(max(sort), 0)::int as n from model_images where model_slug = ${data.modelSlug}`)[0]?.n) + 1;
	await sql`
      insert into model_images (id, model_slug, url, sort, mime, bytes, size_bytes)
      values (${id}, ${data.modelSlug}, ${url}, ${sort}, ${validated.mime}, decode(${validated.base64}, 'base64'), ${validated.sizeBytes})
    `;
	if (data.makeHero || !exists[0].hero_image) await sql`update models set hero_image = ${url} where slug = ${data.modelSlug}`;
	await audit(sql, context.userId, "model.image_upload", "model", data.modelSlug, {
		id,
		mime: validated.mime,
		sizeBytes: validated.sizeBytes
	});
	return {
		id,
		url
	};
});
var addModelImageUrl_createServerFn_handler = createServerRpc({
	id: "896d0a66d1988197c7cdd4392fceb482b0aa28aeb3c961b337c49e10c28f3d2c",
	name: "addModelImageUrl",
	filename: "src/lib/jpr/api.ts"
}, (opts) => addModelImageUrl.__executeServer(opts));
var addModelImageUrl = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		modelSlug: str(o.modelSlug, "Model"),
		url: str(o.url, "Image URL").slice(0, 500),
		makeHero: Boolean(o.makeHero)
	};
}).handler(addModelImageUrl_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const { isSafeImageUrl } = await import("./storage.server-CwZFJbmf.mjs");
	if (!isSafeImageUrl(data.url)) throw new Error("Enter a valid https://, http://, or local / image URL.");
	const exists = await sql`select slug, hero_image from models where slug = ${data.modelSlug}`;
	if (!exists[0]) throw new Error("Model not found.");
	const id = crypto.randomUUID();
	const sort = num((await sql`select coalesce(max(sort), 0)::int as n from model_images where model_slug = ${data.modelSlug}`)[0]?.n) + 1;
	await sql`insert into model_images (id, model_slug, url, sort) values (${id}, ${data.modelSlug}, ${data.url}, ${sort})`;
	if (data.makeHero || !exists[0].hero_image) await sql`update models set hero_image = ${data.url} where slug = ${data.modelSlug}`;
	return {
		id,
		url: data.url
	};
});
var deleteModelImage_createServerFn_handler = createServerRpc({
	id: "8ad235ef127c4155d4266e0bc41ce7033ca16db67e68538ede8c2eeaa5f87037",
	name: "deleteModelImage",
	filename: "src/lib/jpr/api.ts"
}, (opts) => deleteModelImage.__executeServer(opts));
var deleteModelImage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({ id: str(obj(value).id, "Image") })).handler(deleteModelImage_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const row = (await sql`
      delete from model_images where id = ${data.id} returning model_slug, url
    `)[0];
	if (row) {
		if ((await sql`select hero_image from models where slug = ${row.model_slug}`)[0]?.hero_image === row.url) await sql`update models set hero_image = ${(await sql`
          select url from model_images where model_slug = ${row.model_slug} order by sort, id limit 1
        `)[0]?.url ?? ""} where slug = ${row.model_slug}`;
		await audit(sql, context.userId, "model.image_delete", "model", row.model_slug, { id: data.id });
	}
	return { ok: true };
});
var savePrices_createServerFn_handler = createServerRpc({
	id: "32bf4212d67d21d370a67ed556aa6d28d15a1477b331616c4b01aaf513faefd6",
	name: "savePrices",
	filename: "src/lib/jpr/api.ts"
}, (opts) => savePrices.__executeServer(opts));
var savePrices = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const int = (key) => {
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
		depositPaise: int("depositPaise")
	};
}).handler(savePrices_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	if (data.weekendPct > 100 || data.minHours < 1 || data.minHours > 72) throw new Error("Check the weekend percent and minimum hours.");
	await sql`update model_prices set hourly_paise=${data.hourlyPaise}, daily_paise=${data.dailyPaise}, weekly_paise=${data.weeklyPaise},
      monthly_paise=${data.monthlyPaise}, included_km_per_day=${data.includedKm}, extra_km_paise=${data.extraKmPaise},
      unlimited_per_day_paise=${data.unlimitedPaise}, fuel_inclusive_per_day_paise=${data.fuelPaise},
      weekend_surcharge_pct=${data.weekendPct}, min_hours=${data.minHours} where model_slug=${data.slug}`;
	await sql`update models set deposit_paise=${data.depositPaise} where slug=${data.slug}`;
	await audit(sql, context.userId, "price.save", "model", data.slug, data);
	return { ok: true };
});
var addVehicle_createServerFn_handler = createServerRpc({
	id: "c5a309202bb150c5574c562c4ddc7965a2dc2195415cd10bc92c1effcc37b15d",
	name: "addVehicle",
	filename: "src/lib/jpr/api.ts"
}, (opts) => addVehicle.__executeServer(opts));
var addVehicle = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		model: str(o.model, "Model"),
		location: str(o.location, "Desk"),
		registration: str(o.registration, "Registration").toUpperCase().slice(0, 16),
		color: str(o.color, "Colour").slice(0, 40),
		year: Number(o.year),
		odometer: Number(o.odometer),
		insurance: opt(o.insurance),
		puc: opt(o.puc)
	};
}).handler(addVehicle_createServerFn_handler, async ({ context, data }) => {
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
var setVehicleStatus_createServerFn_handler = createServerRpc({
	id: "75261ede7d10b36e2ae1c9df8f615efe77d1572af2fed35d55d6732254469aea",
	name: "setVehicleStatus",
	filename: "src/lib/jpr/api.ts"
}, (opts) => setVehicleStatus.__executeServer(opts));
var setVehicleStatus = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const status = opt(obj(value).status);
	if (![
		"active",
		"maintenance",
		"inactive"
	].includes(status)) throw new Error("Unknown status.");
	return {
		id: str(obj(value).id, "Vehicle"),
		status
	};
}).handler(setVehicleStatus_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	await sql`update vehicles set status = ${data.status} where id = ${data.id}`;
	await audit(sql, context.userId, "vehicle.status", "vehicle", data.id, data);
	return { ok: true };
});
var addMaintenance_createServerFn_handler = createServerRpc({
	id: "89e41f9f220551ad4336b2c178c326bebf5939c1c23de4635811f1ce0b745ca8",
	name: "addMaintenance",
	filename: "src/lib/jpr/api.ts"
}, (opts) => addMaintenance.__executeServer(opts));
var addMaintenance = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		vehicleId: str(o.vehicleId, "Vehicle"),
		kind: str(o.kind, "Kind").slice(0, 80),
		notes: opt(o.notes).slice(0, 400),
		startsAt: str(o.startsAt, "Start"),
		endsAt: str(o.endsAt, "End")
	};
}).handler(addMaintenance_createServerFn_handler, async ({ context, data }) => {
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
var finishMaintenance_createServerFn_handler = createServerRpc({
	id: "089f49d07004b5477e34c200d8abf54ed4529b7ae8a0fd743bed52d56435c673",
	name: "finishMaintenance",
	filename: "src/lib/jpr/api.ts"
}, (opts) => finishMaintenance.__executeServer(opts));
var finishMaintenance = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Job")).handler(finishMaintenance_createServerFn_handler, async ({ context, data: id }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	await sql`update maintenance set status = 'done' where id = ${id}`;
	return { ok: true };
});
var opsBookings_createServerFn_handler = createServerRpc({
	id: "d14e34853ac9e0ee70cc2c9c4fa3451f7affe89dad0afa88b504ecec6043bb2f",
	name: "opsBookings",
	filename: "src/lib/jpr/api.ts"
}, (opts) => opsBookings.__executeServer(opts));
var opsBookings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => opt(obj(value).status)).handler(opsBookings_createServerFn_handler, async ({ context, data: status }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	await sweep(sql);
	return (await sql`
      select b.id, b.public_code, b.status, b.pickup_at, b.return_at, m.name as model_name, v.registration,
             b.guest_name, b.guest_phone, b.source, l.name as location_name, l.city
      from bookings b
      join models m on m.slug = b.model_slug
      left join vehicles v on v.id = b.vehicle_id
      join locations l on l.id = b.location_id
      where (${status} = '' or b.status = ${status})
      order by case when b.status = 'awaiting_approval' then 0 else 1 end, b.pickup_at desc
      limit 100
    `).map((r) => ({
		id: r.id,
		code: r.public_code,
		status: r.status,
		model: r.model_name,
		registration: r.registration,
		guest: r.guest_name,
		phone: r.guest_phone,
		source: r.source,
		desk: r.location_name,
		city: r.city,
		pickupAt: stamp(r.pickup_at),
		returnAt: stamp(r.return_at)
	}));
});
var opsBooking_createServerFn_handler = createServerRpc({
	id: "3f6ebe1aa50cc8d8841ed7e64d6d2c871aa867315e7ff0a58df41eed2102986c",
	name: "opsBooking",
	filename: "src/lib/jpr/api.ts"
}, (opts) => opsBooking.__executeServer(opts));
var opsBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(opsBooking_createServerFn_handler, async ({ context, data: id }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	await sweep(sql);
	const view = await presentBooking(sql, await loadBooking(sql, id));
	const units = await sql`
      select id, registration, location_id, status from vehicles where model_slug = ${view.modelSlug} and status <> 'inactive' order by registration
    `;
	const notificationLog = await sql`
      select id, channel, recipient, event_type, status, error, created_at
        from notification_log where booking_id = ${id} order by created_at desc limit 20
    `;
	return {
		...view,
		units,
		notificationLog: notificationLog.map((n) => ({
			id: n.id,
			channel: n.channel,
			recipient: n.recipient,
			event_type: n.event_type,
			status: n.status,
			error: n.error,
			at: stamp(n.created_at)
		}))
	};
});
var approveOutstationBooking_createServerFn_handler = createServerRpc({
	id: "70572461a74ca8c05eb607b05660292a52c7db723315b6cea40b56066bfef1d5",
	name: "approveOutstationBooking",
	filename: "src/lib/jpr/api.ts"
}, (opts) => approveOutstationBooking.__executeServer(opts));
var approveOutstationBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const deliveryPaise = Math.max(0, Math.round(Number(o.deliveryPaise ?? 0)));
	const collectionPaise = Math.max(0, Math.round(Number(o.collectionPaise ?? 0)));
	const transitHours = Math.max(0, Math.round(Number(o.transitHours ?? 0)));
	return {
		id: str(o.id, "Booking"),
		deliveryPaise,
		collectionPaise,
		transitHours,
		note: opt(o.note).slice(0, 300)
	};
}).handler(approveOutstationBooking_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const row = await loadBooking(sql, data.id);
	if (row.status !== "awaiting_approval") throw new Error("Only bookings awaiting delivery approval can be approved here.");
	const old = json(row.quote);
	const baseLines = old.lines.filter((l) => l.code !== "delivery" && l.code !== "collection");
	const nextLines = [...baseLines];
	if (data.deliveryPaise > 0) nextLines.push({
		code: "delivery",
		paise: data.deliveryPaise
	});
	if (data.collectionPaise > 0) nextLines.push({
		code: "collection",
		paise: data.collectionPaise
	});
	const rentalNet = baseLines.reduce((s, l) => s + l.paise, 0) - old.discountPaise;
	const taxablePaise = Math.max(0, rentalNet) + data.deliveryPaise + data.collectionPaise;
	const gstPaise = Math.round(taxablePaise * (old.gstPct / 100));
	const rentTotalPaise = taxablePaise + gstPaise;
	const nextQuote = {
		...old,
		lines: nextLines,
		taxablePaise,
		gstPaise,
		rentTotalPaise,
		payableNowPaise: rentTotalPaise + old.depositPaise,
		transitHours: data.transitHours
	};
	const { blockStart, blockEnd } = blockWindow(new Date(stamp(row.pickup_at) ?? ""), new Date(stamp(row.return_at) ?? ""), data.transitHours, data.transitHours);
	const policy = await loadPolicy(sql);
	const expires = new Date(Date.now() + policy.payment_hold_hours * 36e5).toISOString();
	try {
		await sql`
        update bookings
           set status = 'payment_due',
               quote = ${JSON.stringify(nextQuote)}::jsonb,
               block_start_at = ${blockStart.toISOString()}::timestamptz,
               block_end_at = ${blockEnd.toISOString()}::timestamptz,
               transit_hours = ${data.transitHours},
               approved_by = ${context.userId},
               approved_at = now(),
               approval_note = ${data.note},
               expires_at = ${expires}::timestamptz,
               updated_at = now()
         where id = ${row.id} and status = 'awaiting_approval'
      `;
	} catch (error) {
		mapDb(error);
	}
	const openPay = await sql`
      select id from payments where booking_id = ${row.id} and kind = 'rent' and status in ('initiated', 'reference_submitted')
    `;
	if (openPay.length) await sql`update payments set amount_paise = ${nextQuote.payableNowPaise} where id = ${openPay[0].id}`;
	else await sql`insert into payments (id, booking_id, amount_paise, kind, status)
        values (${crypto.randomUUID()}, ${row.id}, ${nextQuote.payableNowPaise}, 'rent', 'initiated')`;
	await event(sql, row.id, context.userId, "awaiting_approval", "payment_due", data.note || "Outstation delivery charges and lead time approved. Ready for online payment.");
	await audit(sql, context.userId, "booking.approve_outstation", "booking", row.id, {
		deliveryPaise: data.deliveryPaise,
		collectionPaise: data.collectionPaise,
		transitHours: data.transitHours,
		payableNowPaise: nextQuote.payableNowPaise
	});
	try {
		const { sendOutstationApprovedNotification } = await import("./notifications.server-Ome8FtC8.mjs");
		await sendOutstationApprovedNotification(sql, {
			bookingId: row.id,
			note: data.note
		});
	} catch {}
	return { ok: true };
});
var reviewDocument_createServerFn_handler = createServerRpc({
	id: "8db0130c7c4ac77cb458b604ae46deda20c49ee52dc469e500c8c595da2de905",
	name: "reviewDocument",
	filename: "src/lib/jpr/api.ts"
}, (opts) => reviewDocument.__executeServer(opts));
var reviewDocument = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const decision = o.decision === "approved" ? "approved" : o.decision === "rejected" ? "rejected" : "";
	if (!decision) throw new Error("Approve or reject the document.");
	return {
		id: str(o.id, "Document"),
		decision,
		note: opt(o.note).slice(0, 240)
	};
}).handler(reviewDocument_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const doc = (await sql`select id, booking_id, kind from documents where id = ${data.id}`)[0];
	if (!doc?.booking_id) throw new Error("Document not found.");
	await sql`update documents set status = ${data.decision}, reviewer_note = ${data.note} where id = ${doc.id}`;
	await event(sql, doc.booking_id, context.userId, null, data.decision, `${doc.kind} document ${data.decision}. ${data.note}`.trim());
	await audit(sql, context.userId, "document.review", "document", doc.id, data);
	return { ok: true };
});
var capturePayment_createServerFn_handler = createServerRpc({
	id: "16051bfa0c5664b8b90106599c30479891daa34d02ad127e17913a7d278b8179",
	name: "capturePayment",
	filename: "src/lib/jpr/api.ts"
}, (opts) => capturePayment.__executeServer(opts));
var capturePayment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Booking"),
	reference: opt(obj(value).reference).slice(0, 80)
})).handler(capturePayment_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const row = await loadBooking(sql, data.id);
	if (row.status !== "payment_due") throw new Error("This booking is not waiting for payment.");
	const quote = json(row.quote);
	if (!(await sql`update payments set status = 'captured', gateway = coalesce(gateway, 'desk'), reference = coalesce(${data.reference || null}, reference),
      captured_at = now(), captured_by = ${context.userId}
      where booking_id = ${row.id} and kind = 'rent' and status in ('initiated','reference_submitted') and amount_paise = ${quote.payableNowPaise}
      returning id`).length) {
		if (!(await sql`select id from payments where booking_id = ${row.id} and kind = 'rent' and status = 'captured'`).length) throw new Error("No matching payment amount is waiting.");
	}
	await sql`update bookings set status = 'confirmed', expires_at = null, updated_at = now() where id = ${row.id} and status = 'payment_due'`;
	await event(sql, row.id, context.userId, "payment_due", "confirmed", "Admin confirmed the payment.");
	await audit(sql, context.userId, "payment.capture", "booking", row.id, { reference: data.reference });
	try {
		const { sendBookingConfirmedNotifications } = await import("./notifications.server-Ome8FtC8.mjs");
		await sendBookingConfirmedNotifications(sql, {
			bookingId: row.id,
			paymentReference: data.reference || "DESK-MANUAL"
		});
	} catch {}
	return { ok: true };
});
var failPayment_createServerFn_handler = createServerRpc({
	id: "5df7b3518374f78bdf2d2b1898c9bcb98b9af73e9ce32eb967db2d252b34f330",
	name: "failPayment",
	filename: "src/lib/jpr/api.ts"
}, (opts) => failPayment.__executeServer(opts));
var failPayment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(failPayment_createServerFn_handler, async ({ context, data: id }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const row = await loadBooking(sql, id);
	if (row.status !== "payment_due") throw new Error("This booking is not waiting for payment.");
	await sql`update payments set status = 'failed' where booking_id = ${row.id} and kind = 'rent' and status in ('initiated','reference_submitted')`;
	await sql`update bookings set status = 'payment_failed', updated_at = now() where id = ${row.id}`;
	await event(sql, row.id, context.userId, "payment_due", "payment_failed", "Desk could not match the payment.");
	return { ok: true };
});
var reopenPayment_createServerFn_handler = createServerRpc({
	id: "30b05d31b449ccc6a3028f5522d9ba3cc5d9dc2e03598e1e6fd146ad49df5d07",
	name: "reopenPayment",
	filename: "src/lib/jpr/api.ts"
}, (opts) => reopenPayment.__executeServer(opts));
var reopenPayment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(reopenPayment_createServerFn_handler, async ({ context, data: id }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const row = await loadBooking(sql, id);
	if (row.status !== "payment_failed") throw new Error("Only a failed payment can be reopened.");
	const quote = json(row.quote);
	await sql`update bookings set status = 'payment_due', expires_at = ${new Date(Date.now() + (await loadPolicy(sql)).payment_hold_hours * 36e5).toISOString()}::timestamptz, updated_at = now() where id = ${row.id} and status = 'payment_failed'`;
	await sql`insert into payments (id, booking_id, amount_paise, kind, status) values (${crypto.randomUUID()}, ${row.id}, ${quote.payableNowPaise}, 'rent', 'initiated')`;
	await event(sql, row.id, context.userId, "payment_failed", "payment_due", "Payment reopened.");
	return { ok: true };
});
var markPreparing_createServerFn_handler = createServerRpc({
	id: "5b0eb872d746b4e940b2b8305487142541c4703e3809757df01fcc95834dbf04",
	name: "markPreparing",
	filename: "src/lib/jpr/api.ts"
}, (opts) => markPreparing.__executeServer(opts));
var markPreparing = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(markPreparing_createServerFn_handler, async ({ context, data: id }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const row = await loadBooking(sql, id);
	if (row.status !== "confirmed") throw new Error("Confirm payment before preparation.");
	await sql`update bookings set status = 'preparing', updated_at = now() where id = ${row.id} and status = 'confirmed'`;
	await event(sql, row.id, context.userId, "confirmed", "preparing", "Car pulled for preparation.");
	return { ok: true };
});
var recordHandover_createServerFn_handler = createServerRpc({
	id: "2ec9c1909e8c7ca3fbc4b630fc41d0230c50e67ff360e9f507883a6693268c29",
	name: "recordHandover",
	filename: "src/lib/jpr/api.ts"
}, (opts) => recordHandover.__executeServer(opts));
var recordHandover = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const customerOdometer = Number(o.customerOdometer ?? o.odometer);
	const hubOdometer = o.hubOdometer != null && o.hubOdometer !== "" ? Number(o.hubOdometer) : customerOdometer;
	const fuel = Number(o.fuel);
	const fastagBalancePaise = Math.max(0, Math.round(Number(o.fastagBalancePaise ?? 0) || 0));
	if (!Number.isInteger(customerOdometer) || customerOdometer < 0) throw new Error("Enter the handover odometer with customer.");
	if (!Number.isInteger(hubOdometer) || hubOdometer < 0 || hubOdometer > customerOdometer) throw new Error("Hub odometer must be a whole number not exceeding the customer handover odometer.");
	if (!Number.isInteger(fuel) || fuel < 0 || fuel > 100) throw new Error("Fuel is a percentage from 0 to 100.");
	return {
		id: str(o.id, "Booking"),
		hubOdometer,
		customerOdometer,
		fuel,
		fastagBalancePaise,
		deliveryAddress: opt(o.deliveryAddress).slice(0, 240),
		checklist: o.checklist ? normalizeChecklist(o.checklist) : defaultChecklist(true),
		carMarks: o.carMarks ? normalizeCarMarks(o.carMarks) : [],
		remarks: opt(o.remarks || o.note).slice(0, 500),
		officeSignedBy: opt(o.officeSignedBy).slice(0, 80),
		photo: opt(o.photo)
	};
}).handler(recordHandover_createServerFn_handler, async ({ context, data }) => {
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
	if (data.deliveryAddress) await sql`update bookings set delivery_address = ${data.deliveryAddress} where id = ${row.id}`;
	await sql`insert into trips (booking_id, start_odometer, start_fuel, handover_at, handover_note)
      values (${row.id}, ${data.customerOdometer}, ${data.fuel}, now(), ${data.remarks})
      on conflict (booking_id) do update set start_odometer = ${data.customerOdometer}, start_fuel = ${data.fuel}, handover_at = now(), handover_note = ${data.remarks}`;
	if (data.photo.startsWith("data:image/")) {
		const b64 = data.photo.replace(/^data:[^;]+;base64,/, "");
		if (b64.length < 16e5) await sql`insert into inspection_photos (id, booking_id, phase, mime, bytes)
          values (${crypto.randomUUID()}, ${row.id}, 'handover', 'image/jpeg', decode(${b64}, 'base64'))`;
	}
	if (row.vehicle_id) await sql`update vehicles set odometer_km = ${data.customerOdometer} where id = ${row.vehicle_id}`;
	await sql`update bookings set status = 'handover', updated_at = now() where id = ${row.id} and status = 'preparing'`;
	await event(sql, row.id, context.userId, row.status, "handover", `Delivery sheet saved (hub ${data.hubOdometer} km, customer ${data.customerOdometer} km, fuel ${data.fuel}%).`);
	return { ok: true };
});
var deskHandover_createServerFn_handler = createServerRpc({
	id: "705c9b6a80451163bf5134f860e1ab4372953a438d862059ec1b2e11f7082568",
	name: "deskHandover",
	filename: "src/lib/jpr/api.ts"
}, (opts) => deskHandover.__executeServer(opts));
var deskHandover = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Booking"),
	signerName: opt(obj(value).signerName).slice(0, 80)
})).handler(deskHandover_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const row = await loadBooking(sql, data.id);
	if (row.status !== "handover") throw new Error("Record the handover sheet first.");
	if (data.signerName) await sql`
        update handover_sheets
           set customer_signed_by = ${data.signerName},
               customer_signed_at = coalesce(customer_signed_at, now()),
               updated_at = now()
         where booking_id = ${row.id} and phase = 'delivery'
      `;
	await sql`update bookings set status = 'active', updated_at = now() where id = ${row.id} and status = 'handover'`;
	await event(sql, row.id, context.userId, "handover", "active", "Desk released the car.");
	return { ok: true };
});
var recordReturn_createServerFn_handler = createServerRpc({
	id: "54692eb6e27c24de4836b81e73526eebac5770ce7a88313ef4e61c4cbcb18ccc",
	name: "recordReturn",
	filename: "src/lib/jpr/api.ts"
}, (opts) => recordReturn.__executeServer(opts));
var recordReturn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const customerOdometer = Number(o.customerOdometer ?? o.odometer);
	const hubOdometer = o.hubOdometer != null && o.hubOdometer !== "" ? Number(o.hubOdometer) : customerOdometer;
	const fuel = Number(o.fuel);
	const fastagBalancePaise = Math.max(0, Math.round(Number(o.fastagBalancePaise ?? 0) || 0));
	if (!Number.isInteger(customerOdometer) || customerOdometer < 0) throw new Error("Enter the return odometer from customer.");
	if (!Number.isInteger(hubOdometer) || hubOdometer < customerOdometer) throw new Error("Hub return odometer must be a whole number at or above the customer return odometer.");
	if (!Number.isInteger(fuel) || fuel < 0 || fuel > 100) throw new Error("Fuel is a percentage from 0 to 100.");
	return {
		id: str(o.id, "Booking"),
		customerOdometer,
		hubOdometer,
		fuel,
		fastagBalancePaise,
		checklist: o.checklist ? normalizeChecklist(o.checklist) : defaultChecklist(true),
		carMarks: o.carMarks ? normalizeCarMarks(o.carMarks) : [],
		remarks: opt(o.remarks || o.note).slice(0, 500),
		officeSignedBy: opt(o.officeSignedBy).slice(0, 80),
		photo: opt(o.photo)
	};
}).handler(recordReturn_createServerFn_handler, async ({ context, data }) => {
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
		if (b64.length < 16e5) await sql`insert into inspection_photos (id, booking_id, phase, mime, bytes)
          values (${crypto.randomUUID()}, ${row.id}, 'return', 'image/jpeg', decode(${b64}, 'base64'))`;
	}
	await sql`update bookings set status = 'inspection', updated_at = now() where id = ${row.id} and status in ('active','returned')`;
	await event(sql, row.id, context.userId, row.status, "inspection", `Return sheet saved (customer ${data.customerOdometer} km, hub ${data.hubOdometer} km, fuel ${data.fuel}%).`);
	return { ok: true };
});
var settleBooking_createServerFn_handler = createServerRpc({
	id: "0679b501940db230717f480ed094d964327c2c118c2b691e9c81e688ab93f0a1",
	name: "settleBooking",
	filename: "src/lib/jpr/api.ts"
}, (opts) => settleBooking.__executeServer(opts));
var settleBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const int = (key) => {
		const raw = o[key];
		if (raw == null || raw === "") return 0;
		const n = Number(raw);
		if (!Number.isInteger(n) || n < 0) throw new Error(`${key} must be a non-negative whole number.`);
		return n;
	};
	const damagePaise = int("damagePaise");
	const downtimeDays = int("downtimeDays");
	const remarks = opt(o.remarks || o.note).slice(0, 500);
	if ((damagePaise > 0 || downtimeDays > 0) && remarks.length < 3) throw new Error("Describe the damage or downtime assessment in remarks.");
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
		officeSignedBy: opt(o.officeSignedBy).slice(0, 80)
	};
}).handler(settleBooking_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const profile = await owned(sql, context.userId);
	const row = await loadBooking(sql, data.id);
	if (row.status !== "inspection") throw new Error("Inspect the car before settlement.");
	const t = (await sql`
      select start_odometer, end_odometer, start_fuel, end_fuel from trips where booking_id = ${row.id}
    `)[0];
	if (t?.start_odometer == null || t.end_odometer == null || t.start_fuel == null || t.end_fuel == null) throw new Error("Handover and return readings are required.");
	const dailyPaise = (await sql`select daily_paise from model_prices where model_slug = ${row.model_slug}`)[0]?.daily_paise ?? 0;
	const policy = await loadPolicy(sql);
	const quote = json(row.quote);
	const actual = data.actualReturn ? when(data.actualReturn, "Return") : /* @__PURE__ */ new Date();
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
		policy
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
		["other", amounts.otherPaise]
	];
	for (const [kind, amount] of lines) if (amount > 0) await sql`insert into adjustments (id, booking_id, kind, amount_paise, detail, status)
          values (${crypto.randomUUID()}, ${row.id}, ${kind}, ${amount}, ${JSON.stringify({
		note: data.remarks,
		...amounts
	})}::jsonb, 'approved')`;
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
		otherPaise: amounts.otherPaise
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
	if (amounts.balanceDuePaise > 0) await sql`insert into payments (id, booking_id, amount_paise, kind, status)
        values (${crypto.randomUUID()}, ${row.id}, ${amounts.balanceDuePaise}, 'settlement', 'initiated')`;
	if (amounts.refundPaise > 0) await sql`insert into refunds (id, booking_id, amount_paise, reason, status)
        values (${crypto.randomUUID()}, ${row.id}, ${amounts.refundPaise}, 'Deposit after settlement', 'pending')`;
	const next = amounts.balanceDuePaise > 0 ? "settlement" : amounts.refundPaise > 0 ? "deposit_refund" : "completed";
	await sql`update bookings set status = ${next}, updated_at = now() where id = ${row.id} and status = 'inspection'`;
	const finalOdo = (await sql`
      select hub_odometer from handover_sheets where booking_id = ${row.id} and phase = 'return'
    `)[0]?.hub_odometer ?? t.end_odometer;
	if (row.vehicle_id) await sql`update vehicles set odometer_km = ${finalOdo} where id = ${row.vehicle_id}`;
	await event(sql, row.id, context.userId, "inspection", next, data.remarks || `Settlement finalised (${amounts.charges} paise).`);
	await audit(sql, context.userId, "booking.settle", "booking", row.id, amounts);
	return amounts;
});
var recordChallan_createServerFn_handler = createServerRpc({
	id: "18a74e79752cb530c9b9a4cef981b9cd73cbfa012628a15c7dd90cefcd37dc10",
	name: "recordChallan",
	filename: "src/lib/jpr/api.ts"
}, (opts) => recordChallan.__executeServer(opts));
var recordChallan = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const amountPaise = Number(o.amountPaise);
	if (!Number.isInteger(amountPaise) || amountPaise <= 0) throw new Error("Challan amount must be greater than zero.");
	return {
		id: str(o.id, "Booking"),
		amountPaise,
		reference: opt(o.reference).slice(0, 80),
		note: str(o.note, "Challan details").slice(0, 240)
	};
}).handler(recordChallan_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const row = await loadBooking(sql, data.id);
	if (![
		"active",
		"returned",
		"inspection",
		"settlement",
		"deposit_refund",
		"completed"
	].includes(row.status)) throw new Error("Challans apply only to trips that went on the road.");
	await sql`insert into adjustments (id, booking_id, kind, amount_paise, detail, status)
      values (${crypto.randomUUID()}, ${row.id}, 'challan', ${data.amountPaise}, ${JSON.stringify({
		note: data.note,
		reference: data.reference
	})}::jsonb, 'approved')`;
	await sql`insert into payments (id, booking_id, amount_paise, kind, status, reference)
      values (${crypto.randomUUID()}, ${row.id}, ${data.amountPaise}, 'challan', 'initiated', ${data.reference || null})`;
	await event(sql, row.id, context.userId, row.status, row.status, `Traffic challan recorded: ${data.note}`);
	await audit(sql, context.userId, "booking.challan", "booking", row.id, data);
	return { ok: true };
});
var confirmSettlementPayment_createServerFn_handler = createServerRpc({
	id: "9aa219b671e0caf2e4be477d051f864401f6d2d634c1f2828a9150035e05932e",
	name: "confirmSettlementPayment",
	filename: "src/lib/jpr/api.ts"
}, (opts) => confirmSettlementPayment.__executeServer(opts));
var confirmSettlementPayment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Payment"),
	reference: opt(obj(value).reference).slice(0, 80)
})).handler(confirmSettlementPayment_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const pay = (await sql`
      select id, booking_id, kind, status from payments where id = ${data.id}
    `)[0];
	if (!pay || !["initiated", "reference_submitted"].includes(pay.status)) throw new Error("That payment is not open.");
	await sql`update payments set status = 'captured', gateway = coalesce(gateway, 'desk'),
      reference = coalesce(${data.reference || null}, reference), captured_at = now(), captured_by = ${context.userId}
      where id = ${pay.id}`;
	const booking = await loadBooking(sql, pay.booking_id);
	if (booking.status === "settlement") {
		if (!(await sql`select id from payments where booking_id = ${booking.id} and status in ('initiated', 'reference_submitted')`).length) {
			const next = (await sql`select id from refunds where booking_id = ${booking.id} and status in ('pending', 'processing')`).length ? "deposit_refund" : "completed";
			await sql`update bookings set status = ${next}, updated_at = now() where id = ${booking.id} and status = 'settlement'`;
			await event(sql, booking.id, context.userId, "settlement", next, "Settlement balance received.");
		}
	}
	await audit(sql, context.userId, "payment.settle_capture", "payment", pay.id, { reference: data.reference });
	return { ok: true };
});
var markRefund_createServerFn_handler = createServerRpc({
	id: "007c224972c02c76593bd4ce473abfd94b7fac96351ca348bf1e3066bcfdf9a2",
	name: "markRefund",
	filename: "src/lib/jpr/api.ts"
}, (opts) => markRefund.__executeServer(opts));
var markRefund = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Refund"),
	decision: opt(obj(value).decision) === "rejected" ? "rejected" : "refunded"
})).handler(markRefund_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const refund = (await sql`select id, booking_id, status from refunds where id = ${data.id}`)[0];
	if (!refund || !["pending", "processing"].includes(refund.status)) throw new Error("That refund is not open.");
	await sql`update refunds set status = ${data.decision}, updated_at = now() where id = ${refund.id}`;
	if (data.decision === "refunded") {
		if (!(await sql`select id from refunds where booking_id = ${refund.booking_id} and status in ('pending','processing')`).length) {
			await sql`update bookings set status = 'completed', updated_at = now() where id = ${refund.booking_id} and status = 'deposit_refund'`;
			await event(sql, refund.booking_id, context.userId, "deposit_refund", "completed", "Deposit refund marked.");
		}
	}
	await audit(sql, context.userId, "refund.mark", "refund", refund.id, data);
	return { ok: true };
});
var decideExtension_createServerFn_handler = createServerRpc({
	id: "677cd01a2e4291bc6158c4cb040a863648a85286a02456a10c15666939cbe220",
	name: "decideExtension",
	filename: "src/lib/jpr/api.ts"
}, (opts) => decideExtension.__executeServer(opts));
var decideExtension = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Request"),
	accept: Boolean(obj(value).accept)
})).handler(decideExtension_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const req = (await sql`
      select id, booking_id, detail, status from adjustments where id = ${data.id} and kind = 'extension'
    `)[0];
	if (!req || req.status !== "proposed") throw new Error("That extension is not open.");
	const row = await loadBooking(sql, req.booking_id);
	if (!data.accept) {
		await sql`update adjustments set status = 'rejected' where id = ${req.id}`;
		await event(sql, row.id, context.userId, row.status, row.status, "Extension declined.");
		return { ok: true };
	}
	const nextReturn = when(json(req.detail).returnAt ?? "", "Return");
	const priced = await priceFor(sql, {
		model: row.model_slug,
		location: row.location_id,
		returnLocation: row.return_location_id ?? row.location_id,
		pickup: new Date(stamp(row.pickup_at) ?? ""),
		returnAt: nextReturn,
		kmPlan: row.km_plan === "unlimited" ? "unlimited" : "fixed",
		fuelPlan: row.fuel_plan === "inclusive" ? "inclusive" : "exclusive",
		fulfillment: row.fulfillment === "doorstep" ? "doorstep" : "self",
		coupon: ""
	});
	const old = json(row.quote);
	const delta = Math.max(0, priced.quote.rentTotalPaise - old.rentTotalPaise);
	const merged = {
		...priced.quote,
		depositPaise: old.depositPaise,
		payableNowPaise: priced.quote.rentTotalPaise + old.depositPaise
	};
	try {
		if (!(await sql`
        update bookings
           set return_at = ${nextReturn.toISOString()}::timestamptz,
               block_end_at = ${priced.blockEnd.toISOString()}::timestamptz,
               quote = ${JSON.stringify(merged)}::jsonb,
               updated_at = now()
         where id = ${row.id} and status = 'active'
         returning id
      `).length) throw new Error("The rental is no longer active.");
	} catch (error) {
		mapDb(error);
	}
	await sql`update adjustments set status = 'approved', amount_paise = ${delta} where id = ${req.id}`;
	if (delta > 0) await sql`insert into payments (id, booking_id, amount_paise, kind, status)
        values (${crypto.randomUUID()}, ${row.id}, ${delta}, 'adjustment', 'initiated')`;
	await event(sql, row.id, context.userId, "active", "active", `Return moved. Extra rent ${delta} paise.`);
	return { deltaPaise: delta };
});
var reassignVehicle_createServerFn_handler = createServerRpc({
	id: "25e411af6fe4eca61c939c8da6f2229f0131ce6d1a528b36ce9381623151e088",
	name: "reassignVehicle",
	filename: "src/lib/jpr/api.ts"
}, (opts) => reassignVehicle.__executeServer(opts));
var reassignVehicle = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	id: str(obj(value).id, "Booking"),
	vehicleId: str(obj(value).vehicleId, "Vehicle")
})).handler(reassignVehicle_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const row = await loadBooking(sql, data.id);
	const unit = (await sql`select id, model_slug from vehicles where id = ${data.vehicleId} and status = 'active'`)[0];
	if (!unit || unit.model_slug !== row.model_slug) throw new Error("Choose an active car of the same model.");
	try {
		await sql`update bookings set vehicle_id = ${unit.id}, updated_at = now() where id = ${row.id}`;
	} catch (error) {
		mapDb(error);
	}
	await event(sql, row.id, context.userId, row.status, row.status, `Reassigned to ${unit.id}.`);
	await audit(sql, context.userId, "booking.reassign", "booking", row.id, data);
	return { ok: true };
});
var createDeskBooking_createServerFn_handler = createServerRpc({
	id: "04aaf1d5a16a6e022103212b246b367ef1c368b32f7aab5fcb45e4f70d1af9a3",
	name: "createDeskBooking",
	filename: "src/lib/jpr/api.ts"
}, (opts) => createDeskBooking.__executeServer(opts));
var createDeskBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const data = searchBody(value);
	const o = obj(value);
	return {
		...data,
		guestName: str(o.guestName, "Guest name").slice(0, 80),
		guestPhone: str(o.guestPhone, "Phone").slice(0, 20),
		guestEmail: opt(o.guestEmail).toLowerCase().slice(0, 120),
		deliveryAddress: opt(o.deliveryAddress).slice(0, 240),
		reference: opt(o.reference).slice(0, 80),
		source: o.source === "offline" ? "offline" : "telephone"
	};
}).handler(createDeskBooking_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	await sweep(sql);
	if (data.reference && data.reference.length < 4) throw new Error("A paid desk booking needs a reference of at least 4 characters.");
	return reserve(sql, {
		actor: context.userId,
		guestName: data.guestName,
		guestPhone: data.guestPhone,
		guestEmail: data.guestEmail,
		guestLicence: "",
		source: data.source,
		model: str(data.slug, "Car"),
		location: str(data.location, "Desk"),
		returnLocation: data.returnLocation || data.location,
		pickup: when(data.pickup, "Pickup"),
		returnAt: when(data.returnAt, "Return"),
		kmPlan: data.kmPlan,
		fuelPlan: data.fuelPlan,
		fulfillment: data.fulfillment,
		deliveryAddress: data.deliveryAddress,
		coupon: data.coupon,
		idempotencyKey: "",
		confirmedReference: data.reference
	});
});
var opsCancel_createServerFn_handler = createServerRpc({
	id: "82a30ae7e39786cdc704660c72e4c4afa3f68850fbfae519950a8cf0a5cdee53",
	name: "opsCancel",
	filename: "src/lib/jpr/api.ts"
}, (opts) => opsCancel.__executeServer(opts));
var opsCancel = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Booking")).handler(opsCancel_createServerFn_handler, async ({ context, data: id }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	return cancelBooking(sql, await loadBooking(sql, id), context.userId);
});
var savePolicies_createServerFn_handler = createServerRpc({
	id: "29276a423b91b321cd41d9b9fc9dbafa5d66a05b0ef1796b15cf78ea313d5ae2",
	name: "savePolicies",
	filename: "src/lib/jpr/api.ts"
}, (opts) => savePolicies.__executeServer(opts));
var savePolicies = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => asPolicy(value)).handler(savePolicies_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	if (data.gst_pct < 0 || data.gst_pct > 40) throw new Error("GST percent looks wrong.");
	if (data.cancel_fee_pct > 100 || data.cancel_fee_pct_after_start > 100) throw new Error("Cancellation percent looks wrong.");
	await sql`insert into business_config (key, value) values ('policies', ${JSON.stringify(data)}::jsonb)
      on conflict (key) do update set value = excluded.value, updated_at = now()`;
	await audit(sql, context.userId, "policy.save", "config", "policies", data);
	return { ok: true };
});
var saveSeason_createServerFn_handler = createServerRpc({
	id: "1bd847813842d48a3eaa71831176fdc97eda307d72394e9c09ec4709bc4e5238",
	name: "saveSeason",
	filename: "src/lib/jpr/api.ts"
}, (opts) => saveSeason.__executeServer(opts));
var saveSeason = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const pct = Number(o.surchargePct);
	if (!Number.isInteger(pct) || pct < 0 || pct > 100) throw new Error("Season percent looks wrong.");
	return {
		id: opt(o.id) || crypto.randomUUID(),
		name: str(o.name, "Name").slice(0, 60),
		starts: str(o.starts, "Start"),
		ends: str(o.ends, "End"),
		pct,
		active: o.active !== false
	};
}).handler(saveSeason_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	await sql`insert into seasons (id, name, starts_on, ends_on, surcharge_pct, active)
      values (${data.id}, ${data.name}, ${data.starts}::date, ${data.ends}::date, ${data.pct}, ${data.active})
      on conflict (id) do update set name = excluded.name, starts_on = excluded.starts_on, ends_on = excluded.ends_on,
        surcharge_pct = excluded.surcharge_pct, active = excluded.active`;
	await audit(sql, context.userId, "season.save", "season", data.id, data);
	return { ok: true };
});
var saveCoupon_createServerFn_handler = createServerRpc({
	id: "828171567614c7a32a67244fce24b2105c7d58fa6d226b883dfb143431a55a37",
	name: "saveCoupon",
	filename: "src/lib/jpr/api.ts"
}, (opts) => saveCoupon.__executeServer(opts));
var saveCoupon = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const kind = o.kind === "flat" ? "flat" : "percent";
	const amount = Number(o.amount);
	if (!Number.isInteger(amount) || amount <= 0) throw new Error("Coupon amount looks wrong.");
	if (kind === "percent" && amount > 80) throw new Error("Keep a percent coupon at 80 or below.");
	return {
		code: str(o.code, "Code").toUpperCase().slice(0, 20),
		label: str(o.label, "Label").slice(0, 80),
		kind,
		amount,
		minDays: Math.max(1, Number(o.minDays) || 1),
		maxUses: o.maxUses === "" || o.maxUses == null ? null : Number(o.maxUses),
		active: o.active !== false
	};
}).handler(saveCoupon_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	await sql`insert into coupons (code, label, kind, amount, min_days, max_uses, active)
      values (${data.code}, ${data.label}, ${data.kind}, ${data.amount}, ${data.minDays}, ${data.maxUses}, ${data.active})
      on conflict (code) do update set label = excluded.label, kind = excluded.kind, amount = excluded.amount,
        min_days = excluded.min_days, max_uses = excluded.max_uses, active = excluded.active`;
	await audit(sql, context.userId, "coupon.save", "coupon", data.code, data);
	return { ok: true };
});
var saveLocation_createServerFn_handler = createServerRpc({
	id: "702aecbb5b55251e67bf0e210e3d93510950229d51ea403a75716de4f0c2d4e1",
	name: "saveLocation",
	filename: "src/lib/jpr/api.ts"
}, (opts) => saveLocation.__executeServer(opts));
var saveLocation = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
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
		active: o.active !== false
	};
}).handler(saveLocation_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const policy = await loadPolicy(sql);
	const computedFee = data.isHub ? 0 : data.distanceKm > 0 ? data.distanceKm * policy.delivery_rate_per_km_paise : data.deliveryFeePaise;
	await sql`insert into locations (id, city, name, address, lat, lng, delivery_fee_paise, operating_open, operating_close, active, is_hub, distance_km, transit_hours)
      values (${data.id}, ${data.city}, ${data.name}, ${data.address}, ${data.lat}, ${data.lng}, ${computedFee}, ${data.open}, ${data.close}, ${data.active}, ${data.isHub}, ${data.distanceKm}, ${data.transitHours})
      on conflict (id) do update set city=excluded.city, name=excluded.name, address=excluded.address, lat=excluded.lat, lng=excluded.lng,
        delivery_fee_paise=excluded.delivery_fee_paise, operating_open=excluded.operating_open, operating_close=excluded.operating_close,
        active=excluded.active, is_hub=excluded.is_hub, distance_km=excluded.distance_km, transit_hours=excluded.transit_hours`;
	await audit(sql, context.userId, "location.save", "location", data.id, data);
	return { ok: true };
});
var opsCatalog_createServerFn_handler = createServerRpc({
	id: "fcb624dd4362e246ff0f3354e137d43f9d5c95a6a1b0e56c5dedf89cc4be4300",
	name: "opsCatalog",
	filename: "src/lib/jpr/api.ts"
}, (opts) => opsCatalog.__executeServer(opts));
var opsCatalog = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(opsCatalog_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const policy = await loadPolicy(sql);
	const seasons = await sql`select id, name, starts_on::text as starts_on, ends_on::text as ends_on, surcharge_pct, active from seasons order by starts_on`;
	const coupons = await sql`select code, label, kind, amount, min_days, max_uses, used_count, active from coupons order by code`;
	const locations = await sql`
      select id, city, name, address, lat, lng, delivery_fee_paise, operating_open, operating_close, active, is_hub, distance_km, transit_hours
      from locations order by is_hub desc, distance_km asc, city, name
    `;
	const invite = await sql`select value from business_config where key = 'ops_invite_hash'`;
	const models = await sql`select slug, name from models where active = true order by name`;
	const inviteConfigured = typeof invite[0]?.value === "string" && invite[0].value.length > 0;
	const { getRazorpayPublicConfig } = await import("./gateway.server-DHvqdPhW.mjs").then((n) => n.t);
	const { getSmsPublicConfig } = await import("./otp.server-Dxshv5bu.mjs");
	const { getNotificationPublicConfig } = await import("./notifications.server-Ome8FtC8.mjs");
	const [razorpay, sms, notifications] = await Promise.all([
		getRazorpayPublicConfig(sql),
		getSmsPublicConfig(sql),
		getNotificationPublicConfig(sql)
	]);
	return {
		policy,
		seasons,
		coupons,
		locations,
		models,
		inviteConfigured,
		razorpay,
		sms,
		notifications
	};
});
var saveRazorpayConfig_createServerFn_handler = createServerRpc({
	id: "9a54a76cb05cc4194ae4fcf8e40c221e9e3f40e8d803fb42b6d8347c4e1b60ca",
	name: "saveRazorpayConfig",
	filename: "src/lib/jpr/api.ts"
}, (opts) => saveRazorpayConfig.__executeServer(opts));
var saveRazorpayConfig = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		enabled: Boolean(o.enabled),
		keyId: opt(o.keyId).slice(0, 100),
		keySecret: opt(o.keySecret).slice(0, 160),
		webhookSecret: opt(o.webhookSecret).slice(0, 160)
	};
}).handler(saveRazorpayConfig_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const { loadRazorpayConfig, getRazorpayPublicConfig } = await import("./gateway.server-DHvqdPhW.mjs").then((n) => n.t);
	const current = await loadRazorpayConfig(sql);
	const nextKeyId = data.keyId || current.keyId;
	const nextKeySecret = data.keySecret || current.keySecret;
	const nextWebhookSecret = data.webhookSecret || current.webhookSecret;
	if (data.enabled && (!nextKeyId || !nextKeySecret)) throw new Error("Enter both Razorpay Key ID and Key Secret to enable live online payments.");
	const payload = {
		enabled: data.enabled,
		keyId: data.enabled ? nextKeyId : data.keyId,
		keySecret: nextKeySecret,
		webhookSecret: nextWebhookSecret
	};
	await sql`
      insert into business_config (key, value)
      values ('razorpay_settings', ${JSON.stringify(payload)}::jsonb)
      on conflict (key) do update set value = excluded.value, updated_at = now()
    `;
	await audit(sql, context.userId, "payments.razorpay_config", "config", "razorpay_settings", {
		enabled: payload.enabled,
		hasKeyId: Boolean(payload.keyId),
		hasKeySecret: Boolean(payload.keySecret),
		hasWebhookSecret: Boolean(payload.webhookSecret)
	});
	return getRazorpayPublicConfig(sql);
});
var saveSmsConfig_createServerFn_handler = createServerRpc({
	id: "b4386d359bd6b50c179a0bdc76bdc95464bf16715ebc44b7792ef380880ee200",
	name: "saveSmsConfig",
	filename: "src/lib/jpr/api.ts"
}, (opts) => saveSmsConfig.__executeServer(opts));
var saveSmsConfig = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		provider: o.provider === "msg91" || o.provider === "twilio" ? o.provider : "disabled",
		msg91AuthKey: opt(o.msg91AuthKey).slice(0, 160),
		msg91TemplateId: opt(o.msg91TemplateId).slice(0, 120),
		twilioAccountSid: opt(o.twilioAccountSid).slice(0, 120),
		twilioAuthToken: opt(o.twilioAuthToken).slice(0, 160),
		twilioFromNumber: opt(o.twilioFromNumber).slice(0, 30)
	};
}).handler(saveSmsConfig_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const { loadSmsConfig, getSmsPublicConfig } = await import("./otp.server-Dxshv5bu.mjs");
	const current = await loadSmsConfig(sql);
	const payload = {
		provider: data.provider,
		msg91AuthKey: data.msg91AuthKey || current.msg91AuthKey,
		msg91TemplateId: data.msg91TemplateId || current.msg91TemplateId,
		twilioAccountSid: data.twilioAccountSid || current.twilioAccountSid,
		twilioAuthToken: data.twilioAuthToken || current.twilioAuthToken,
		twilioFromNumber: data.twilioFromNumber || current.twilioFromNumber
	};
	if (payload.provider === "msg91" && (!payload.msg91AuthKey || !payload.msg91TemplateId)) throw new Error("Enter both MSG91 Auth Key and DLT Template ID.");
	if (payload.provider === "twilio" && (!payload.twilioAccountSid || !payload.twilioAuthToken || !payload.twilioFromNumber)) throw new Error("Enter Twilio Account SID, Auth Token, and From Number.");
	await sql`
      insert into business_config (key, value)
      values ('sms_settings', ${JSON.stringify(payload)}::jsonb)
      on conflict (key) do update set value = excluded.value, updated_at = now()
    `;
	await audit(sql, context.userId, "sms.config", "config", "sms_settings", { provider: payload.provider });
	return getSmsPublicConfig(sql);
});
var saveNotificationConfig_createServerFn_handler = createServerRpc({
	id: "15076c3ab445d8360d688a76455b825bea544a9077ef451dd548f0f6924bc9b8",
	name: "saveNotificationConfig",
	filename: "src/lib/jpr/api.ts"
}, (opts) => saveNotificationConfig.__executeServer(opts));
var saveNotificationConfig = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	return {
		provider: o.provider === "resend" ? "resend" : "disabled",
		resendApiKey: opt(o.resendApiKey).slice(0, 200),
		fromEmail: opt(o.fromEmail).slice(0, 120),
		adminEmail: opt(o.adminEmail).toLowerCase().slice(0, 120),
		adminPhone: opt(o.adminPhone).slice(0, 24)
	};
}).handler(saveNotificationConfig_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const { loadNotificationConfig, getNotificationPublicConfig } = await import("./notifications.server-Ome8FtC8.mjs");
	const current = await loadNotificationConfig(sql);
	const payload = {
		provider: data.provider,
		resendApiKey: data.resendApiKey || current.resendApiKey,
		fromEmail: data.fromEmail || current.fromEmail,
		adminEmail: data.adminEmail,
		adminPhone: data.adminPhone
	};
	if (payload.provider === "resend" && (!payload.resendApiKey || !payload.fromEmail)) throw new Error("Enter both Resend API Key and verified From Email address.");
	await sql`
      insert into business_config (key, value)
      values ('notification_settings', ${JSON.stringify(payload)}::jsonb)
      on conflict (key) do update set value = excluded.value, updated_at = now()
    `;
	await audit(sql, context.userId, "notifications.config", "config", "notification_settings", { provider: payload.provider });
	return getNotificationPublicConfig(sql);
});
var setInvite_createServerFn_handler = createServerRpc({
	id: "5b27fac2e05c3580219e640dc199f7e072d9fdecaa5b497df9697ccb3a2f5542",
	name: "setInvite",
	filename: "src/lib/jpr/api.ts"
}, (opts) => setInvite.__executeServer(opts));
var setInvite = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const code = str(obj(value).code, "Invite code");
	if (code.length < 10) throw new Error("Invite code must be at least 10 characters.");
	return code.slice(0, 64);
}).handler(setInvite_createServerFn_handler, async ({ context, data: code }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const { hashInviteCode } = await import("./admin-onboarding.server-xPYeObp_.mjs");
	const hash = hashInviteCode(code);
	await sql`insert into business_config (key, value) values ('ops_invite_hash', ${JSON.stringify(hash)}::jsonb)
      on conflict (key) do update set value = excluded.value, updated_at = now()`;
	await sql`delete from business_config where key = 'ops_invite'`;
	await audit(sql, context.userId, "ops.invite_rotate", "config", "ops_invite_hash", {});
	return { ok: true };
});
var setUserRole_createServerFn_handler = createServerRpc({
	id: "841edf036568e555339e5803c1e177762f0a7f95bb278abfc4bd1966ae05809e",
	name: "setUserRole",
	filename: "src/lib/jpr/api.ts"
}, (opts) => setUserRole.__executeServer(opts));
var setUserRole = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const role = o.role === "admin" ? "admin" : o.role === "customer" ? "customer" : "";
	if (!role) throw new Error("Invalid role.");
	return {
		userId: str(o.userId, "User"),
		role
	};
}).handler(setUserRole_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const target = await sql`select user_id, role from profiles where user_id = ${data.userId}`;
	if (!target[0]) throw new Error("User not found.");
	if (target[0].role === "admin" && data.role === "customer") {
		if (num((await sql`select count(*)::int as n from profiles where role = 'admin'`)[0]?.n) <= 1) throw new Error("Cannot remove the last administrator.");
	}
	await sql`update profiles set role = ${data.role} where user_id = ${data.userId}`;
	await audit(sql, context.userId, "ops.role_change", "profile", data.userId, { role: data.role });
	return { ok: true };
});
var opsCustomers_createServerFn_handler = createServerRpc({
	id: "087adbd5558097d93786b317c08925a247947fbd2d5d8ec042c134d32f7b2d79",
	name: "opsCustomers",
	filename: "src/lib/jpr/api.ts"
}, (opts) => opsCustomers.__executeServer(opts));
var opsCustomers = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(opsCustomers_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const customers = await sql`
      select coalesce(guest_phone, '') as guest_phone,
             max(coalesce(guest_name, 'Customer')) as guest_name,
             max(coalesce(guest_email, '')) as guest_email,
             count(*)::int as trips,
             max(pickup_at) as last_pickup
        from bookings
       where coalesce(guest_phone, '') <> ''
       group by guest_phone
       order by max(pickup_at) desc
       limit 100
    `;
	const admins = await sql`
      select user_id, display_name, email, role from profiles order by created_at desc limit 50
    `;
	const queue = await sql`
      select d.id, d.booking_id, d.kind, d.filename, d.status, b.public_code
      from documents d join bookings b on b.id = d.booking_id
      where d.status = 'pending' order by d.created_at limit 40
    `;
	return {
		customers: customers.map((c) => ({
			guest_phone: c.guest_phone,
			guest_name: c.guest_name,
			guest_email: c.guest_email,
			trips: c.trips,
			lastPickup: stamp(c.last_pickup)
		})),
		admins,
		queue
	};
});
var readDocument_createServerFn_handler = createServerRpc({
	id: "da566a70255ccde075acde4160414c0c4b795da491be2c6db43f2b6d85b114e0",
	name: "readDocument",
	filename: "src/lib/jpr/api.ts"
}, (opts) => readDocument.__executeServer(opts));
var readDocument = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => str(obj(value).id, "Document")).handler(readDocument_createServerFn_handler, async ({ context, data: id }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const doc = (await sql`
      select mime, filename, encode(bytes, 'base64') as base64 from documents where id = ${id}
    `)[0];
	if (!doc) throw new Error("Document not found.");
	return {
		mime: doc.mime,
		filename: doc.filename,
		base64: doc.base64
	};
});
var opsSupport_createServerFn_handler = createServerRpc({
	id: "e548ebcd9a8ec44c56c95dc9a9c17d38fd3eae32242f568961e0e1b2d3b61c4a",
	name: "opsSupport",
	filename: "src/lib/jpr/api.ts"
}, (opts) => opsSupport.__executeServer(opts));
var opsSupport = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(opsSupport_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	return (await sql`
      select id, category, message, status, reply,
             coalesce(contact_name, '') as contact_name,
             coalesce(contact_phone, '') as contact_phone,
             coalesce(contact_email, '') as contact_email,
             coalesce(booking_code, '') as booking_code,
             created_at
      from support_requests order by created_at desc limit 60
    `).map((r) => ({
		id: r.id,
		category: r.category,
		message: r.message,
		status: r.status,
		reply: r.reply,
		contact_name: r.contact_name,
		contact_phone: r.contact_phone,
		contact_email: r.contact_email,
		booking_code: r.booking_code,
		at: stamp(r.created_at)
	}));
});
var replySupport_createServerFn_handler = createServerRpc({
	id: "b52cec91db6a8c97d6a311ced26810a5e0231ac3ee5b6116b03a53dcfbd1b5db",
	name: "replySupport",
	filename: "src/lib/jpr/api.ts"
}, (opts) => replySupport.__executeServer(opts));
var replySupport = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => {
	const o = obj(value);
	const status = o.status === "resolved" ? "resolved" : o.status === "in_progress" ? "in_progress" : "open";
	return {
		id: str(o.id, "Request"),
		reply: str(o.reply, "Reply").slice(0, 800),
		status
	};
}).handler(replySupport_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	await sql`update support_requests set reply = ${data.reply}, status = ${data.status}, updated_at = now() where id = ${data.id}`;
	return { ok: true };
});
var exportLedger_createServerFn_handler = createServerRpc({
	id: "0edb17d8baa316d764ec4fda886e640596bb8fc98f9793f0c81560807f4bb44f",
	name: "exportLedger",
	filename: "src/lib/jpr/api.ts"
}, (opts) => exportLedger.__executeServer(opts));
var exportLedger = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((value) => ({
	from: str(obj(value).from, "From"),
	to: str(obj(value).to, "To")
})).handler(exportLedger_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await owned(sql, context.userId);
	const bookings = await sql`
      select b.public_code, b.status, b.source,
             coalesce(nullif(b.guest_name, ''), 'Guest') as customer_name,
             m.name as model_name, v.registration, l.city,
             b.pickup_at, b.return_at,
             coalesce((b.quote->>'rentTotalPaise')::int, 0) as rent,
             coalesce((b.quote->>'gstPaise')::int, 0) as gst,
             coalesce((b.quote->>'depositPaise')::int, 0) as deposit
      from bookings b
      join models m on m.slug = b.model_slug
      join locations l on l.id = b.location_id
      left join vehicles v on v.id = b.vehicle_id
      where b.pickup_at >= ${data.from}::timestamptz and b.pickup_at < ${data.to}::timestamptz
      order by b.pickup_at
    `;
	const payments = await sql`
      select b.public_code, py.kind, py.status, py.gateway, py.reference, py.amount_paise, py.created_at
      from payments py join bookings b on b.id = py.booking_id
      where py.created_at >= ${data.from}::timestamptz and py.created_at < ${data.to}::timestamptz
      order by py.created_at
    `;
	const refunds = await sql`
      select b.public_code, r.status, r.reason, r.amount_paise, r.created_at
      from refunds r join bookings b on b.id = r.booking_id
      where r.created_at >= ${data.from}::timestamptz and r.created_at < ${data.to}::timestamptz
      order by r.created_at
    `;
	const fleet = await sql`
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
	const { buildLedgerWorkbook } = await import("./reports.server-SmVCnCMX.mjs");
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
			deposit_paise: num(b.deposit)
		})),
		payments: payments.map((p) => ({
			public_code: p.public_code,
			kind: p.kind,
			status: p.status,
			gateway: p.gateway,
			reference: p.reference,
			amount_paise: num(p.amount_paise),
			created_at: stamp(p.created_at) ?? ""
		})),
		refunds: refunds.map((r) => ({
			public_code: r.public_code,
			status: r.status,
			reason: r.reason,
			amount_paise: num(r.amount_paise),
			created_at: stamp(r.created_at) ?? ""
		})),
		fleet: fleet.map((v) => ({
			registration: v.registration,
			model_name: v.model_name,
			city: v.city,
			status: v.status,
			odometer_km: num(v.odometer_km),
			insurance_expires: v.insurance_expires,
			puc_expires: v.puc_expires,
			trips_in_range: num(v.trips_in_range)
		}))
	});
});
export { addMaintenance_createServerFn_handler, addModelImageUrl_createServerFn_handler, addVehicle_createServerFn_handler, approveOutstationBooking_createServerFn_handler, bootstrapAdmin_createServerFn_handler, cancelGuestBooking_createServerFn_handler, capturePayment_createServerFn_handler, claimDesk_createServerFn_handler, confirmHandover_createServerFn_handler, confirmSettlementPayment_createServerFn_handler, createDeskBooking_createServerFn_handler, createGuestReservation_createServerFn_handler, createPaymentOrder_createServerFn_handler, createSupport_createServerFn_handler, decideExtension_createServerFn_handler, deleteModelImage_createServerFn_handler, deskHandover_createServerFn_handler, exportLedger_createServerFn_handler, failPayment_createServerFn_handler, finishMaintenance_createServerFn_handler, getAdminAuthStatus_createServerFn_handler, getCar_createServerFn_handler, getGuestBooking_createServerFn_handler, getHome_createServerFn_handler, getOpsAccess_createServerFn_handler, getPolicies_createServerFn_handler, markPreparing_createServerFn_handler, markRefund_createServerFn_handler, opsBooking_createServerFn_handler, opsBookings_createServerFn_handler, opsCancel_createServerFn_handler, opsCatalog_createServerFn_handler, opsCustomers_createServerFn_handler, opsFleet_createServerFn_handler, opsOverview_createServerFn_handler, opsSupport_createServerFn_handler, readDocument_createServerFn_handler, readInspectionPhotoGuest_createServerFn_handler, readInspectionPhoto_createServerFn_handler, reassignVehicle_createServerFn_handler, recordChallan_createServerFn_handler, recordHandover_createServerFn_handler, recordReturn_createServerFn_handler, reopenPayment_createServerFn_handler, replySupport_createServerFn_handler, requestExtension_createServerFn_handler, requestReturn_createServerFn_handler, reviewDocument_createServerFn_handler, saveCoupon_createServerFn_handler, saveLocation_createServerFn_handler, saveModel_createServerFn_handler, saveNotificationConfig_createServerFn_handler, savePolicies_createServerFn_handler, savePrices_createServerFn_handler, saveRazorpayConfig_createServerFn_handler, saveSeason_createServerFn_handler, saveSmsConfig_createServerFn_handler, searchFleet_createServerFn_handler, sendBookingOtp_createServerFn_handler, sendLookupOtp_createServerFn_handler, setInvite_createServerFn_handler, setUserRole_createServerFn_handler, setVehicleStatus_createServerFn_handler, settleBooking_createServerFn_handler, submitPaymentReference_createServerFn_handler, uploadAccidentPhoto_createServerFn_handler, uploadDocument_createServerFn_handler, uploadModelImage_createServerFn_handler, verifyBookingOtp_createServerFn_handler, verifyLookupOtp_createServerFn_handler, verifyRazorpayPayment_createServerFn_handler };
