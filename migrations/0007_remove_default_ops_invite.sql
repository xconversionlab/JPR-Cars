-- Remove hardcoded seeded operations invite code so customers cannot self-grant admin access.
delete from business_config where key in ('ops_invite', 'ops_owner');
