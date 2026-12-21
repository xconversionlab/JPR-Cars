-- Remove fabricated/sample business data while keeping the Coimbatore hub and published rental policies.

delete from coupon_redemptions;
delete from handover_sheets;
delete from inspection_photos;
delete from documents;
delete from reviews;
delete from support_requests;
delete from notifications;
delete from trips;
delete from refunds;
delete from adjustments;
delete from payments;
delete from booking_events;
delete from bookings;
delete from maintenance;
delete from vehicles;
delete from model_images;
delete from model_prices;
delete from models;
delete from coupons;
delete from seasons;

-- Keep Coimbatore RS Puram as the single active physical hub.
insert into locations (
  id, city, name, address, lat, lng, delivery_fee_paise, operating_open, operating_close, active, is_hub, distance_km, transit_hours
) values (
  'cbe-rspuram', 'Coimbatore', 'RS Puram',
  '48 DB Road, RS Puram, Coimbatore',
  11.0168, 76.9558, 0, '06:00', '22:00', true, true, 0, 0
)
on conflict (id) do update set
  city = excluded.city,
  name = excluded.name,
  address = excluded.address,
  lat = excluded.lat,
  lng = excluded.lng,
  delivery_fee_paise = 0,
  operating_open = excluded.operating_open,
  operating_close = excluded.operating_close,
  active = true,
  is_hub = true,
  distance_km = 0,
  transit_hours = 0;

-- Keep non-hub delivery rows inactive until enabled or configured by the administrator.
update locations
   set active = false,
       is_hub = false
 where id <> 'cbe-rspuram';

-- Ensure published rental policy baseline is present and complete.
insert into business_config (key, value) values (
  'policies',
  '{
    "gst_pct": 18,
    "free_cancel_hours": 48,
    "cancel_fee_pct": 25,
    "cancel_fee_pct_after_start": 50,
    "late_per_hour_paise": 15000,
    "fuel_short_per_10pct_paise": 25000,
    "fuel_service_fee_paise": 50000,
    "delivery_rate_per_km_paise": 1500,
    "default_deposit_paise": 300000,
    "speed_limit_kmh": 125,
    "speed_tier1_max_kmh": 135,
    "speed_tier1_fee_paise": 100000,
    "speed_tier2_fee_paise": 250000,
    "cleaning_fee_paise": 150000,
    "reservation_hold_minutes": 180,
    "payment_hold_hours": 12,
    "max_days": 90,
    "support_phone": "",
    "support_email": "",
    "legal_name": "JPR Cars",
    "operator": "XConversionLab",
    "currency": "INR"
  }'::jsonb
) on conflict (key) do update set
  value = business_config.value || '{
    "gst_pct": 18,
    "default_deposit_paise": 300000,
    "delivery_rate_per_km_paise": 1500,
    "fuel_service_fee_paise": 50000,
    "speed_limit_kmh": 125,
    "speed_tier1_max_kmh": 135,
    "speed_tier1_fee_paise": 100000,
    "speed_tier2_fee_paise": 250000,
    "cleaning_fee_paise": 150000,
    "support_phone": "",
    "support_email": "",
    "legal_name": "JPR Cars",
    "operator": "XConversionLab",
    "currency": "INR"
  }'::jsonb,
  updated_at = now();
