-- AngurBari — Supabase PostgreSQL Schema, RLS Policies & Storage Bucket
-- Run this in Supabase SQL Editor first, then run supabase/seed.sql

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================
-- 1. CATEGORIES
-- ============================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_bn text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_slug on public.categories (slug);
create index if not exists idx_categories_active on public.categories (is_active, sort_order);

-- ============================================================
-- 2. PRODUCTS
-- ============================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  name text not null,
  name_bn text not null,
  slug text not null unique,
  description text not null default '',
  description_bn text,
  price integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price is null or compare_at_price >= 0),
  unit text not null default '1 kg',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  image_url text not null,
  gallery_urls text[] not null default '{}',
  badge text,
  care_guide text,
  origin text,
  variety text not null default '',
  highlights text[] not null default '{}',
  specifications jsonb not null default '{}'::jsonb,
  delivery_info text not null default '',
  guarantee_text text not null default '',
  faqs jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_category on public.products (category_id);
create index if not exists idx_products_active_featured on public.products (is_active, is_featured);

-- ============================================================
-- 3. ORDERS
-- ============================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  shipping_address text not null,
  district text not null default 'Dhaka',
  delivery_zone text not null default 'dhaka' check (delivery_zone in ('dhaka', 'outside_dhaka')),
  payment_method text not null default 'cod' check (payment_method in ('cod', 'bkash', 'nagad')),
  payment_trx_id text,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending_verification', 'paid')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')),
  subtotal integer not null default 0 check (subtotal >= 0),
  delivery_charge integer not null default 0 check (delivery_charge >= 0),
  discount_amount integer not null default 0 check (discount_amount >= 0),
  total integer not null default 0 check (total >= 0),
  notes text,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_number on public.orders (order_number);
create index if not exists idx_orders_phone on public.orders (customer_phone);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- ============================================================
-- 4. ORDER ITEMS
-- ============================================================
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  product_name_bn text,
  product_image text,
  unit text,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total integer not null check (line_total >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- ============================================================
-- 5. STORE SETTINGS (Singleton row with id = 'default')
-- ============================================================
create table if not exists public.store_settings (
  id text primary key default 'default',
  store_name text not null default 'AngurBari',
  store_name_bn text not null default 'আঙ্গুরবাড়ি',
  tagline text not null default 'Fresh Bangladeshi Grapes, Grafted Saplings & Home Vineyard Kits',
  tagline_bn text not null default 'দেশি বাগানের তাজা আঙ্গুর, কলমের চারা ও ছাদবাগান গ্রো কিট',
  logo_url text,
  hero_title text not null default 'Sweet Bangladeshi Grapes & Rooftop Saplings',
  hero_title_bn text not null default 'দেশি বাগানের মিষ্টি আঙ্গুর ও ছাদবাগানের কলমের চারা',
  hero_subtitle text not null default 'Hand-harvested chemical-free grapes, climate-adapted grafted grapevines, and complete organic grow kits delivered fresh across Bangladesh.',
  hero_subtitle_bn text not null default 'বাগান থেকে সরাসরি সংগ্রহকৃত ফরমালিনমুক্ত মিষ্টি আঙ্গুর, পরীক্ষিত কলমের চারা এবং সম্পূর্ণ ছাদবাগান গ্রো কিট—সারা বাংলাদেশে হোম ডেলিভারি।',
  hero_image_url text not null default '/images/hero-vineyard.png',
  phone text not null default '01711-000000',
  whatsapp text not null default '8801711000000',
  email text not null default 'hello@angurbari.com',
  address text not null default 'House 14, Road 6, Dhanmondi, Dhaka 1205, Bangladesh',
  facebook_url text not null default 'https://facebook.com/angurbari',
  instagram_url text not null default 'https://instagram.com/angurbari',
  youtube_url text not null default 'https://youtube.com/@angurbari',
  google_maps_url text not null default 'https://maps.google.com/?q=Dhanmondi+Dhaka+Bangladesh',
  dhaka_delivery_charge integer not null default 70,
  outside_dhaka_delivery_charge integer not null default 130,
  free_delivery_threshold integer not null default 1500,
  delivery_time_dhaka text not null default '২৪ ঘণ্টার মধ্যে',
  delivery_time_outside text not null default '২–৩ কর্মদিবসের মধ্যে',
  cod_enabled boolean not null default true,
  bkash_number text not null default '01711-000000',
  nagad_number text not null default '01711-000000',
  payment_instructions text not null default 'বিকাশ বা নগদে Send Money করে Transaction ID (TrxID) চেকআউট ফর্মে দিন। ক্যাশ অন ডেলিভারি (COD) সারা বাংলাদেশে উপলব্ধ।',
  announcement_bar text not null default '৳১,৫০০+ অর্ডারে ফ্রি ডেলিভারি! ঢাকার ভেতরে ২৪ ঘণ্টায় তাজা আঙ্গুর হোম ডেলিভারি।',
  is_announcement_active boolean not null default true,
  seo_title text not null default 'AngurBari | Fresh Bangladeshi Grapes, Grafted Saplings & Rooftop Grow Kits',
  seo_description text not null default 'Order chemical-free sweet green, black & red grapes, climate-adapted Baikunur & Black Magic grape saplings, and organic rooftop grow kits anywhere in Bangladesh.',
  seo_keywords text not null default 'AngurBari, আঙ্গুরবাড়ি, fresh grapes Bangladesh, grape sapling Dhaka, আঙ্গুরের চারা, ছাদবাগান আঙ্গুর, Baikunur grape plant, organic grow kit',
  og_image_url text not null default '/images/green-grapes.png',
  google_site_verification text not null default '',
  updated_at timestamptz not null default now()
);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_settings enable row level security;

-- Categories: public can read active categories; authenticated admin has full access
drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
  on public.categories for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Authenticated admin full access on categories" on public.categories;
create policy "Authenticated admin full access on categories"
  on public.categories for all
  to authenticated
  using (true)
  with check (true);

-- Products: public can read active products; authenticated admin has full access
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Authenticated admin full access on products" on public.products;
create policy "Authenticated admin full access on products"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

-- Orders: public can insert new orders; authenticated admin has full access
-- Note: Public order tracking is served via server-side API route using service role
-- after validating order_number (+ optional phone).
drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders"
  on public.orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admin full access on orders" on public.orders;
create policy "Authenticated admin full access on orders"
  on public.orders for all
  to authenticated
  using (true)
  with check (true);

-- Order items: public can insert items; authenticated admin has full access
drop policy if exists "Public can create order items" on public.order_items;
create policy "Public can create order items"
  on public.order_items for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admin full access on order items" on public.order_items;
create policy "Authenticated admin full access on order items"
  on public.order_items for all
  to authenticated
  using (true)
  with check (true);

-- Store settings: public can read settings; authenticated admin has full access
drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated admin full access on store settings" on public.store_settings;
create policy "Authenticated admin full access on store settings"
  on public.store_settings for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================
-- SUPABASE STORAGE: product-images bucket
-- ============================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read product images" on storage.objects;
create policy "Public can read product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Authenticated can upload product images" on storage.objects;
create policy "Authenticated can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Authenticated can update product images" on storage.objects;
create policy "Authenticated can update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

drop policy if exists "Authenticated can delete product images" on storage.objects;
create policy "Authenticated can delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');
