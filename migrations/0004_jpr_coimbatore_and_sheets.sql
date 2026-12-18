-- Coimbatore single-hub model, published commercial terms, road-time blocking, and handover/return sheets.

alter table locations add column if not exists is_hub boolean not null default false;
alter table locations add column if not exists distance_km integer not null default 0;
alter table locations add column if not exists transit_hours integer not null default 0;

update locations
   set city = 'Coimbatore',
       name = 'Coimbatore Hub — RS Puram',
       address = '48 DB Road, RS Puram, Coimbatore',
       lat = 11.0168,
       lng = 76.9558,
       is_hub = true,
       distance_km = 0,
       transit_hours = 0,
       delivery_fee_paise = 0,
       active = true
 where id = 'cbe-rspuram';

update locations
   set city = 'Chennai',
       name = 'Chennai Delivery (from Coimbatore)',
       address = 'Driven from Coimbatore Hub (48 DB Road, RS Puram)',
       lat = 13.0604,
       lng = 80.2425,
       is_hub = false,
       distance_km = 500,
       transit_hours = 9,
       delivery_fee_paise = 750000,
       active = true
 where id = 'chn-nungambakkam';

insert into locations (
  id, city, name, address, lat, lng, delivery_fee_paise, operating_open, operating_close, active, is_hub, distance_km, transit_hours
) values (
  'blr-central', 'Bengaluru', 'Bengaluru Delivery (from Coimbatore)',
  'Driven from Coimbatore Hub (48 DB Road, RS Puram)',
  12.9716, 77.5946, 540000, '06:00', '22:00', true, false, 360, 6
)
on conflict (id) do update set
  city = excluded.city,
  name = excluded.name,
  address = excluded.address,
  lat = excluded.lat,
  lng = excluded.lng,
  delivery_fee_paise = excluded.delivery_fee_paise,
  operating_open = excluded.operating_open,
  operating_close = excluded.operating_close,
  active = excluded.active,
  is_hub = excluded.is_hub,
  distance_km = excluded.distance_km,
  transit_hours = excluded.transit_hours;

update locations
   set active = false,
       is_hub = false
 where id in ('chn-omr', 'mdu-kknagar');

update vehicles
   set location_id = 'cbe-rspuram';

update business_config
   set value = value || '{
     "delivery_rate_per_km_paise": 1500,
     "default_deposit_paise": 300000,
     "fuel_service_fee_paise": 50000,
     "speed_limit_kmh": 125,
     "speed_tier1_max_kmh": 135,
     "speed_tier1_fee_paise": 100000,
     "speed_tier2_fee_paise": 250000,
     "cleaning_fee_paise": 150000
   }'::jsonb,
       updated_at = now()
 where key = 'policies';

update models
   set deposit_paise = 300000;

update model_prices
   set included_km_per_day = 300,
       extra_km_paise = 800;

alter table bookings add column if not exists block_start_at timestamptz;
alter table bookings add column if not exists block_end_at timestamptz;
alter table bookings add column if not exists transit_hours integer not null default 0;
alter table bookings add column if not exists delivery_address text not null default '';

update bookings
   set block_start_at = pickup_at,
       block_end_at = return_at
 where block_start_at is null or block_end_at is null;

alter table inspection_photos drop constraint if exists inspection_phase;
alter table inspection_photos add constraint inspection_phase check (phase in ('handover', 'return', 'accident'));

create table if not exists handover_sheets (
  booking_id text not null references bookings (id),
  phase text not null,
  hub_odometer integer,
  customer_odometer integer,
  fuel_level integer,
  fastag_balance_paise integer not null default 0,
  checklist jsonb not null default '{}'::jsonb,
  car_marks jsonb not null default '[]'::jsonb,
  charges jsonb not null default '{}'::jsonb,
  remarks text not null default '',
  office_signed_by text not null default '',
  office_signed_at timestamptz,
  customer_signed_by text not null default '',
  customer_signature_data text not null default '',
  customer_signed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (booking_id, phase),
  constraint handover_sheet_phase check (phase in ('delivery', 'return'))
);

create or replace function jpr_guard_booking() returns trigger
language plpgsql
as $fn$
declare
  n int;
  v_start timestamptz;
  v_end timestamptz;
begin
  if new.vehicle_id is null then
    return new;
  end if;
  v_start := coalesce(new.block_start_at, new.pickup_at);
  v_end := coalesce(new.block_end_at, new.return_at);
  if new.return_at <= new.pickup_at or v_end <= v_start then
    raise exception 'bad_window';
  end if;
  if new.status not in (
    'reserved', 'verification', 'payment_due', 'confirmed', 'preparing',
    'handover', 'active', 'returned', 'inspection'
  ) then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('veh:' || new.vehicle_id));
  select count(*)::int into n
    from bookings b
   where b.vehicle_id = new.vehicle_id
     and b.id <> new.id
     and b.status in (
       'reserved', 'verification', 'payment_due', 'confirmed', 'preparing',
       'handover', 'active', 'returned', 'inspection'
     )
     and coalesce(b.block_start_at, b.pickup_at) < v_end
     and v_start < coalesce(b.block_end_at, b.return_at);
  if n > 0 then
    raise exception 'vehicle_overlap';
  end if;
  select count(*)::int into n
    from maintenance m
   where m.vehicle_id = new.vehicle_id
     and m.status in ('open', 'in_progress')
     and m.starts_at < v_end
     and v_start < m.ends_at;
  if n > 0 then
    raise exception 'vehicle_maintenance';
  end if;
  return new;
end;
$fn$;

drop trigger if exists bookings_guard on bookings;
create trigger bookings_guard
before insert or update of vehicle_id, pickup_at, return_at, block_start_at, block_end_at, status
on bookings
for each row execute function jpr_guard_booking();

create or replace function jpr_guard_maintenance() returns trigger
language plpgsql
as $fn$
declare
  n int;
begin
  if new.status not in ('open', 'in_progress') then
    return new;
  end if;
  if new.ends_at <= new.starts_at then
    raise exception 'bad_window';
  end if;
  perform pg_advisory_xact_lock(hashtext('veh:' || new.vehicle_id));
  select count(*)::int into n
    from bookings b
   where b.vehicle_id = new.vehicle_id
     and b.status in (
       'reserved', 'verification', 'payment_due', 'confirmed', 'preparing',
       'handover', 'active', 'returned', 'inspection'
     )
     and coalesce(b.block_start_at, b.pickup_at) < new.ends_at
     and new.starts_at < coalesce(b.block_end_at, b.return_at);
  if n > 0 then
    raise exception 'vehicle_overlap';
  end if;
  return new;
end;
$fn$;

drop trigger if exists maintenance_guard on maintenance;
create trigger maintenance_guard
before insert or update of vehicle_id, starts_at, ends_at, status
on maintenance
for each row execute function jpr_guard_maintenance();

create or replace function jpr_create_booking(payload jsonb) returns jsonb
language plpgsql
as $fn$
declare
  existing bookings%rowtype;
  vid text;
  per int;
  used int;
  v_block_start timestamptz;
  v_block_end timestamptz;
begin
  if coalesce(payload->>'idempotency_key', '') <> '' then
    select * into existing from bookings where idempotency_key = payload->>'idempotency_key';
    if found then
      if coalesce(existing.customer_user_id, '') <> coalesce(nullif(payload->>'customer_user_id', ''), '') then
        raise exception 'idempotency_conflict';
      end if;
      return jsonb_build_object(
        'id', existing.id,
        'public_code', existing.public_code,
        'vehicle_id', existing.vehicle_id,
        'replay', true
      );
    end if;
  end if;

  v_block_start := coalesce(nullif(payload->>'block_start_at', '')::timestamptz, (payload->>'pickup_at')::timestamptz);
  v_block_end := coalesce(nullif(payload->>'block_end_at', '')::timestamptz, (payload->>'return_at')::timestamptz);

  perform pg_advisory_xact_lock(hashtext('pool:' || (payload->>'model_slug')));

  select v.id into vid
    from vehicles v
    join locations l on l.id = v.location_id
   where v.model_slug = payload->>'model_slug'
     and v.status = 'active'
     and (l.is_hub = true or v.location_id = 'cbe-rspuram')
     and not exists (
       select 1 from bookings b
        where b.vehicle_id = v.id
          and b.status in (
            'reserved', 'verification', 'payment_due', 'confirmed', 'preparing',
            'handover', 'active', 'returned', 'inspection'
          )
          and coalesce(b.block_start_at, b.pickup_at) < v_block_end
          and coalesce(b.block_end_at, b.return_at) > v_block_start
     )
     and not exists (
       select 1 from maintenance m
        where m.vehicle_id = v.id
          and m.status in ('open', 'in_progress')
          and m.starts_at < v_block_end
          and m.ends_at > v_block_start
     )
   order by v.registration
   limit 1
   for update;

  if vid is null then
    raise exception 'none_available';
  end if;

  if coalesce(payload->>'coupon_code', '') <> '' then
    update coupons c
       set used_count = used_count + 1
     where c.code = payload->>'coupon_code'
       and c.active
       and (c.max_uses is null or c.used_count < c.max_uses)
       and (c.starts_at is null or c.starts_at <= now())
       and (c.ends_at is null or c.ends_at >= now());
    if not found then
      raise exception 'coupon_exhausted';
    end if;
    if coalesce(payload->>'customer_user_id', '') <> '' then
      select per_user into per from coupons where code = payload->>'coupon_code';
      select count(*)::int into used
        from coupon_redemptions
       where code = payload->>'coupon_code'
         and user_id = payload->>'customer_user_id';
      if used >= per then
        raise exception 'coupon_used';
      end if;
    end if;
  end if;

  insert into bookings (
    id, public_code, idempotency_key, customer_user_id, guest_name, guest_phone,
    source, model_slug, vehicle_id, location_id, pickup_at, return_at,
    block_start_at, block_end_at, transit_hours, delivery_address,
    km_plan, fuel_plan, fulfillment, coupon_code, quote, status, expires_at
  ) values (
    payload->>'id',
    payload->>'public_code',
    nullif(payload->>'idempotency_key', ''),
    nullif(payload->>'customer_user_id', ''),
    nullif(payload->>'guest_name', ''),
    nullif(payload->>'guest_phone', ''),
    payload->>'source',
    payload->>'model_slug',
    vid,
    payload->>'location_id',
    (payload->>'pickup_at')::timestamptz,
    (payload->>'return_at')::timestamptz,
    v_block_start,
    v_block_end,
    coalesce((payload->>'transit_hours')::int, 0),
    coalesce(payload->>'delivery_address', ''),
    payload->>'km_plan',
    payload->>'fuel_plan',
    payload->>'fulfillment',
    nullif(payload->>'coupon_code', ''),
    payload->'quote',
    payload->>'status',
    nullif(payload->>'expires_at', '')::timestamptz
  );

  if coalesce(payload->>'coupon_code', '') <> '' and coalesce(payload->>'customer_user_id', '') <> '' then
    insert into coupon_redemptions (code, user_id, booking_id)
    values (payload->>'coupon_code', payload->>'customer_user_id', payload->>'id');
  end if;

  insert into booking_events (id, booking_id, actor_id, from_status, to_status, note)
  values (
    payload->>'event_id',
    payload->>'id',
    payload->>'actor_id',
    null,
    payload->>'status',
    payload->>'event_note'
  );

  if payload->>'status' = 'confirmed' then
    if length(coalesce(payload->>'payment_reference', '')) < 4 then
      raise exception 'payment_reference_required';
    end if;
    insert into payments (
      id, booking_id, amount_paise, kind, status, reference, gateway, captured_at, captured_by
    ) values (
      payload->>'payment_id',
      payload->>'id',
      (payload->>'payment_amount')::int,
      'rent',
      'captured',
      payload->>'payment_reference',
      'telephone',
      now(),
      payload->>'actor_id'
    );
  end if;

  return jsonb_build_object(
    'id', payload->>'id',
    'public_code', payload->>'public_code',
    'vehicle_id', vid,
    'replay', false
  );
end;
$fn$;
