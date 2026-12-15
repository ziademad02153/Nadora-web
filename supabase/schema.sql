-- NadoRa E-Commerce Database Schema for Supabase (PostgreSQL)
-- Run this in your Supabase SQL Editor

create extension if not exists "uuid-ossp";

-- 1. Products Table
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  category text not null check (category in ('gel', 'salt', 'bundle')),
  name_ar text not null,
  name_en text not null,
  subtitle_ar text not null,
  subtitle_en text not null,
  price numeric not null,
  compare_at_price numeric,
  weight_ar text not null,
  weight_en text not null,
  washes_count integer,
  stock integer not null default 0,
  image text not null,
  description_ar text not null,
  description_en text not null,
  ingredients_ar text not null,
  ingredients_en text not null,
  usage_ar text not null,
  usage_en text not null,
  created_at timestamptz default now()
);

-- 2. Coupons Table
create table if not exists public.coupons (
  code text primary key,
  discount_percent integer not null check (discount_percent between 1 and 90),
  active boolean not null default true,
  usage_count integer not null default 0,
  created_at timestamptz default now()
);

-- 3. Orders Table (Bosta-Compatible Address Fields)
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text unique not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'shipped_bosta', 'delivered', 'cancelled')),
  first_name text not null,
  last_name text not null,
  phone text not null,
  email text,
  city_code text not null,
  city_name_ar text not null,
  city_name_en text not null,
  zone text not null,
  street_address text not null,
  building_number text not null,
  floor text not null,
  apartment text not null,
  notes text,
  payment_method text not null check (payment_method in ('cod', 'transfer')),
  transfer_reference text,
  items jsonb not null,
  subtotal numeric not null,
  discount numeric not null default 0,
  coupon_code text,
  shipping_fee numeric not null default 60,
  total numeric not null,
  bosta_tracking_number text,
  bosta_status text,
  created_at timestamptz default now()
);

-- 4. Site Settings Table
create table if not exists public.site_settings (
  id integer primary key default 1,
  shipping_fee numeric not null default 60,
  whatsapp_number text not null default '201515142920',
  transfer_info_ar text not null default 'تحويل فودافون كاش / إنستاباي: 01000000000',
  transfer_info_en text not null default 'Vodafone Cash / InstaPay: 01000000000',
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.products enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.site_settings enable row level security;

-- Public read access for products, active coupons, and settings
create policy "Public can read products" on public.products for select using (true);
create policy "Public can read active coupons" on public.coupons for select using (active = true);
create policy "Public can read settings" on public.site_settings for select using (true);

-- Guest checkout: anyone can create an order. There is no public read policy:
-- tracking goes through track_order(), which returns one order on an exact
-- order number or phone match only.
-- No public insert policy either: the API writes orders through
-- insert_order() (see supabase/migrations/20261215_insert_order_function.sql).

create or replace function public.track_order(p_query text)
returns setof public.orders
language sql
stable
security definer
set search_path = public
as $$
  select o.*
  from public.orders o
  where length(trim(coalesce(p_query, ''))) >= 6
    and (upper(o.order_number) = upper(trim(p_query)) or o.phone = trim(p_query))
  order by o.created_at desc
  limit 1;
$$;
revoke all on function public.track_order(text) from public;
grant execute on function public.track_order(text) to anon, authenticated;

-- Admin full access (authenticated admin users)
create policy "Admins manage products" on public.products for all using (auth.role() = 'authenticated');
create policy "Admins manage orders" on public.orders for all using (auth.role() = 'authenticated');
create policy "Admins manage coupons" on public.coupons for all using (auth.role() = 'authenticated');
create policy "Admins manage settings" on public.site_settings for all using (auth.role() = 'authenticated');

-- Seed Initial Coupon & Settings
insert into public.coupons (code, discount_percent, active) values ('NADORA10', 10, true) on conflict do nothing;
insert into public.site_settings (id, shipping_fee) values (1, 60) on conflict do nothing;
