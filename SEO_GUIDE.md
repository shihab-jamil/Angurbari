# AngurBari SEO & Google Search Console Guide (এসইও এবং গুগল সার্চ কনসোল গাইড)

এই গাইডটি অনুসরণ করে আপনি **AngurBari (আঙ্গুরবাড়ি)** ওয়েবসাইটটি দ্রুত Google Search-এ ইনডেক্স করাতে এবং **"আঙ্গুরবাড়ি"**, **"আঙ্গুরগাছের চারা"**, **"তাজা আঙ্গুর ঢাকা"**, **"fresh grapes Bangladesh"**, **"rooftop grape grow kit"**-এর মতো বাংলা ও ইংরেজি কীওয়ার্ডে র‍্যাংক বাড়াতে পারবেন।

---

## 1. Built-in SEO Features (অটোমেটিক এসইও ফিচারসমূহ)

AngurBari already ships with complete technical SEO out of the box:

- **Dynamic Metadata (`src/app/layout.tsx`)**: Reads `seo_title`, `seo_description`, `seo_keywords`, `og_image_url`, and `google_site_verification` directly from **Admin → Settings → SEO**.
- **Rich Structured Data / JSON-LD (`src/lib/seo.ts`, `src/components/JsonLd.tsx`)**:
  - `Store` / `LocalBusiness` schema (Dhaka address, phone, social links, BDT currency, price range `৳৳`)
  - `WebSite` schema with Google Sitelinks `SearchAction` (`/shop?q={search_term_string}`)
  - `Product` + `Offer` (BDT price & live `InStock`/`OutOfStock`) + `FAQPage` schema on product pages
  - `BreadcrumbList` & `CollectionPage` (`ItemList`) schemas
- **Dynamic Sitemap (`/sitemap.xml`)**: Automatically includes `/`, `/shop`, all active categories (`/shop?category=<slug>`), and all active products (`/product/<slug>`).
- **Crawl Rules (`/robots.txt`)**: Allows public storefront pages and blocks `/admin`, `/api`, `/checkout`, and `/order` from search indexing.
- **Open Graph & Social Cards (`/opengraph-image`)**: Generates a 1200×630 branded preview banner for Facebook, WhatsApp, Messenger, and X.
- **Web App Manifest (`/manifest.webmanifest`)**: Mobile PWA metadata with AngurBari brand colors.

---

## 2. Set Your Production Domain (প্রোডাকশন ডোমেইন সেট করুন)

Before verifying with Google, set `NEXT_PUBLIC_SITE_URL` in your hosting environment (e.g., Vercel → Project Settings → Environment Variables):

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

> **বাংলা টিপস:** ডোমেইনের শেষে কোনো `/` (স্ল্যাশ) দেবেন না। ডোমেইন সেট করার পর সাইটটি একবার Redeploy করুন যাতে `sitemap.xml`, `robots.txt` এবং `canonical` URL সঠিক ডোমেইন দেখায়।

---

## 3. Verify AngurBari in Google Search Console (গুগল সার্চ কনসোলে ভেরিফাই করুন)

কোনো কোড এডিট না করেই অ্যাডমিন প্যানেল থেকে ২ মিনিটে গুগল ভেরিফিকেশন করা যাবে:

1. Go to [Google Search Console](https://search.google.com/search-console) and sign in with your Google account.
2. Click **Add Property** → choose **URL prefix** → enter your full site URL (e.g., `https://angurbari.vercel.app` or `https://angurbari.com`) → click **Continue**.
3. Under **Other verification methods**, expand **HTML tag**.
4. Google will show a tag like:
   ```html
   <meta name="google-site-verification" content="AbCdEfGhIjKlMnOpQrStUvWxYz123456" />
   ```
5. Copy **only the `content` value** (for example: `AbCdEfGhIjKlMnOpQrStUvWxYz123456`).
6. Open your AngurBari Admin Dashboard → **Settings (সেটিংস)** → **SEO** section → paste the code into **Google Site Verification** → click **Save Settings**.
   - *(Optional alternative: set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in your Vercel environment variables and redeploy.)*
7. Return to Google Search Console and click **Verify**. You should see a green **"Ownership verified"** confirmation.

---

## 4. Submit `/sitemap.xml` (সাইটম্যাপ সাবমিট করুন)

ভেরিফিকেশন সম্পন্ন হওয়ার সাথে সাথে সাইটম্যাপ সাবমিট করুন:

1. In Google Search Console left sidebar, click **Sitemaps**.
2. In the **Add a new sitemap** box, enter:
   ```text
   sitemap.xml
   ```
3. Click **Submit**.
4. Verify that the status shows **Success** and lists your discovered URLs (homepage, shop, categories, and all active products).

> **নোট:** নতুন কোনো পণ্য বা ক্যাটাগরি অ্যাডমিন প্যানেল থেকে যোগ করলে `/sitemap.xml` স্বয়ংক্রিয়ভাবে আপডেট হয়ে যাবে।

---

## 5. Get Indexed Fast (দ্রুত গুগলে ইনডেক্স করানোর উপায়)

1. **Request Indexing for Key Pages**:
   - In Google Search Console, paste your homepage URL (`/`) into the top **Inspect any URL** search bar.
   - Click **Request Indexing**.
   - Repeat for `/shop` and your top 3–5 best-selling product pages (`/product/...`).
2. **Validate Rich Results**:
   - Test your homepage and a product URL in [Google Rich Results Test](https://search.google.com/test/rich-results) to confirm `Product`, `FAQPage`, `Store`, and `BreadcrumbList` are detected cleanly.
3. **Refresh Facebook & WhatsApp Link Previews**:
   - Paste your site URL into the [Meta Sharing Debugger](https://developers.facebook.com/tools/debug/) and click **Scrape Again** whenever you update your OG image or SEO title in Admin Settings.
4. **Add Real Social & Map Links**:
   - In **Admin → Settings**, fill in your live Facebook Page, Instagram, YouTube, and Google Maps URL. These feed directly into `sameAs` and `hasMap` in your Organization JSON-LD, strengthening local Dhaka/Bangladesh trust signals.

---

## 6. Bangla & English Content Checklist (বাংলা ও ইংরেজি এসইও টিপস)

- **Bilingual Product Titles**: Always fill both English `Name` and Bengali `Name (বাংলা)` (e.g., `Baikunur Grafted Grape Sapling` + `বাইকুনুর কলমের আঙ্গুর চারা`).
- **Product FAQs**: Add 2–4 real customer questions in Bengali/English for each product. AngurBari automatically converts these into Google `FAQPage` rich snippets.
- **Keep Stock Updated**: Out-of-stock products automatically emit `OutOfStock` in Product Schema so shoppers see accurate availability on Google.
- **Unique Meta Title & Description**: Keep your Admin **SEO Title** under ~60 characters and **SEO Description** around 140–160 characters, naturally including both `AngurBari` and `আঙ্গুরবাড়ি`.
