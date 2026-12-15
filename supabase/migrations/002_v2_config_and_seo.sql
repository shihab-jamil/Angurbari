-- AngurBari Migration 002: v2 Store Configuration, SEO & Rich Product Details
-- Safe to run on an existing AngurBari Supabase database (idempotent).

-- ============================================================
-- 1. PRODUCTS — Rich detail fields
-- ============================================================
alter table public.products
  add column if not exists variety text not null default '',
  add column if not exists highlights text[] not null default '{}',
  add column if not exists specifications jsonb not null default '{}'::jsonb,
  add column if not exists delivery_info text not null default '',
  add column if not exists guarantee_text text not null default '',
  add column if not exists faqs jsonb not null default '[]'::jsonb;

-- ============================================================
-- 2. STORE SETTINGS — Brand, Hero, Social, Delivery, Payment & SEO
-- ============================================================
alter table public.store_settings
  add column if not exists logo_url text,
  add column if not exists hero_title text not null default 'Sweet Bangladeshi Grapes & Rooftop Saplings',
  add column if not exists hero_title_bn text not null default 'দেশি বাগানের মিষ্টি আঙ্গুর ও ছাদবাগানের কলমের চারা',
  add column if not exists hero_subtitle text not null default 'Hand-harvested chemical-free grapes, climate-adapted grafted grapevines, and complete organic grow kits delivered fresh across Bangladesh.',
  add column if not exists hero_subtitle_bn text not null default 'বাগান থেকে সরাসরি সংগ্রহকৃত ফরমালিনমুক্ত মিষ্টি আঙ্গুর, পরীক্ষিত কলমের চারা এবং সম্পূর্ণ ছাদবাগান গ্রো কিট—সারা বাংলাদেশে হোম ডেলিভারি।',
  add column if not exists hero_image_url text not null default '/images/hero-vineyard.png',
  add column if not exists instagram_url text not null default 'https://instagram.com/angurbari',
  add column if not exists youtube_url text not null default 'https://youtube.com/@angurbari',
  add column if not exists google_maps_url text not null default 'https://maps.google.com/?q=Dhanmondi+Dhaka+Bangladesh',
  add column if not exists delivery_time_dhaka text not null default '২৪ ঘণ্টার মধ্যে',
  add column if not exists delivery_time_outside text not null default '২–৩ কর্মদিবসের মধ্যে',
  add column if not exists cod_enabled boolean not null default true,
  add column if not exists payment_instructions text not null default 'বিকাশ বা নগদে Send Money করে Transaction ID (TrxID) চেকআউট ফর্মে দিন। ক্যাশ অন ডেলিভারি (COD) সারা বাংলাদেশে উপলব্ধ।',
  add column if not exists seo_title text not null default 'AngurBari | Fresh Bangladeshi Grapes, Grafted Saplings & Rooftop Grow Kits',
  add column if not exists seo_description text not null default 'Order chemical-free sweet green, black & red grapes, climate-adapted Baikunur & Black Magic grape saplings, and organic rooftop grow kits anywhere in Bangladesh.',
  add column if not exists seo_keywords text not null default 'AngurBari, আঙ্গুরবাড়ি, fresh grapes Bangladesh, grape sapling Dhaka, আঙ্গুরের চারা, ছাদবাগান আঙ্গুর, Baikunur grape plant, organic grow kit',
  add column if not exists og_image_url text not null default '/images/green-grapes.png',
  add column if not exists google_site_verification text not null default '';
