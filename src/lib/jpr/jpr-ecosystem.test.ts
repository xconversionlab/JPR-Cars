import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { computeQuote, settlementAmounts, type Policy, type PriceRow } from "./engine.ts";
import { buildLedgerWorkbook, safeCsvRow, safeSpreadsheetCell } from "./reports.server.ts";
import { isSafeImageUrl, validateVehicleImageUpload } from "./storage.server.ts";
import { hashOtp, normalizeIndianPhone, safeEqualHex } from "./otp.server.ts";

const BASE_POLICY: Policy = {
  gst_pct: 18,
  free_cancel_hours: 24,
  cancel_fee_pct: 25,
  cancel_fee_pct_after_start: 100,
  late_per_hour_paise: 30000,
  fuel_short_per_10pct_paise: 40000,
  fuel_service_fee_paise: 50000,
  delivery_rate_per_km_paise: 1500,
  default_deposit_paise: 300000,
  speed_limit_kmh: 125,
  speed_tier1_max_kmh: 135,
  speed_tier1_fee_paise: 100000,
  speed_tier2_fee_paise: 250000,
  cleaning_fee_paise: 150000,
  reservation_hold_minutes: 30,
  payment_hold_hours: 4,
  max_days: 30,
  support_phone: "",
  support_email: "",
  legal_name: "JPR Cars",
  operator: "XConversionLab",
  hub_address: "Coimbatore",
  terms_version: "2027-v1",
  currency: "INR",
};

const BASE_PRICE: PriceRow = {
  hourly_paise: 18000,
  daily_paise: 250000,
  weekly_paise: 1500000,
  monthly_paise: 5200000,
  included_km_per_day: 300,
  extra_km_paise: 800,
  unlimited_per_day_paise: 0,
  fuel_inclusive_per_day_paise: 0,
  weekend_surcharge_pct: 0,
  min_hours: 24,
};

test("hub pickup quote is free of delivery charges with 18% GST excluding deposit", () => {
  const quote = computeQuote({
    pickup: new Date("2027-01-10T04:30:00.000Z"), // 10:00 IST
    returnAt: new Date("2027-01-11T04:30:00.000Z"), // 10:00 IST (+24h)
    price: BASE_PRICE,
    depositPaise: 300000,
    deliveryFeePaise: 0,
    isHub: true,
    distanceKm: 0,
    transitHours: 0,
    fulfillment: "self",
    kmPlan: "fixed",
    fuelPlan: "exclusive",
    policy: BASE_POLICY,
    seasons: [],
    coupon: null,
    open: "06:00",
    close: "22:00",
  });
  assert.equal(quote.billingDays, 1);
  assert.equal(quote.includedKm, 300);
  assert.equal(quote.extraKmPaise, 800);
  assert.equal(quote.taxablePaise, 250000);
  assert.equal(quote.gstPaise, 45000); // 18% of ₹2,500 only (not deposit)
  assert.equal(quote.depositPaise, 300000);
  assert.equal(quote.payableNowPaise, 250000 + 45000 + 300000);
  assert.equal(quote.lines.some((l) => l.code === "delivery" || l.code === "collection"), false);
});

test("outstation delivery charges ₹15/km each way (out and back) plus 18% GST", () => {
  const quote = computeQuote({
    pickup: new Date("2027-01-10T04:30:00.000Z"),
    returnAt: new Date("2027-01-11T04:30:00.000Z"),
    price: BASE_PRICE,
    depositPaise: 300000,
    deliveryFeePaise: 0,
    isHub: false,
    distanceKm: 500, // Chennai basis
    transitHours: 9,
    fulfillment: "doorstep",
    kmPlan: "fixed",
    fuelPlan: "exclusive",
    policy: BASE_POLICY,
    seasons: [],
    coupon: null,
    open: "06:00",
    close: "22:00",
  });
  const deliveryLine = quote.lines.find((l) => l.code === "delivery");
  const collectionLine = quote.lines.find((l) => l.code === "collection");
  assert.equal(deliveryLine?.paise, 750000); // ₹7,500 out
  assert.equal(collectionLine?.paise, 750000); // ₹7,500 back
  assert.equal(quote.taxablePaise, 250000 + 750000 + 750000);
  assert.equal(quote.gstPaise, Math.round(1750000 * 0.18));
});

test("separate pickup (hub) and return (outstation) legs price independently", () => {
  const quote = computeQuote({
    pickup: new Date("2027-01-10T04:30:00.000Z"),
    returnAt: new Date("2027-01-11T04:30:00.000Z"),
    price: BASE_PRICE,
    depositPaise: 300000,
    deliveryFeePaise: 0,
    isHub: true,
    distanceKm: 0,
    transitHours: 0,
    returnIsHub: false,
    returnDistanceKm: 360, // Bengaluru basis
    returnTransitHours: 6,
    returnDeliveryFeePaise: 0,
    fulfillment: "doorstep",
    kmPlan: "fixed",
    fuelPlan: "exclusive",
    policy: BASE_POLICY,
    seasons: [],
    coupon: null,
    open: "06:00",
    close: "22:00",
  });
  assert.equal(quote.lines.find((l) => l.code === "delivery"), undefined);
  assert.equal(quote.lines.find((l) => l.code === "collection")?.paise, 540000);
});

test("OTP phone normalization and salted HMAC comparison work cleanly", () => {
  assert.equal(normalizeIndianPhone("98765 43210"), "+919876543210");
  assert.equal(normalizeIndianPhone("+91-9876543210"), "+919876543210");
  assert.equal(normalizeIndianPhone("09876543210"), "+919876543210");
  assert.throws(() => normalizeIndianPhone("12345"), /valid 10-digit/);

  const h1 = hashOtp("482913", "salt-a");
  const h2 = hashOtp("482913", "salt-a");
  const h3 = hashOtp("482913", "salt-b");
  assert.equal(safeEqualHex(h1, h2), true);
  assert.equal(safeEqualHex(h1, h3), false);
});

test("settlement computes extra km, fuel refill + ₹500 fee, speed tiers, cleaning, damage downtime, challan", () => {
  const quote = computeQuote({
    pickup: new Date("2027-01-10T04:30:00.000Z"),
    returnAt: new Date("2027-01-11T04:30:00.000Z"),
    price: BASE_PRICE,
    depositPaise: 300000,
    deliveryFeePaise: 0,
    isHub: true,
    distanceKm: 0,
    transitHours: 0,
    fulfillment: "self",
    kmPlan: "fixed",
    fuelPlan: "exclusive",
    policy: BASE_POLICY,
    seasons: [],
    coupon: null,
    open: "06:00",
    close: "22:00",
  });
  const res = settlementAmounts({
    quote,
    dailyPaise: 250000,
    scheduledReturn: new Date("2027-01-11T04:30:00.000Z"),
    actualReturn: new Date("2027-01-11T04:30:00.000Z"),
    startOdometer: 10000,
    endOdometer: 10350, // 50 extra km -> ₹400
    startFuel: 80,
    endFuel: 50,
    fuelRefillPaise: 120000, // ₹1,200 + ₹500 fee
    fastagPaise: 35000,
    overspeed126Count: 1, // ₹1,000
    overspeed136Count: 1, // ₹2,500
    dirtyReturned: true, // ₹1,500
    cleaningPaise: 0,
    damagePaise: 200000,
    downtimeDays: 1, // ₹2,500
    challanPaise: 50000,
    otherPaise: 0,
    policy: BASE_POLICY,
  });
  assert.equal(res.extraKm, 50);
  assert.equal(res.extraKmPaise, 40000);
  assert.equal(res.fuelServiceFeePaise, 50000);
  assert.equal(res.fuelPaise, 170000);
  assert.equal(res.overspeedPaise, 350000);
  assert.equal(res.cleaningPaise, 150000);
  assert.equal(res.downtimePaise, 250000);
  assert.equal(res.refundPaise, 0);
  assert.equal(res.balanceDuePaise, res.charges - 300000);
});

test("spreadsheet neutralization prevents formula injection and emits valid XLSX zip bytes", async () => {
  assert.equal(safeSpreadsheetCell("=SUM(A1:A2)"), "'=SUM(A1:A2)");
  assert.equal(safeSpreadsheetCell("+cmd|'/C calc'!A0"), "'+cmd|'/C calc'!A0");
  assert.equal(safeSpreadsheetCell("@HYPERLINK"), "'@HYPERLINK");
  assert.equal(safeSpreadsheetCell(1250), 1250);
  const csv = safeCsvRow(["=EVIL", 'hello "world"']);
  assert.equal(csv, '"\'=EVIL","hello ""world"""');

  const wb = await buildLedgerWorkbook({
    from: "2026-12-01T00:00:00.000Z",
    to: "2027-01-01T00:00:00.000Z",
    bookings: [
      {
        public_code: "JPR-2612-ABCD",
        status: "completed",
        source: "web",
        customer_name: "=Alice",
        model_name: "Innova Crysta",
        registration: "TN38AB1234",
        city: "Coimbatore",
        pickup_at: "2026-12-10T04:30:00.000Z",
        return_at: "2026-12-11T04:30:00.000Z",
        rent_paise: 295000,
        gst_paise: 45000,
        deposit_paise: 300000,
      },
    ],
    payments: [],
    refunds: [],
    fleet: [],
  });
  const bytes = Buffer.from(wb.xlsxBase64, "base64");
  assert.equal(bytes[0], 0x50); // 'P'
  assert.equal(bytes[1], 0x4b); // 'K'
  assert.ok(bytes.length > 1000);
  assert.ok(wb.csv.includes("\"'=Alice\""));
});

test("image URL validator and PostgreSQL upload magic-byte check reject unsafe inputs", () => {
  assert.equal(isSafeImageUrl("https://cdn.example.com/car.jpg"), true);
  assert.equal(isSafeImageUrl("/images/hero-showroom.jpg"), true);
  assert.equal(isSafeImageUrl("/api/images/abc-123"), true);
  assert.equal(isSafeImageUrl("javascript:alert(1)"), false);
  assert.equal(isSafeImageUrl("data:image/svg+xml;base64,abc"), false);
  assert.equal(isSafeImageUrl("//evil.example.com/x.jpg"), false);

  // Valid JPEG magic header + padding (>32 bytes)
  const fakeJpeg = Buffer.alloc(64, 0);
  fakeJpeg[0] = 0xff;
  fakeJpeg[1] = 0xd8;
  fakeJpeg[2] = 0xff;
  const ok = validateVehicleImageUpload({ mime: "image/jpeg", base64: fakeJpeg.toString("base64") });
  assert.equal(ok.mime, "image/jpeg");
  assert.equal(ok.sizeBytes, 64);

  // Reject HTML/script spoofed as PNG
  const spoof = Buffer.from("<html><script>alert(1)</script></html>123456");
  assert.throws(() => {
    validateVehicleImageUpload({ mime: "image/png", base64: spoof.toString("base64") });
  }, /not a valid/);
});

test("migrations 0001-0011 leave only Coimbatore hub + policies, disable external providers by default, allow challan payments, and guard overlapping awaiting_approval bookings", async () => {
  const db = new PGlite();
  const dir = path.resolve("migrations");
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  assert.ok(files.includes("0008_clean_hub_and_policies_only.sql"));
  assert.ok(files.includes("0009_postgres_vehicle_images.sql"));
  assert.ok(files.includes("0010_guest_booking_otp_payments.sql"));
  assert.ok(files.includes("0011_coimbatore_only_hub.sql"));
  for (const file of files) {
    const sql = fs.readFileSync(path.join(dir, file), "utf8");
    await db.exec(sql);
  }

  const rzp = await db.query<{ value: { enabled: boolean; keyId: string; keySecret: string; webhookSecret: string } }>(
    "select value from business_config where key = 'razorpay_settings'",
  );
  assert.equal(rzp.rows[0].value.enabled, false);
  assert.equal(rzp.rows[0].value.keyId, "");
  assert.equal(rzp.rows[0].value.keySecret, "");
  assert.equal(rzp.rows[0].value.webhookSecret, "");

  const sms = await db.query<{ value: { provider: string } }>(
    "select value from business_config where key = 'sms_settings'",
  );
  assert.equal(sms.rows[0].value.provider, "disabled");

  const notif = await db.query<{ value: { provider: string } }>(
    "select value from business_config where key = 'notification_settings'",
  );
  assert.equal(notif.rows[0].value.provider, "disabled");

  for (const table of ["otp_challenges", "otp_verifications", "notification_log"]) {
    const c = await db.query<{ n: number }>(`select count(*)::int as n from ${table}`);
    assert.equal(c.rows[0].n, 0);
  }

  // Confirm PostgreSQL bytea round-trip for optimized vehicle image
  const jpeg = Buffer.alloc(48, 0xaa);
  jpeg[0] = 0xff;
  jpeg[1] = 0xd8;
  jpeg[2] = 0xff;
  await db.exec(`
    insert into models (slug, name, category, transmission, fuel, seats, blurb, features, hero_image, deposit_paise, active)
    values ('img-car', 'Img Car', 'sedan', 'manual', 'petrol', 5, '', '[]'::jsonb, '', 300000, true);
  `);
  await db.query(
    "insert into model_images (id, model_slug, url, sort, mime, bytes, size_bytes) values ('img-1', 'img-car', '/api/images/img-1', 1, 'image/jpeg', decode($1, 'base64'), $2)",
    [jpeg.toString("base64"), jpeg.length],
  );
  const storedImg = await db.query<{ mime: string; size_bytes: number }>(
    "select mime, size_bytes from model_images where id = 'img-1'",
  );
  assert.equal(storedImg.rows[0].mime, "image/jpeg");
  assert.equal(storedImg.rows[0].size_bytes, 48);
  await db.exec("delete from model_images where id = 'img-1'; delete from models where slug = 'img-car';");

  const activeLocs = await db.query<{ id: string; city: string; name: string; address: string; is_hub: boolean }>(
    "select id, city, name, address, is_hub from locations where active = true",
  );
  assert.equal(activeLocs.rows.length, 1);
  assert.equal(activeLocs.rows[0].id, "cbe-rspuram");
  assert.equal(activeLocs.rows[0].city, "Coimbatore");
  assert.equal(activeLocs.rows[0].name, "Coimbatore");
  assert.equal(activeLocs.rows[0].address, "Coimbatore");
  assert.equal(activeLocs.rows[0].is_hub, true);

  for (const table of ["models", "vehicles", "bookings", "reviews", "coupons", "seasons", "maintenance"]) {
    const c = await db.query<{ n: number }>(`select count(*)::int as n from ${table}`);
    assert.equal(c.rows[0].n, 0, `${table} should be empty after migration 0008`);
  }

  const pol = await db.query<{ value: Policy }>("select value from business_config where key = 'policies'");
  assert.equal(pol.rows[0].value.default_deposit_paise, 300000);
  assert.equal(pol.rows[0].value.delivery_rate_per_km_paise, 1500);
  assert.equal(pol.rows[0].value.fuel_service_fee_paise, 50000);
  assert.equal(pol.rows[0].value.gst_pct, 18);
  assert.equal(pol.rows[0].value.hub_address, "Coimbatore");

  // Confirm duplicate / overlapping vehicle booking guard works via jpr_guard_booking trigger
  await db.exec(`
    insert into models (slug, name, category, transmission, fuel, seats, blurb, features, hero_image, deposit_paise, active)
    values ('test-car', 'Test Car', 'suv', 'manual', 'diesel', 5, '', '[]'::jsonb, '', 300000, true);
    insert into vehicles (id, model_slug, location_id, registration, color, year, odometer_km, status)
    values ('v1', 'test-car', 'cbe-rspuram', 'TN38XX0001', 'Silver', 2026, 100, 'active');
    insert into bookings (id, public_code, source, model_slug, vehicle_id, location_id, pickup_at, return_at, block_start_at, block_end_at, fulfillment, km_plan, fuel_plan, quote, status)
    values ('b1', 'JPR-TEST-1', 'web', 'test-car', 'v1', 'cbe-rspuram',
            '2027-02-10T04:30:00Z', '2027-02-11T04:30:00Z',
            '2027-02-10T04:30:00Z', '2027-02-11T13:30:00Z',
            'self', 'fixed', 'exclusive', '{}'::jsonb, 'awaiting_approval');
  `);

  // Ensure payments.kind = 'challan' is accepted after migration 0010
  await db.exec(`
    insert into payments (id, booking_id, amount_paise, kind, status)
    values ('p-challan-1', 'b1', 50000, 'challan', 'initiated');
  `);

  await assert.rejects(
    async () => {
      await db.exec(`
        insert into bookings (id, public_code, source, model_slug, vehicle_id, location_id, pickup_at, return_at, block_start_at, block_end_at, fulfillment, km_plan, fuel_plan, quote, status)
        values ('b2', 'JPR-TEST-2', 'web', 'test-car', 'v1', 'cbe-rspuram',
                '2027-02-11T08:00:00Z', '2027-02-12T08:00:00Z',
                '2027-02-11T08:00:00Z', '2027-02-12T08:00:00Z',
                'self', 'fixed', 'exclusive', '{}'::jsonb, 'confirmed');
      `);
    },
    /vehicle_overlap/,
  );

  await db.close();
});
