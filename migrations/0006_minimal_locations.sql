-- Keep location names and addresses minimal across customer-facing pages.

update locations
   set city = 'Coimbatore',
       name = 'RS Puram',
       address = '48 DB Road, RS Puram'
 where id = 'cbe-rspuram';

update locations
   set city = 'Chennai',
       name = 'Delivery',
       address = 'Delivered to your address'
 where id = 'chn-nungambakkam';

update locations
   set city = 'Bengaluru',
       name = 'Delivery',
       address = 'Delivered to your address'
 where id = 'blr-central';
