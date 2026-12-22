-- Guest-first booking lifecycle: genuine SMS OTP challenges, verified proof tokens,
-- outstation approval state, real Razorpay order IDs, guest support, and notification log.

-- Bookings: guest details, separate return location, access token hash, OTP + terms proofs, approval metadata
alter table bookings add column if not exists guest_email text not null default '';
alter table bookings add column if not exists guest_licence text not null default '';
alter table bookings add column if not exists return_location_id text references locations (id);
alter table bookings add column if not exists access_token_hash text;
alter table bookings add column if not exists phone_verified_at timestamptz;
alter table bookings add column if not exists terms_accepted_at timestamptz;
alter table bookings add column if not exists terms_version text not null default '';
alter table bookings add column if not exists approved_by text;
alter table bookings add column if not exists approved_at timestamptz;
alter table bookings add column if not exists approval_note text not null default '';

update bookings set return_location_id = location_id where return_location_id is null;

alter table bookings drop constraint if exists bookings_status;
alter table bookings add constraint bookings_status check (status in (
  'reserved', 'awaiting_approval', 'verification', 'verification_rejected', 'payment_due', 'payment_failed',
  'confirmed', 'preparing', 'handover', 'active', 'returned', 'inspection',
  'settlement', 'deposit_refund', 'completed', 'cancelled', 'expired'
));

create index if not exists bookings_public_code_idx on bookings (public_code);
create index if not exists bookings_guest_phone_idx on bookings (guest_phone);

-- Payments: add 'challan' kind (fixing existing constraint mismatch) and gateway_order_id for Razorpay Orders API
alter table payments drop constraint if exists payments_kind;
alter table payments add constraint payments_kind check (kind in ('rent', 'adjustment', 'settlement', 'challan'));
alter table payments add column if not exists gateway_order_id text unique;

-- Support requests: allow guest submissions without customer accounts
alter table support_requests add column if not exists contact_name text not null default '';
alter table support_requests add column if not exists contact_phone text not null default '';
alter table support_requests add column if not exists contact_email text not null default '';
alter table support_requests add column if not exists booking_code text not null default '';

-- Real SMS OTP challenges (hashed with per-challenge random salt, never stored plaintext)
create table if not exists otp_challenges (
  id text primary key,
  phone text not null,
  code_hash text not null,
  salt text not null,
  purpose text not null,
  attempts integer not null default 0,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint otp_purpose check (purpose in ('booking', 'lookup'))
);
create index if not exists otp_challenges_phone_idx on otp_challenges (phone, created_at desc);

-- Single-use signed verification proof after a genuine SMS OTP is confirmed
create table if not exists otp_verifications (
  token_hash text primary key,
  phone text not null,
  purpose text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  constraint otp_verif_purpose check (purpose in ('booking', 'lookup'))
);
create index if not exists otp_verifications_phone_idx on otp_verifications (phone, created_at desc);

-- Real outbound notification delivery audit log (never fakes delivery)
create table if not exists notification_log (
  id text primary key,
  booking_id text references bookings (id),
  channel text not null,
  recipient text not null,
  event_type text not null,
  status text not null,
  provider_message_id text not null default '',
  error text not null default '',
  created_at timestamptz not null default now(),
  constraint notif_channel check (channel in ('email', 'sms')),
  constraint notif_status check (status in ('sent', 'failed', 'unconfigured'))
);
create index if not exists notification_log_booking_idx on notification_log (booking_id, created_at desc);

-- Ensure business_config keys exist for optional admin-managed integrations
insert into business_config (key, value)
values (
  'razorpay_settings',
  '{"enabled": false, "keyId": "", "keySecret": "", "webhookSecret": ""}'::jsonb
)
on conflict (key) do update set
  value = '{"enabled": false, "keyId": "", "keySecret": "", "webhookSecret": ""}'::jsonb || business_config.value;

insert into business_config (key, value)
values (
  'sms_settings',
  '{"provider": "disabled", "msg91AuthKey": "", "msg91TemplateId": "", "twilioAccountSid": "", "twilioAuthToken": "", "twilioFromNumber": ""}'::jsonb
)
on conflict (key) do nothing;

insert into business_config (key, value)
values (
  'notification_settings',
  '{"provider": "disabled", "resendApiKey": "", "fromEmail": "", "adminEmail": "", "adminPhone": ""}'::jsonb
)
on conflict (key) do nothing;

-- Include 'hub_address' and 'terms_version' inside policies JSON without overwriting existing operator settings
update business_config
   set value = '{"hub_address": "48 DB Road, RS Puram, Coimbatore", "terms_version": "2027.1"}'::jsonb || value,
       updated_at = now()
 where key = 'policies';

-- Update overlap guard trigger to block 'awaiting_approval' as well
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
    'reserved', 'awaiting_approval', 'verification', 'payment_due', 'confirmed',
    'preparing', 'handover', 'active', 'returned', 'inspection'
  ) then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('veh:' || new.vehicle_id));
  select count(*)::int into n
    from bookings b
   where b.vehicle_id = new.vehicle_id
     and b.id <> new.id
     and b.status in (
       'reserved', 'awaiting_approval', 'verification', 'payment_due', 'confirmed',
       'preparing', 'handover', 'active', 'returned', 'inspection'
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
       'reserved', 'awaiting_approval', 'verification', 'payment_due', 'confirmed',
       'preparing', 'handover', 'active', 'returned', 'inspection'
     )
     and coalesce(b.block_start_at, b.pickup_at) < new.ends_at
     and new.starts_at < coalesce(b.block_end_at, b.return_at);
  if n > 0 then
    raise exception 'vehicle_overlap';
  end if;
  return new;
end;
$fn$;

-- Update atomic booking creation to support guest metadata, return location, OTP proof, and terms proof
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
  v_return_loc text;
begin
  if coalesce(payload->>'idempotency_key', '') <> '' then
    select * into existing from bookings where idempotency_key = payload->>'idempotency_key';
    if found then
      if coalesce(existing.customer_user_id, '') <> coalesce(nullif(payload->>'customer_user_id', ''), '')
         or coalesce(existing.guest_phone, '') <> coalesce(nullif(payload->>'guest_phone', ''), '') then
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
  v_return_loc := coalesce(nullif(payload->>'return_location_id', ''), payload->>'location_id');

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
            'reserved', 'awaiting_approval', 'verification', 'payment_due', 'confirmed',
            'preparing', 'handover', 'active', 'returned', 'inspection'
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
    id, public_code, idempotency_key, customer_user_id,
    guest_name, guest_phone, guest_email, guest_licence,
    source, model_slug, vehicle_id, location_id, return_location_id,
    pickup_at, return_at, block_start_at, block_end_at, transit_hours, delivery_address,
    km_plan, fuel_plan, fulfillment, coupon_code, quote, status, expires_at,
    access_token_hash, phone_verified_at, terms_accepted_at, terms_version
  ) values (
    payload->>'id',
    payload->>'public_code',
    nullif(payload->>'idempotency_key', ''),
    nullif(payload->>'customer_user_id', ''),
    nullif(payload->>'guest_name', ''),
    nullif(payload->>'guest_phone', ''),
    coalesce(payload->>'guest_email', ''),
    coalesce(payload->>'guest_licence', ''),
    payload->>'source',
    payload->>'model_slug',
    vid,
    payload->>'location_id',
    v_return_loc,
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
    nullif(payload->>'expires_at', '')::timestamptz,
    nullif(payload->>'access_token_hash', ''),
    nullif(payload->>'phone_verified_at', '')::timestamptz,
    nullif(payload->>'terms_accepted_at', '')::timestamptz,
    coalesce(payload->>'terms_version', '')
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

  if payload->>'status' = 'payment_due' then
    insert into payments (
      id, booking_id, amount_paise, kind, status
    ) values (
      payload->>'payment_id',
      payload->>'id',
      (payload->>'payment_amount')::int,
      'rent',
      'initiated'
    );
  end if;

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
