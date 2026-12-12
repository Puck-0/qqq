-- Phase 6: store settings (name, currency, shipping, default sizes) editable by the admin.
-- Safe to run more than once. Run it BEFORE deploying the matching code.

create table if not exists settings (
  id boolean primary key default true check (id),          -- one row only
  store_name text not null default 'Sneaker Store' check (char_length(store_name) between 1 and 60),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  currency_symbol text check (currency_symbol is null or char_length(currency_symbol) between 1 and 6),
  shipping_cents int not null default 1000 check (shipping_cents >= 0),
  free_shipping_from_cents int not null default 15000 check (free_shipping_from_cents >= 0),
  sizes text[] not null default '{40,41,42,43,44,45}'
);
insert into settings (id) values (true) on conflict do nothing;

alter table settings enable row level security;
revoke all on settings from anon, authenticated;
grant select on settings to anon, authenticated;
grant update on settings to authenticated;               -- admin only, enforced by the policy below
grant all on settings to service_role;

drop policy if exists "public read" on settings;
create policy "public read" on settings for select using (true);
drop policy if exists "admin update" on settings;
create policy "admin update" on settings for update using (is_admin()) with check (is_admin());

-- The currency an order was opened in, so a later settings change can never break a payment in flight.
alter table orders add column if not exists currency text;
