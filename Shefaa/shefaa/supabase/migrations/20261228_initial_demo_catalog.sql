-- Shefaa Pharmacy: initial demo-only schema
-- This schema intentionally provides a sample catalogue and user favourites.
-- It does NOT implement medicine ordering, dispensing, payment, or fulfilment.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  name_en text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name_ar text not null,
  name_en text not null,
  description_ar text,
  description_en text,
  image_url text,
  display_price numeric(10,2) check (display_price is null or display_price >= 0),
  is_demo_item boolean not null default true,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_language text not null default 'ar' check (preferred_language in ('ar','en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title_ar text not null,
  title_en text not null,
  subtitle_ar text,
  subtitle_en text,
  image_url text,
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.favorites enable row level security;
alter table public.banners enable row level security;

revoke all on public.categories, public.products, public.profiles, public.favorites, public.banners from anon, authenticated;
grant select on public.categories, public.products, public.banners to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.favorites to authenticated;

create policy "Public can read active categories"
on public.categories for select to anon, authenticated
using (is_active = true);

create policy "Public can read active demo products"
on public.products for select to anon, authenticated
using (is_active = true and is_demo_item = true);

create policy "Public can read active banners"
on public.banners for select to anon, authenticated
using (is_active = true);

create policy "Users can read own profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

create policy "Users can create own profile"
on public.profiles for insert to authenticated
with check ((select auth.uid()) = id);

create policy "Users can update own profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Users can delete own profile"
on public.profiles for delete to authenticated
using ((select auth.uid()) = id);

create policy "Users can read own favorites"
on public.favorites for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can add own favorites"
on public.favorites for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can remove own favorites"
on public.favorites for delete to authenticated
using ((select auth.uid()) = user_id);
