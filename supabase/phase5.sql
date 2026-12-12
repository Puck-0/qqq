-- Phase 5: checkout. Safe to run once on an existing project (schema.sql already includes it).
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
