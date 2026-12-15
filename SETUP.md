# AngurBari (আঙ্গুরবাড়ি) — Setup & Deployment Guide

AngurBari works out-of-the-box in **Demo Mode** (using a local JSON store `.angurbari-demo-data.json` with pre-seeded products, orders, and admin login `admin@angurbari.com` / `angurbari123`).

When you are ready for production, follow this guide to connect **Supabase** (PostgreSQL + Storage + Auth) and deploy on **Vercel** with a custom domain.

---

## 1. Local Development (লোকাল ডেভেলপমেন্ট)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront and [http://localhost:3000/admin](http://localhost:3000/admin) for the Admin Portal.

- **Demo Admin Login:** `admin@angurbari.com` / `angurbari123`
- No database setup is required to test products, checkout, order tracking, image upload, and store settings locally.

---

## 2. Supabase Setup (সুপাবেজ ডাটাবেজ ও স্টোরেজ সেটআপ)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard:
   - First, paste and run the entire contents of `supabase/schema.sql`.
     - This creates `categories`, `products`, `orders`, `order_items`, `store_settings`, RLS policies, and the public `product-images` storage bucket.
   - Next, paste and run `supabase/seed.sql` to populate the 3 categories, 8 AngurBari products, and default store settings.
3. **Create your Admin User (অ্যাডমিন অ্যাকাউন্ট তৈরি):**
   - Go to **Authentication -> Users -> Add user -> Create new user**.
   - Enter your admin email & strong password and enable **Auto Confirm User**.
   - You will use this email/password to sign in at `/admin/login`.
4. Copy your API credentials from **Project Settings -> API**:
   - `Project URL` -> `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret key -> `SUPABASE_SERVICE_ROLE_KEY`

Create `.env.local` (based on `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
NEXT_PUBLIC_SITE_URL=https://angurbari.com
```

Once `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set, AngurBari automatically switches from Demo Mode to live Supabase Mode!

---

## 3. Deploy to Vercel (ভার্সেল ডিপ্লয়মেন্ট ও কাস্টম ডোমেইন)

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Add the environment variables from Step 2 in **Project Settings -> Environment Variables**.
4. Click **Deploy**.
5. **Keep Supabase Free Tier Awake:**
   - `vercel.json` includes a Vercel Cron Job that pings `/api/health` every 3 days (`0 6 */3 * *`) so your Supabase free-tier database never auto-pauses from inactivity.
6. **Connect a Custom Domain (কাস্টম ডোমেইন যুক্ত করা):**
   - In Vercel, open **Project Settings -> Domains** and add your domain (e.g., `angurbari.com` and `www.angurbari.com`).
   - Update your DNS records at your registrar (A record `76.76.21.21` for root domain and CNAME `cname.vercel-dns.com` for `www`).
   - Update `NEXT_PUBLIC_SITE_URL` to your live domain for accurate Facebook/WhatsApp OpenGraph link previews.
