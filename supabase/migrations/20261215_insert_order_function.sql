-- Orders are written only through insert_order(), which checks a token that
-- lives in the server environment (ORDERS_WRITE_TOKEN). Only its SHA-256
-- hash is stored, in a schema the public API does not expose.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.app_secrets (
  name text primary key,
  value_hash text not null
);
revoke all on private.app_secrets from public, anon, authenticated;

create or replace function public.insert_order(p_token text, p_order jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_token is null or not exists (
    select 1
    from private.app_secrets s
    where s.name = 'orders_write_token'
      and s.value_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
  ) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  insert into public.orders (
    order_number, status, first_name, last_name, phone, email,
    city_code, city_name_ar, city_name_en, zone, street_address,
    building_number, floor, apartment, notes, payment_method,
    transfer_reference, items, subtotal, discount, coupon_code,
    shipping_fee, total, bosta_tracking_number
  ) values (
    p_order->>'order_number',
    coalesce(p_order->>'status', 'shipped_bosta'),
    p_order->>'first_name',
    p_order->>'last_name',
    p_order->>'phone',
    p_order->>'email',
    p_order->>'city_code',
    p_order->>'city_name_ar',
    p_order->>'city_name_en',
    p_order->>'zone',
    p_order->>'street_address',
    p_order->>'building_number',
    p_order->>'floor',
    p_order->>'apartment',
    p_order->>'notes',
    coalesce(p_order->>'payment_method', 'cod'),
    p_order->>'transfer_reference',
    p_order->'items',
    (p_order->>'subtotal')::numeric,
    coalesce((p_order->>'discount')::numeric, 0),
    p_order->>'coupon_code',
    coalesce((p_order->>'shipping_fee')::numeric, 0),
    (p_order->>'total')::numeric,
    p_order->>'bosta_tracking_number'
  );
end;
$$;

revoke all on function public.insert_order(text, jsonb) from public;
grant execute on function public.insert_order(text, jsonb) to anon, authenticated;

-- After ORDERS_WRITE_TOKEN is set in Vercel and its hash is stored:
--   insert into private.app_secrets (name, value_hash)
--   values ('orders_write_token', encode(extensions.digest('<token>', 'sha256'), 'hex'));
-- and a production deploy is live, remove direct public writes:
--   drop policy if exists "Allow public insert orders" on public.orders;
