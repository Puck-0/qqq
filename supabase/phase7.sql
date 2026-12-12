-- Phase 7: shipping address. Countries we ship to (admin setting) and the address Stripe collects, saved on the order.
-- Safe to run more than once. Run it BEFORE deploying the matching code.

alter table settings add column if not exists shipping_countries text[] not null default '{US,CA,GB,FR,DE,ES,IT,NL,BE,CH,AU}';
alter table settings drop constraint if exists settings_shipping_countries_check;
alter table settings add constraint settings_shipping_countries_check
  check (cardinality(shipping_countries) between 1 and 100 and array_to_string(shipping_countries, ',') ~ '^[A-Z]{2}(,[A-Z]{2})*$');

alter table orders add column if not exists ship_name text;
alter table orders add column if not exists ship_phone text;
alter table orders add column if not exists ship_address jsonb;
