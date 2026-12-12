-- Sneaker Store schema. Run once in the Supabase SQL Editor. Money is in US cents.

create type user_role as enum ('customer', 'admin');
create type order_status as enum ('pending', 'paid', 'shipped', 'cancelled');

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  role user_role not null default 'customer',
  locale text not null default 'en' check (locale in ('en', 'fr', 'ar')),
  created_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description_en text not null default '',
  description_fr text,
  description_ar text,
  price_cents int not null check (price_cents > 0),
  discount_percent int not null default 0 check (discount_percent between 0 and 90),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table product_colors (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products (id) on delete cascade,
  name text not null,
  hex text not null check (hex ~ '^#[0-9a-fA-F]{6}$'),
  images text[] not null default '{}',
  unique (product_id, name)
);

create table variants (
  id uuid primary key default gen_random_uuid(),
  color_id uuid not null references product_colors (id) on delete cascade,
  size text not null check (size <> ''),  -- '42', 'M', 'One size'
  stock int not null default 0 check (stock >= 0),
  unique (color_id, size)
);

create table cart_items (
  user_id uuid not null default auth.uid() references profiles (id) on delete cascade,
  variant_id uuid not null references variants (id) on delete cascade,
  quantity int not null default 1 check (quantity between 1 and 10),
  primary key (user_id, variant_id)
);

create table favorites (
  user_id uuid not null default auth.uid() references profiles (id) on delete cascade,
  product_id uuid not null references products (id) on delete cascade,
  primary key (user_id, product_id)
);

create table coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  percent_off int check (percent_off between 1 and 90),
  amount_off_cents int check (amount_off_cents > 0),
  expires_at timestamptz,
  max_uses int check (max_uses > 0),
  used_count int not null default 0,
  is_active boolean not null default true,
  check (num_nonnulls(percent_off, amount_off_cents) = 1)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  status order_status not null default 'pending',
  subtotal_cents int not null,
  discount_cents int not null default 0,
  shipping_cents int not null default 0,
  total_cents int not null,
  coupon_code text,
  stripe_session_id text unique,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  variant_id uuid references variants (id) on delete set null,
  product_name text not null,
  color_name text not null,
  size text not null,
  unit_price_cents int not null,
  quantity int not null check (quantity > 0)
);

create table events (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_fr text,
  title_ar text,
  image_url text,
  link text,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true
);

-- Helpers ---------------------------------------------------------------
create function is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'avatar_url');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function handle_new_user();

-- Only the trigger runs this; nobody can call it through the API.
revoke execute on function handle_new_user() from public, anon, authenticated;

-- Privileges: start from nothing, then grant only what is needed ----------
revoke all on profiles, products, product_colors, variants, cart_items, favorites,
  coupons, orders, order_items, events from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant select on products, product_colors, variants, events to anon, authenticated;
grant insert, update, delete on products, product_colors, variants, events to authenticated;
grant select, insert, update, delete on cart_items, favorites, coupons to authenticated;
grant select on profiles, orders, order_items to authenticated;
grant update (locale) on profiles to authenticated;   -- nobody can change their own role
grant update (status) on orders to authenticated;     -- admin only, enforced below
grant all on profiles, products, product_colors, variants, cart_items, favorites,
  coupons, orders, order_items, events to service_role;

-- Row Level Security ------------------------------------------------------
alter table profiles enable row level security;
alter table products enable row level security;
alter table product_colors enable row level security;
alter table variants enable row level security;
alter table cart_items enable row level security;
alter table favorites enable row level security;
alter table coupons enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table events enable row level security;

create policy "read own or admin" on profiles for select using (id = auth.uid() or is_admin());
create policy "update own" on profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "public read" on products for select using (is_published or is_admin());
create policy "admin write" on products for all using (is_admin()) with check (is_admin());

create policy "public read" on product_colors for select
  using (exists (select 1 from products p where p.id = product_id));
create policy "admin write" on product_colors for all using (is_admin()) with check (is_admin());

create policy "public read" on variants for select
  using (exists (select 1 from product_colors c where c.id = color_id));
create policy "admin write" on variants for all using (is_admin()) with check (is_admin());

create policy "public read" on events for select
  using ((is_active and starts_at <= now() and (ends_at is null or ends_at > now())) or is_admin());
create policy "admin write" on events for all using (is_admin()) with check (is_admin());

create policy "own cart" on cart_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own favorites" on favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Coupons are hidden from customers; checkout validates them on the server.
create policy "admin only" on coupons for all using (is_admin()) with check (is_admin());

-- Orders are created only by the server (service role).
create policy "read own or admin" on orders for select using (user_id = auth.uid() or is_admin());
create policy "admin update" on orders for update using (is_admin()) with check (is_admin());
create policy "read own or admin" on order_items for select
  using (exists (select 1 from orders o where o.id = order_id));

-- Product images -----------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);
create policy "admin manages product images" on storage.objects for all to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

-- ===== Phase 5: checkout (also available alone as supabase/phase5.sql) =====
-- Every function here is callable ONLY by the server (service_role), never by browsers.

create table rate_limits (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles (id) on delete cascade,
  action text not null,
  at timestamptz not null default now()
);
create index rate_limits_lookup on rate_limits (user_id, action, at);
alter table rate_limits enable row level security;   -- no policies: nobody but the server
revoke all on rate_limits from anon, authenticated;
grant all on rate_limits to service_role;

-- true = allowed (and counted), false = too many in the window.
create function hit_rate(p_user uuid, p_action text, p_max int, p_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from public.rate_limits where at < now() - interval '1 day';
  select count(*) into n from public.rate_limits
    where user_id = p_user and action = p_action and at > now() - make_interval(secs => p_seconds);
  if n >= p_max then return false; end if;
  insert into public.rate_limits (user_id, action) values (p_user, p_action);
  return true;
end $$;

-- Validates a coupon against an amount. No code given = no coupon (all outputs null).
create function coupon_discount(
  p_code text, p_amount int,
  out o_code text, out o_discount int, out o_percent int, out o_amount int, out o_error text
) language plpgsql security definer set search_path = '' as $$
declare c public.coupons%rowtype;
begin
  if p_code is null or btrim(p_code) = '' then return; end if;
  select * into c from public.coupons where code = upper(btrim(p_code));
  if not found or not c.is_active then o_error := 'invalid'; return; end if;
  if c.expires_at is not null and c.expires_at <= now() then o_error := 'expired'; return; end if;
  if c.max_uses is not null and c.used_count >= c.max_uses then o_error := 'used_up'; return; end if;
  o_code := c.code;
  o_percent := c.percent_off;
  o_amount := c.amount_off_cents;
  o_discount := least(p_amount, case when c.percent_off is not null
    then round(p_amount * c.percent_off / 100.0)::int else c.amount_off_cents end);
end $$;

-- The one place prices, stock, coupon and shipping are decided: from the database, never from the browser.
create function quote_cart(p_user uuid, p_code text, p_ship_cents int, p_free_from_cents int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare lines jsonb; sub int; cnt int; bad int; d record; ship int;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
           'variant_id', v.id, 'product_name', p.name, 'color_name', c.name, 'size', v.size,
           'unit_price_cents', round(p.price_cents * (100 - p.discount_percent) / 100.0)::int,
           'quantity', ci.quantity) order by p.name, c.name, v.size), '[]'::jsonb),
         coalesce(sum(round(p.price_cents * (100 - p.discount_percent) / 100.0)::int * ci.quantity), 0)::int,
         count(*),
         count(*) filter (where not p.is_published or v.stock < ci.quantity)
    into lines, sub, cnt, bad
  from public.cart_items ci
  join public.variants v on v.id = ci.variant_id
  join public.product_colors c on c.id = v.color_id
  join public.products p on p.id = c.product_id
  where ci.user_id = p_user;

  if cnt = 0 then return jsonb_build_object('ok', false, 'error', 'empty'); end if;
  if bad > 0 then return jsonb_build_object('ok', false, 'error', 'unavailable'); end if;

  select * into d from public.coupon_discount(p_code, sub);
  if d.o_error is not null then return jsonb_build_object('ok', false, 'error', 'coupon_' || d.o_error); end if;

  ship := case when sub - coalesce(d.o_discount, 0) >= p_free_from_cents then 0 else p_ship_cents end;
  return jsonb_build_object('ok', true, 'lines', lines,
    'subtotal_cents', sub, 'discount_cents', coalesce(d.o_discount, 0), 'shipping_cents', ship,
    'total_cents', sub - coalesce(d.o_discount, 0) + ship,
    'coupon_code', d.o_code, 'coupon_percent', d.o_percent, 'coupon_amount_cents', d.o_amount);
end $$;

-- Creates a pending order with a snapshot of what the customer is buying.
create function create_order(p_user uuid, p_code text, p_ship_cents int, p_free_from_cents int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare q jsonb; oid uuid;
begin
  if not public.hit_rate(p_user, 'order', 10, 3600) then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;
  q := public.quote_cart(p_user, p_code, p_ship_cents, p_free_from_cents);
  if not (q ->> 'ok')::boolean then return q; end if;
  if (q ->> 'total_cents')::int < 50 then return jsonb_build_object('ok', false, 'error', 'total_too_small'); end if;

  insert into public.orders (user_id, subtotal_cents, discount_cents, shipping_cents, total_cents, coupon_code)
  values (p_user, (q ->> 'subtotal_cents')::int, (q ->> 'discount_cents')::int,
          (q ->> 'shipping_cents')::int, (q ->> 'total_cents')::int, q ->> 'coupon_code')
  returning id into oid;

  insert into public.order_items (order_id, variant_id, product_name, color_name, size, unit_price_cents, quantity)
  select oid, (l ->> 'variant_id')::uuid, l ->> 'product_name', l ->> 'color_name', l ->> 'size',
         (l ->> 'unit_price_cents')::int, (l ->> 'quantity')::int
  from jsonb_array_elements(q -> 'lines') l;

  return q || jsonb_build_object('order_id', oid);
end $$;

-- Called once payment is confirmed. Safe to call twice: the second call changes nothing.
-- Returns: paid | already | cancelled | out_of_stock | not_found
create function confirm_order(p_order_id uuid, p_session_id text) returns text
language plpgsql security definer set search_path = '' as $$
declare o public.orders%rowtype;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then return 'not_found'; end if;
  if o.status = 'cancelled' then return 'cancelled'; end if;
  if o.status <> 'pending' then return 'already'; end if;

  perform 1 from public.variants
    where id in (select variant_id from public.order_items where order_id = o.id) order by id for update;

  if exists (
    select 1 from public.order_items oi left join public.variants v on v.id = oi.variant_id
    where oi.order_id = o.id and (v.id is null or v.stock < oi.quantity)
  ) then
    update public.orders set status = 'cancelled' where id = o.id;
    return 'out_of_stock';
  end if;

  update public.variants v set stock = v.stock - oi.q
  from (select variant_id, sum(quantity)::int as q from public.order_items where order_id = o.id group by variant_id) oi
  where v.id = oi.variant_id;

  update public.orders set status = 'paid', stripe_session_id = coalesce(stripe_session_id, p_session_id) where id = o.id;
  if o.coupon_code is not null then
    update public.coupons set used_count = used_count + 1 where code = o.coupon_code;
  end if;
  delete from public.cart_items
    where user_id = o.user_id and variant_id in (select variant_id from public.order_items where order_id = o.id);
  return 'paid';
end $$;

revoke execute on function hit_rate(uuid, text, int, int), coupon_discount(text, int),
  quote_cart(uuid, text, int, int), create_order(uuid, text, int, int), confirm_order(uuid, text)
  from public, anon, authenticated;
grant execute on function hit_rate(uuid, text, int, int), coupon_discount(text, int),
  quote_cart(uuid, text, int, int), create_order(uuid, text, int, int), confirm_order(uuid, text)
  to service_role;

-- ===== Phase 6: store settings (also available alone as supabase/phase6.sql) =====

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

-- Phase 7: shipping address (countries we ship to, and the address saved on each order)
alter table settings add column if not exists shipping_countries text[] not null default '{US,CA,GB,FR,DE,ES,IT,NL,BE,CH,AU}';
alter table settings drop constraint if exists settings_shipping_countries_check;
alter table settings add constraint settings_shipping_countries_check
  check (cardinality(shipping_countries) between 1 and 100 and array_to_string(shipping_countries, ',') ~ '^[A-Z]{2}(,[A-Z]{2})*$');

alter table orders add column if not exists ship_name text;
alter table orders add column if not exists ship_phone text;
alter table orders add column if not exists ship_address jsonb;
