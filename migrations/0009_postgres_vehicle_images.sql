-- Store optimized vehicle gallery images directly in PostgreSQL (no external S3 required)
-- and initialize optional admin-managed Razorpay integration disabled by default.

alter table model_images add column if not exists mime text;
alter table model_images add column if not exists bytes bytea;
alter table model_images add column if not exists size_bytes integer;

insert into business_config (key, value)
values (
  'razorpay_settings',
  '{"enabled": false, "keyId": "", "webhookSecret": ""}'::jsonb
)
on conflict (key) do nothing;
