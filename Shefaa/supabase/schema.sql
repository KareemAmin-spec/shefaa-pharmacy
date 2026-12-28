-- SHEFAA demo schema (PostgreSQL / Supabase)
-- Review and run only after creating your own Supabase project.
-- All public tables use RLS. Never expose service_role keys in frontend code.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','admin','pharmacist'))
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  name_en text not null,
  slug text unique not null,
  icon text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name_ar text not null,
  name_en text not null,
  description_ar text,
  description_en text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  sku text unique,
  requires_prescription boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inventory (
  product_id uuid primary key references public.products(id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text,
  full_name text not null,
  phone text not null,
  governorate text not null,
  city text not null,
  street_address text not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  address_id uuid references public.addresses(id) on delete set null,
  status text not null default 'pending'
    check (status in ('pending','confirmed','preparing','shipped','delivered','cancelled')),
  subtotal numeric(10,2) not null check (subtotal >= 0),
  delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
  total numeric(10,2) not null check (total >= 0),
  payment_method text not null default 'cash_on_delivery',
  customer_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_ar text not null,
  product_name_en text not null,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text not null check (discount_type in ('percentage','fixed')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, product_id)
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title_ar text,
  title_en text,
  image_url text,
  target_url text,
  is_active boolean not null default true,
  sort_order int not null default 0
);

-- Enable RLS on all exposed application tables.
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.inventory enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.coupons enable row level security;
alter table public.favorites enable row level security;
alter table public.banners enable row level security;

-- Public catalog read access. Admin write policies will be added after
-- an administrator bootstrap process is chosen and verified.
create policy "Active categories are readable" on public.categories
for select to anon, authenticated using (is_active = true);

create policy "Active products are readable" on public.products
for select to anon, authenticated using (is_active = true);

create policy "Active banners are readable" on public.banners
for select to anon, authenticated using (is_active = true);

create policy "Users read own profile" on public.profiles
for select to authenticated using ((select auth.uid()) = id);

create policy "Users update own profile" on public.profiles
for update to authenticated using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Users read own addresses" on public.addresses
for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users add own addresses" on public.addresses
for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users update own addresses" on public.addresses
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users delete own addresses" on public.addresses
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Users read own orders" on public.orders
for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users read own order items" on public.order_items
for select to authenticated using (
  exists (select 1 from public.orders o
          where o.id = order_id and o.user_id = (select auth.uid()))
);

create policy "Users manage own favorites" on public.favorites
for all to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- NOTE: order creation, inventory decrement, role assignment, and admin
-- operations should be implemented through trusted server-side functions.
-- Do not allow customers to set totals or change order status from the browser.
