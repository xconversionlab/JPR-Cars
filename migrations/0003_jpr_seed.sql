-- Fleet, desks, tariffs and opening policies. Edited later from the operations desk.

insert into business_config (key, value) values (
  'policies',
  '{
    "gst_pct": 18,
    "free_cancel_hours": 48,
    "cancel_fee_pct": 25,
    "cancel_fee_pct_after_start": 50,
    "late_per_hour_paise": 15000,
    "fuel_short_per_10pct_paise": 25000,
    "reservation_hold_minutes": 180,
    "payment_hold_hours": 12,
    "max_days": 90,
    "support_phone": "+91 44 4000 0140",
    "support_email": "desk@jprcars.example",
    "legal_name": "JPR Cars",
    "operator": "XConversionLab",
    "currency": "INR"
  }'::jsonb
) on conflict (key) do nothing;

insert into locations (id, city, name, address, lat, lng, delivery_fee_paise, operating_open, operating_close) values
  ('chn-nungambakkam', 'Chennai', 'Nungambakkam desk', '12 Khader Nawaz Khan Road, Nungambakkam, Chennai', 13.0604, 80.2425, 49900, '06:00', '22:00'),
  ('chn-omr', 'Chennai', 'OMR desk', '120 Rajiv Gandhi Salai, Sholinganallur, Chennai', 12.9010, 80.2279, 69900, '06:00', '22:00'),
  ('cbe-rspuram', 'Coimbatore', 'RS Puram desk', '48 DB Road, RS Puram, Coimbatore', 11.0168, 76.9558, 39900, '06:00', '22:00'),
  ('mdu-kknagar', 'Madurai', 'KK Nagar desk', '16 Kamarajar Salai, KK Nagar, Madurai', 9.9252, 78.1198, 39900, '06:00', '22:00')
on conflict (id) do nothing;

insert into models (slug, name, category, transmission, fuel, seats, blurb, features, hero_image, deposit_paise) values
  ('aria', 'Aria', 'hatchback', 'manual', 'petrol', 5,
    'A light hatchback for the inner city. Short wheelbase, calm steering, priced properly by the hour.',
    '["Rear camera","Bluetooth","Four airbags"]'::jsonb, '/fleet/aria.jpg', 500000),
  ('lumen', 'Lumen', 'sedan', 'automatic', 'petrol', 5,
    'A quiet automatic sedan for airport runs and full working days. The cabin stays settled on the bypass.',
    '["Rear camera","Cruise control","Six airbags"]'::jsonb, '/fleet/lumen.jpg', 700000),
  ('ridge', 'Ridge', 'suv', 'automatic', 'diesel', 5,
    'A high-riding diesel automatic for the coast road and a weekend outside the city.',
    '["Rear camera","Hill hold","Six airbags"]'::jsonb, '/fleet/ridge.jpg', 1000000),
  ('haven', 'Haven', 'muv', 'manual', 'diesel', 7,
    'Seven seats, a proper boot, and a diesel engine for family weeks. Sliding doors, not a crossover costume.',
    '["Rear camera","Three rows","Six airbags"]'::jsonb, '/fleet/haven.jpg', 800000),
  ('noir', 'Noir', 'premium', 'automatic', 'petrol', 5,
    'The evening car. A low black sedan, automatic, with a larger kilometre allowance and a higher deposit.',
    '["Leather","Adaptive cruise","Eight airbags"]'::jsonb, '/fleet/noir.jpg', 2000000),
  ('coast', 'Coast', 'suv', 'automatic', 'petrol', 5,
    'A compact petrol automatic. Easy in the marina traffic, still comfortable on the East Coast Road.',
    '["Rear camera","Phone link","Six airbags"]'::jsonb, '/fleet/coast.jpg', 800000)
on conflict (slug) do nothing;

insert into model_images (id, model_slug, url, sort) values
  ('img-aria', 'aria', '/fleet/aria.jpg', 0),
  ('img-lumen', 'lumen', '/fleet/lumen.jpg', 0),
  ('img-ridge', 'ridge', '/fleet/ridge.jpg', 0),
  ('img-haven', 'haven', '/fleet/haven.jpg', 0),
  ('img-noir', 'noir', '/fleet/noir.jpg', 0),
  ('img-coast', 'coast', '/fleet/coast.jpg', 0)
on conflict (id) do nothing;

insert into model_prices (
  model_slug, hourly_paise, daily_paise, weekly_paise, monthly_paise,
  included_km_per_day, extra_km_paise, unlimited_per_day_paise,
  fuel_inclusive_per_day_paise, weekend_surcharge_pct, min_hours
) values
  ('aria', 14900, 129900, 749900, 2499900, 120, 900, 29900, 35000, 12, 4),
  ('lumen', 19900, 179900, 999900, 3299900, 120, 1100, 39900, 45000, 12, 4),
  ('ridge', 29900, 279900, 1549900, 4999900, 120, 1400, 49900, 55000, 15, 8),
  ('haven', 24900, 239900, 1349900, 4299900, 120, 1300, 44900, 50000, 12, 8),
  ('noir', 49900, 499900, 2799900, 8999900, 150, 2000, 79900, 70000, 18, 8),
  ('coast', 24900, 219900, 1249900, 3999900, 120, 1200, 44900, 48000, 12, 4)
on conflict (model_slug) do nothing;

insert into vehicles (
  id, model_slug, location_id, registration, color, year, odometer_km, status,
  insurance_expires, puc_expires, permit_expires
) values
  ('veh-aria-1', 'aria', 'chn-nungambakkam', 'TN09JP1101', 'Pearl', 2024, 18420, 'active', '2027-08-01', '2027-06-01', '2030-01-01'),
  ('veh-aria-2', 'aria', 'chn-omr', 'TN09JP1102', 'Pearl', 2023, 26110, 'active', '2027-05-12', '2027-04-02', '2029-11-01'),
  ('veh-lumen-1', 'lumen', 'chn-nungambakkam', 'TN09JP2201', 'Silver', 2024, 14200, 'active', '2027-09-01', '2027-07-01', '2030-03-01'),
  ('veh-lumen-2', 'lumen', 'cbe-rspuram', 'TN37JP2202', 'Silver', 2023, 30110, 'active', '2027-04-18', '2027-03-01', '2029-08-01'),
  ('veh-ridge-1', 'ridge', 'chn-omr', 'TN09JP3301', 'Graphite', 2024, 22140, 'active', '2027-07-20', '2027-05-20', '2030-02-01'),
  ('veh-ridge-2', 'ridge', 'mdu-kknagar', 'TN59JP3302', 'Graphite', 2022, 41200, 'active', '2027-03-02', '2027-02-11', '2029-06-01'),
  ('veh-haven-1', 'haven', 'chn-nungambakkam', 'TN09JP4401', 'Grey', 2023, 33800, 'active', '2027-06-15', '2027-04-15', '2029-12-01'),
  ('veh-noir-1', 'noir', 'chn-nungambakkam', 'TN09JP5501', 'Black', 2025, 6400, 'active', '2027-01-10', '2027-01-10', '2031-01-01'),
  ('veh-coast-1', 'coast', 'chn-omr', 'TN09JP6601', 'Ivory', 2024, 19880, 'active', '2027-10-01', '2027-08-01', '2030-04-01'),
  ('veh-coast-2', 'coast', 'cbe-rspuram', 'TN37JP6602', 'Ivory', 2024, 15440, 'active', '2027-08-22', '2027-06-22', '2030-02-01')
on conflict (id) do nothing;

insert into business_config (key, value) values ('ops_invite', '"JPR-FLOOR-4419"'::jsonb)
on conflict (key) do nothing;

insert into seasons (id, name, starts_on, ends_on, surcharge_pct, active) values
  ('festive-2026', 'Festive fortnight', '2026-12-15', '2027-01-05', 10, true),
  ('summer-2027', 'Summer coast', '2027-04-01', '2027-06-30', 8, true)
on conflict (id) do nothing;

insert into coupons (code, label, kind, amount, min_days, max_uses, per_user, active) values
  ('ROAD10', 'Ten percent off the rental fare', 'percent', 10, 1, 500, 1, true),
  ('WEEKLY500', 'Five hundred rupees off a week or longer', 'flat', 50000, 7, 200, 1, true)
on conflict (code) do nothing;

insert into maintenance (id, vehicle_id, kind, notes, starts_at, ends_at, status) values
  ('svc-aria-nov', 'veh-aria-1', '10,000 km service', 'Oil, filters and a brake inspection. Closed.',
    '2026-11-02 03:30:00+00', '2026-11-02 09:30:00+00', 'done'),
  ('svc-ridge-dec', 'veh-ridge-1', 'Scheduled service', 'Oil, filters and brake inspection. The car is off the road for this window.',
    '2026-12-20 02:30:00+00', '2026-12-21 12:30:00+00', 'open')
on conflict (id) do nothing;
