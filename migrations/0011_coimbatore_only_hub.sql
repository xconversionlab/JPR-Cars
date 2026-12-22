-- Remove RS Puram / DB Road street-level text so the single hub displays only as Coimbatore.
-- Keeps primary key 'cbe-rspuram' intact for existing foreign-key references.

UPDATE locations
SET
  city = 'Coimbatore',
  name = 'Coimbatore',
  address = 'Coimbatore'
WHERE id = 'cbe-rspuram'
   OR address ILIKE '%RS Puram%'
   OR address ILIKE '%R.S. Puram%'
   OR address ILIKE '%DB Road%'
   OR name ILIKE '%RS Puram%'
   OR name ILIKE '%R.S. Puram%';

UPDATE locations
SET address = 'Driven from Coimbatore'
WHERE id <> 'cbe-rspuram'
  AND (
    address ILIKE '%RS Puram%'
    OR address ILIKE '%R.S. Puram%'
    OR address ILIKE '%DB Road%'
    OR address ILIKE '%48 DB%'
  );

UPDATE business_config
SET value = jsonb_set(value, '{hub_address}', '"Coimbatore"'::jsonb, true)
WHERE key = 'policies'
  AND (
    value->>'hub_address' ILIKE '%RS Puram%'
    OR value->>'hub_address' ILIKE '%R.S. Puram%'
    OR value->>'hub_address' ILIKE '%DB Road%'
    OR value->>'hub_address' ILIKE '%48 DB%'
    OR value->>'hub_address' IS NULL
    OR btrim(value->>'hub_address') = ''
  );
