-- Indianise fleet models with recognisable Indian cars and remove unconfirmed seed details.

do $$
declare
  m record;
begin
  -- Upsert recognisable Indian car models using the existing fleet photography.
  insert into models (slug, name, category, transmission, fuel, seats, blurb, features, hero_image, deposit_paise, active) values
    ('baleno', 'Maruti Suzuki Baleno', 'hatchback', 'manual', 'petrol', 5,
      'Compact 5-seater petrol hatchback. Easy to drive and park in city traffic.',
      '["AC","Bluetooth","Rear camera"]'::jsonb, '/fleet/aria.jpg', 300000, true),
    ('city', 'Honda City', 'sedan', 'automatic', 'petrol', 5,
      'Comfortable 5-seater petrol automatic sedan for city use and highway trips.',
      '["Automatic","AC","Rear camera"]'::jsonb, '/fleet/lumen.jpg', 300000, true),
    ('harrier', 'Tata Harrier', 'suv', 'automatic', 'diesel', 5,
      'Spacious 5-seater diesel automatic SUV suited for highway drives and long trips.',
      '["Automatic","Diesel","Rear camera"]'::jsonb, '/fleet/ridge.jpg', 300000, true),
    ('innova-crysta', 'Toyota Innova Crysta', 'muv', 'manual', 'diesel', 7,
      '7-seater diesel MUV with luggage space for family trips and group travel.',
      '["7 seats","AC","Rear camera"]'::jsonb, '/fleet/haven.jpg', 300000, true),
    ('camry', 'Toyota Camry', 'premium', 'automatic', 'petrol', 5,
      'Full-size black petrol automatic sedan for business travel and highway journeys.',
      '["Automatic","AC","Rear camera"]'::jsonb, '/fleet/noir.jpg', 300000, true),
    ('creta', 'Hyundai Creta', 'suv', 'automatic', 'petrol', 5,
      'Popular 5-seater petrol automatic SUV, easy in city traffic and steady on highways.',
      '["Automatic","AC","Rear camera"]'::jsonb, '/fleet/coast.jpg', 300000, true)
  on conflict (slug) do update set
    name = excluded.name,
    category = excluded.category,
    transmission = excluded.transmission,
    fuel = excluded.fuel,
    seats = excluded.seats,
    blurb = excluded.blurb,
    features = excluded.features,
    hero_image = excluded.hero_image,
    deposit_paise = excluded.deposit_paise,
    active = excluded.active;

  for m in
    select * from (values
      ('aria', 'baleno'),
      ('lumen', 'city'),
      ('ridge', 'harrier'),
      ('haven', 'innova-crysta'),
      ('noir', 'camry'),
      ('coast', 'creta')
    ) as map(old_slug, new_slug)
  loop
    insert into model_prices (
      model_slug, hourly_paise, daily_paise, weekly_paise, monthly_paise,
      included_km_per_day, extra_km_paise, unlimited_per_day_paise,
      fuel_inclusive_per_day_paise, weekend_surcharge_pct, min_hours
    )
    select
      m.new_slug, hourly_paise, daily_paise, weekly_paise, monthly_paise,
      included_km_per_day, extra_km_paise, unlimited_per_day_paise,
      fuel_inclusive_per_day_paise, weekend_surcharge_pct, min_hours
    from model_prices
    where model_slug = m.old_slug
    on conflict (model_slug) do nothing;

    update model_images set model_slug = m.new_slug where model_slug = m.old_slug;
    update vehicles set model_slug = m.new_slug where model_slug = m.old_slug;
    update bookings set model_slug = m.new_slug where model_slug = m.old_slug;
    update reviews set model_slug = m.new_slug where model_slug = m.old_slug;

    delete from model_prices where model_slug = m.old_slug;
    delete from models where slug = m.old_slug;
  end loop;
end $$;

-- Remove unconfirmed placeholder contact details.
update business_config
   set value = value || '{
     "support_phone": "",
     "support_email": ""
   }'::jsonb,
       updated_at = now()
 where key = 'policies';

-- Deactivate unconfirmed promotional coupons and seasonal surcharges.
update seasons
   set active = false
 where id in ('festive-2026', 'summer-2027');

update coupons
   set active = false
 where code in ('ROAD10', 'WEEKLY500');

-- Keep location labels plain and clear.
update locations
   set name = 'Chennai Delivery'
 where id = 'chn-nungambakkam';

update locations
   set name = 'Bengaluru Delivery'
 where id = 'blr-central';
