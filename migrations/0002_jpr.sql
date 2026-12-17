-- JPR Cars rental schema. Commercial rules live in these tables, not in the app.

create table if not exists business_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists locations (
  id text primary key,
  city text not null,
  name text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  delivery_fee_paise integer not null,
  operating_open text not null,
  operating_close text not null,
  active boolean not null default true
);

create table if not exists models (
  slug text primary key,
  name text not null,
  category text not null,
  transmission text not null,
  fuel text not null,
  seats integer not null,
  blurb text not null,
  features jsonb not null,
  hero_image text not null,
  deposit_paise integer not null,
  active boolean not null default true
);

create table if not exists model_images (
  id text primary key,
  model_slug text not null references models (slug),
  url text not null,
  sort integer not null default 0
);

create table if not exists model_prices (
  model_slug text primary key references models (slug),
  hourly_paise integer not null,
  daily_paise integer not null,
  weekly_paise integer not null,
  monthly_paise integer not null,
  included_km_per_day integer not null,
  extra_km_paise integer not null,
  unlimited_per_day_paise integer not null,
  fuel_inclusive_per_day_paise integer not null,
  weekend_surcharge_pct integer not null,
  min_hours integer not null
);

create table if not exists vehicles (
  id text primary key,
  model_slug text not null references models (slug),
  location_id text not null references locations (id),
  registration text not null unique,
  color text not null,
  year integer not null,
  odometer_km integer not null default 0,
  status text not null default 'active',
  insurance_expires date,
  puc_expires date,
  permit_expires date,
  constraint vehicles_status check (status in ('active', 'maintenance', 'inactive'))
);

create table if not exists seasons (
  id text primary key,
  name text not null,
  starts_on date not null,
  ends_on date not null,
  surcharge_pct integer not null,
  active boolean not null default true
);

create table if not exists coupons (
  code text primary key,
  label text not null,
  kind text not null,
  amount integer not null,
  min_days integer not null default 1,
  max_uses integer,
  used_count integer not null default 0,
  per_user integer not null default 1,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  constraint coupons_kind check (kind in ('percent', 'flat'))
);

create table if not exists profiles (
  user_id text primary key,
  email text not null default '',
  display_name text not null default '',
  phone text not null default '',
  locale text not null default 'en',
  role text not null default 'customer',
  licence_number text not null default '',
  created_at timestamptz not null default now(),
  constraint profiles_role check (role in ('customer', 'admin'))
);

create table if not exists bookings (
  id text primary key,
  public_code text not null unique,
  idempotency_key text unique,
  customer_user_id text,
  guest_name text,
  guest_phone text,
  source text not null,
  model_slug text not null references models (slug),
  vehicle_id text references vehicles (id),
  location_id text not null references locations (id),
  pickup_at timestamptz not null,
  return_at timestamptz not null,
  km_plan text not null,
  fuel_plan text not null,
  fulfillment text not null,
  coupon_code text,
  quote jsonb not null,
  status text not null,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_km check (km_plan in ('fixed', 'unlimited')),
  constraint bookings_fuel check (fuel_plan in ('inclusive', 'exclusive')),
  constraint bookings_fulfillment check (fulfillment in ('doorstep', 'self')),
  constraint bookings_source check (source in ('web', 'telephone', 'offline')),
  constraint bookings_status check (status in (
    'reserved', 'verification', 'verification_rejected', 'payment_due', 'payment_failed',
    'confirmed', 'preparing', 'handover', 'active', 'returned', 'inspection',
    'settlement', 'deposit_refund', 'completed', 'cancelled', 'expired'
  ))
);

create table if not exists coupon_redemptions (
  code text not null references coupons (code),
  user_id text not null,
  booking_id text not null references bookings (id),
  created_at timestamptz not null default now(),
  primary key (code, user_id, booking_id)
);

create table if not exists booking_events (
  id text primary key,
  booking_id text not null references bookings (id),
  actor_id text not null,
  from_status text,
  to_status text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists documents (
  id text primary key,
  user_id text not null,
  booking_id text references bookings (id),
  kind text not null,
  filename text not null,
  mime text not null,
  bytes bytea not null,
  status text not null default 'pending',
  reviewer_note text,
  created_at timestamptz not null default now(),
  constraint documents_kind check (kind in ('licence', 'identity')),
  constraint documents_status check (status in ('pending', 'approved', 'rejected'))
);

create table if not exists payments (
  id text primary key,
  booking_id text not null references bookings (id),
  amount_paise integer not null,
  kind text not null,
  status text not null,
  reference text,
  gateway text,
  gateway_payment_id text unique,
  captured_at timestamptz,
  captured_by text,
  created_at timestamptz not null default now(),
  constraint payments_kind check (kind in ('rent', 'adjustment', 'settlement')),
  constraint payments_status check (status in ('initiated', 'reference_submitted', 'captured', 'failed', 'refunded'))
);

create unique index if not exists payments_one_rent
  on payments (booking_id)
  where kind = 'rent' and status in ('initiated', 'reference_submitted', 'captured');

create table if not exists refunds (
  id text primary key,
  booking_id text not null references bookings (id),
  payment_id text references payments (id),
  amount_paise integer not null,
  reason text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint refunds_status check (status in ('pending', 'processing', 'refunded', 'rejected'))
);

create table if not exists adjustments (
  id text primary key,
  booking_id text not null references bookings (id),
  kind text not null,
  amount_paise integer not null,
  detail jsonb not null default '{}'::jsonb,
  status text not null,
  created_at timestamptz not null default now(),
  constraint adjustments_status check (status in ('proposed', 'approved', 'rejected'))
);

create table if not exists trips (
  booking_id text primary key references bookings (id),
  start_odometer integer,
  start_fuel integer,
  end_odometer integer,
  end_fuel integer,
  handover_at timestamptz,
  returned_at timestamptz,
  customer_confirmed_at timestamptz,
  handover_note text not null default '',
  return_note text not null default ''
);

create table if not exists inspection_photos (
  id text primary key,
  booking_id text not null references bookings (id),
  phase text not null,
  mime text not null,
  bytes bytea not null,
  created_at timestamptz not null default now(),
  constraint inspection_phase check (phase in ('handover', 'return'))
);

create table if not exists maintenance (
  id text primary key,
  vehicle_id text not null references vehicles (id),
  kind text not null,
  notes text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  constraint maintenance_status check (status in ('open', 'in_progress', 'done'))
);

create table if not exists notifications (
  id text primary key,
  user_id text not null,
  title text not null,
  body text not null,
  href text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id text primary key,
  booking_id text not null unique references bookings (id),
  user_id text not null,
  model_slug text not null references models (slug),
  rating integer not null,
  body text not null,
  created_at timestamptz not null default now(),
  constraint reviews_rating check (rating between 1 and 5)
);

create table if not exists support_requests (
  id text primary key,
  user_id text not null,
  booking_id text references bookings (id),
  category text not null,
  message text not null,
  status text not null default 'open',
  reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint support_category check (category in ('support', 'roadside')),
  constraint support_status check (status in ('open', 'in_progress', 'resolved'))
);

create table if not exists audit_log (
  id bigserial primary key,
  actor_id text not null,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb,
  created_at timestamptz not null default now()
);

create table if not exists rate_limits (
  bucket text primary key,
  hits integer not null,
  window_start timestamptz not null
);

create index if not exists bookings_vehicle_idx on bookings (vehicle_id, pickup_at, return_at);
create index if not exists bookings_user_idx on bookings (customer_user_id, created_at desc);
create index if not exists bookings_status_idx on bookings (status, pickup_at);
create index if not exists notifications_user_idx on notifications (user_id, created_at desc);
create index if not exists documents_booking_idx on documents (booking_id);

-- Blocking statuses keep a physical car exclusive. Terminal statuses release it.
create or replace function jpr_guard_booking() returns trigger
language plpgsql
as $fn$
declare
  n int;
begin
  if new.vehicle_id is null then
    return new;
  end if;
  if new.return_at <= new.pickup_at then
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
     and b.pickup_at < new.return_at
     and new.pickup_at < b.return_at;
  if n > 0 then
    raise exception 'vehicle_overlap';
  end if;
  select count(*)::int into n
    from maintenance m
   where m.vehicle_id = new.vehicle_id
     and m.status in ('open', 'in_progress')
     and m.starts_at < new.return_at
     and new.pickup_at < m.ends_at;
  if n > 0 then
    raise exception 'vehicle_maintenance';
  end if;
  return new;
end;
$fn$;

drop trigger if exists bookings_guard on bookings;
create trigger bookings_guard
before insert or update of vehicle_id, pickup_at, return_at, status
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
     and b.pickup_at < new.ends_at
     and new.starts_at < b.return_at;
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

-- Atomic reservation: lock the model at a desk, pick one free car, redeem coupon, write the row.
create or replace function jpr_create_booking(payload jsonb) returns jsonb
language plpgsql
as $fn$
declare
  existing bookings%rowtype;
  vid text;
  per int;
  used int;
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

  perform pg_advisory_xact_lock(hashtext(
    'pool:' || (payload->>'model_slug') || ':' || (payload->>'location_id')
  ));

  select v.id into vid
    from vehicles v
   where v.model_slug = payload->>'model_slug'
     and v.location_id = payload->>'location_id'
     and v.status = 'active'
     and not exists (
       select 1 from bookings b
        where b.vehicle_id = v.id
          and b.status in (
            'reserved', 'verification', 'payment_due', 'confirmed', 'preparing',
            'handover', 'active', 'returned', 'inspection'
          )
          and b.pickup_at < (payload->>'return_at')::timestamptz
          and b.return_at > (payload->>'pickup_at')::timestamptz
     )
     and not exists (
       select 1 from maintenance m
        where m.vehicle_id = v.id
          and m.status in ('open', 'in_progress')
          and m.starts_at < (payload->>'return_at')::timestamptz
          and m.ends_at > (payload->>'pickup_at')::timestamptz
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
