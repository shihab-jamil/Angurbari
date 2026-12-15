import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  Leaf,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
  Sprout,
  Star,
  Truck,
} from "lucide-react";
import StorefrontShell from "@/components/StorefrontShell";
import AllProductsShowcase from "@/components/AllProductsShowcase";
import {
  FadeInUp,
  FloatingBadge,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import { getCategories, getProducts, getStoreSettings } from "@/lib/data";
import { formatBDT } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, allProducts, settings] = await Promise.all([
    getCategories(),
    getProducts({ sort: "featured" }),
    getStoreSettings(),
  ]);

  const waDigits = settings.whatsapp
    .replace(/[^\d]/g, "")
    .replace(/^0/, "880");

  const heroTitle =
    settings.hero_title_bn ||
    "তাজা, মিষ্টি আঙ্গুর ও ছাদবাগানের সেরা চারা এখন এক ক্লিকে";
  const heroSubtitle =
    settings.hero_subtitle_bn ||
    "বাংলাদেশের নিজস্ব পার্টনার বাগান থেকে বাছাইকৃত কেমিক্যালমুক্ত তাজা আঙ্গুর, কলমের মিষ্টি আঙ্গুরগাছের চারা এবং ছাদবাগানের কমপ্লিট গ্রো কিট—সারাদেশে ১০০% ক্যাশ অন ডেলিভারিতে।";
  const heroImage = settings.hero_image_url || "/images/hero-vineyard.png";

  return (
    <StorefrontShell settings={settings}>
      {/* Editorial Vineyard Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream via-cream to-cream-dark/55 border-b border-border-warm/80">
        {/* Subtle Organic Vineyard Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 w-[420px] h-[420px] rounded-full bg-grape-soft/65 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-24 w-80 h-80 rounded-full bg-leaf-soft/70 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <FadeInUp delay={0.04} y={14}>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-leaf-soft border border-leaf/20 text-leaf-dark text-xs sm:text-sm font-semibold font-bangla">
                  <Leaf className="w-4 h-4 text-leaf shrink-0" />
                  <span>বাগান থেকে সরাসরি আপনার ঘরে · ফরমালিনমুক্ত</span>
                </div>
              </FadeInUp>

              <FadeInUp delay={0.1} y={18}>
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-ink font-bangla leading-[1.18] tracking-tight text-balance">
                  {heroTitle}
                </h1>
              </FadeInUp>

              <FadeInUp delay={0.16} y={18}>
                <p className="text-base sm:text-lg text-ink-muted font-bangla leading-relaxed max-w-xl">
                  {heroSubtitle}
                </p>
              </FadeInUp>

              {/* Hero CTAs */}
              <FadeInUp delay={0.22} y={16}>
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <a
                    href="#all-products"
                    className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 min-h-[48px] rounded-full bg-grape hover:bg-grape-dark text-white font-semibold text-base font-bangla shadow-md shadow-grape/20 transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <span>এখনই অর্ডার করুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <Link
                    href="/shop?category=grape-saplings"
                    className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[48px] rounded-full bg-surface hover:bg-leaf-soft border border-border-warm hover:border-leaf/30 text-ink hover:text-leaf-dark font-semibold text-base font-bangla transition-colors"
                  >
                    <Sprout className="w-4 h-4 text-leaf" />
                    <span>আঙ্গুরের চারা দেখুন</span>
                  </Link>
                </div>
              </FadeInUp>

              {/* Micro Trust Signals */}
              <FadeInUp delay={0.28} y={14}>
                <div className="pt-5 grid grid-cols-3 gap-3 sm:gap-5 max-w-lg border-t border-border-warm">
                  <div>
                    <p className="text-sm sm:text-base font-bold text-grape font-bangla">
                      ১০০% তাজা
                    </p>
                    <p className="text-xs text-ink-muted font-bangla mt-0.5">
                      কেমিক্যাল ও ফরমালিনমুক্ত
                    </p>
                  </div>
                  <div>
                    <p className="text-sm sm:text-base font-bold text-leaf font-bangla">
                      ক্যাশ অন ডেলিভারি
                    </p>
                    <p className="text-xs text-ink-muted font-bangla mt-0.5">
                      হাতে পেয়ে টাকা দিন
                    </p>
                  </div>
                  <div>
                    <p className="text-sm sm:text-base font-bold text-ink font-bangla">
                      ৬৪ জেলায়
                    </p>
                    <p className="text-xs text-ink-muted font-bangla mt-0.5">
                      নিরাপদ হোম ডেলিভারি
                    </p>
                  </div>
                </div>
              </FadeInUp>
            </div>

            {/* Hero Editorial Visual */}
            <FadeInUp delay={0.14} y={24} className="lg:col-span-6">
              <div className="relative">
                <div className="rounded-[28px] overflow-hidden border-4 border-surface shadow-2xl shadow-grape/15 aspect-[4/3] bg-cream-dark">
                  <img
                    src={heroImage}
                    alt={settings.store_name_bn || "আঙ্গুরবাড়ি তাজা আঙ্গুর বাগান"}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Floating Harvest Badge */}
                <FloatingBadge
                  amplitude={5}
                  duration={4.2}
                  className="absolute -bottom-5 left-4 sm:left-6 right-4 sm:right-auto max-w-sm"
                >
                  <div className="bg-surface/95 backdrop-blur-md border border-border-warm rounded-2xl p-3.5 sm:p-4 shadow-lg flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-grape-soft text-grape flex items-center justify-center shrink-0">
                      <BadgeCheck className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink font-bangla">
                        আজকের তাজা বাগান সংগ্রহ
                      </p>
                      <p className="text-xs text-ink-muted font-bangla truncate">
                        রাজশাহী ও চাঁপাইনবাবগঞ্জ পার্টনার ভিনিয়ার্ড
                      </p>
                    </div>
                  </div>
                </FloatingBadge>
              </div>
            </FadeInUp>
          </div>
        </div>
      </section>

      {/* Category Showcase Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink font-bangla tracking-tight">
              আমাদের ক্যাটাগরি সমূহ
            </h2>
            <p className="mt-1 text-sm sm:text-base text-ink-muted font-bangla">
              আপনার পছন্দের ক্যাটাগরি থেকে সহজেই তাজা আঙ্গুর ও ছাদবাগানের পণ্য
              বাছাই করুন।
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-grape hover:text-grape-dark font-bangla"
          >
            <span>সকল পণ্য দেখুন</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <StaggerItem key={cat.id}>
              <Link
                href={`/shop?category=${cat.slug}`}
                className="group relative rounded-3xl overflow-hidden bg-surface border border-border-warm shadow-xs hover:shadow-xl hover:shadow-grape/10 hover:border-grape/30 transition-all duration-300 flex flex-col h-full"
              >
                <div className="aspect-[16/10] bg-cream-dark overflow-hidden relative">
                  <img
                    src={cat.image_url || "/images/green-grapes.png"}
                    alt={cat.name_bn}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/15 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                    <div>
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-cream/85">
                        {cat.name}
                      </span>
                      <h3 className="text-xl font-bold text-white font-bangla leading-tight">
                        {cat.name_bn}
                      </h3>
                    </div>
                    <span className="w-10 h-10 rounded-full bg-cream/95 text-grape flex items-center justify-center group-hover:bg-grape group-hover:text-white transition-colors shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
                {cat.description && (
                  <div className="p-4 sm:p-5 flex-1 flex items-center">
                    <p className="text-sm text-ink-muted line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                )}
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Interactive All-in-One Products Showcase */}
      <AllProductsShowcase categories={categories} products={allProducts} />

      {/* Trust & Quality Section */}
      <section className="my-8 bg-cream-dark/70 border-y border-border-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <FadeInUp className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink font-bangla tracking-tight">
              কেন আঙ্গুরবাড়ি থেকে অর্ডার করবেন?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-ink-muted font-bangla leading-relaxed">
              প্রতিটি আঙ্গুরের থোকা ও কলমের চারা আমরা বাগান থেকে নিজ হাতে যাচাই
              করে নিরাপদ প্যাকেজিংয়ে পাঠাই।
            </p>
          </FadeInUp>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StaggerItem>
              <div className="bg-surface rounded-2xl p-6 border border-border-warm shadow-2xs h-full">
                <div className="w-12 h-12 rounded-2xl bg-leaf-soft text-leaf flex items-center justify-center mb-4">
                  <Leaf className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-ink font-bangla">
                  তাজা বাগান থেকে সংগ্রহ
                </h3>
                <p className="mt-2 text-sm text-ink-muted font-bangla leading-relaxed">
                  সরাসরি পার্টনার ভিনিয়ার্ড থেকে সংগৃহীত শতভাগ কেমিক্যাল ও
                  ফরমালিনমুক্ত মিষ্টি আঙ্গুর।
                </p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="bg-surface rounded-2xl p-6 border border-border-warm shadow-2xs h-full">
                <div className="w-12 h-12 rounded-2xl bg-grape-soft text-grape flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-ink font-bangla">
                  ১০০% ক্যাশ অন ডেলিভারি
                </h3>
                <p className="mt-2 text-sm text-ink-muted font-bangla leading-relaxed">
                  অগ্রিম টাকা ছাড়াই অর্ডার করুন। পণ্য হাতে পেয়ে দেখে-শুনে মূল্য
                  পরিশোধের নিশ্চয়তা।
                </p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="bg-surface rounded-2xl p-6 border border-border-warm shadow-2xs h-full">
                <div className="w-12 h-12 rounded-2xl bg-leaf-soft text-leaf flex items-center justify-center mb-4">
                  <PackageCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-ink font-bangla">
                  নিরাপদ চারা প্যাকেজিং
                </h3>
                <p className="mt-2 text-sm text-ink-muted font-bangla leading-relaxed">
                  জীবন্ত আঙ্গুরের চারা ও ফলের জন্য বিশেষ বায়ু-চলাচলযুক্ত ও
                  কুশনড বক্স প্যাকেজিং।
                </p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="bg-surface rounded-2xl p-6 border border-border-warm shadow-2xs h-full">
                <div className="w-12 h-12 rounded-2xl bg-grape-soft text-grape flex items-center justify-center mb-4">
                  <Truck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-ink font-bangla">
                  সারাদেশে হোম ডেলিভারি
                </h3>
                <p className="mt-2 text-sm text-ink-muted font-bangla leading-relaxed">
                  ঢাকার ভিতরে {settings.delivery_time_dhaka || "২৪ ঘণ্টায়"} এবং
                  সারা বাংলাদেশে{" "}
                  {settings.delivery_time_outside || "৪৮–৭২ ঘণ্টায়"} দ্রুত
                  ডেলিভারি।
                </p>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* Payment & Delivery Info Card + Farm Location & Google Maps CTA */}
      <section
        id="contact"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Payment & Delivery Info Card */}
          <FadeInUp className="lg:col-span-7 bg-surface rounded-3xl border border-border-warm p-6 sm:p-8 shadow-xs flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-grape-soft text-grape text-xs font-bold font-bangla">
                <CreditCard className="w-3.5 h-3.5" />
                <span>ডেলিভারি ও পেমেন্ট তথ্য</span>
              </div>
              <h2 className="mt-3 text-2xl font-extrabold text-ink font-bangla">
                সহজ অর্ডার, নিরাপদ ডেলিভারি
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted font-bangla leading-relaxed">
                {settings.payment_instructions ||
                  "কোনো ঝামেলা ছাড়াই ওয়েবসাইট অথবা ফোনে অর্ডার করুন। আমরা ক্যাশ অন ডেলিভারি এবং মোবাইল ব্যাংকিং উভয়ই গ্রহণ করি।"}
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-cream p-4 border border-border-warm">
                  <p className="text-xs font-semibold text-ink-muted font-bangla">
                    ঢাকা সিটির ভিতরে ডেলিভারি
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-grape tabular-nums">
                    {formatBDT(settings.dhaka_delivery_charge)}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-ink-muted font-bangla">
                    <Clock className="w-3.5 h-3.5 text-grape shrink-0" />
                    <span>
                      {settings.delivery_time_dhaka || "২৪ ঘণ্টার মধ্যে হোম ডেলিভারি"}
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl bg-cream p-4 border border-border-warm">
                  <p className="text-xs font-semibold text-ink-muted font-bangla">
                    ঢাকার বাইরে (সারাদেশে)
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-leaf tabular-nums">
                    {formatBDT(settings.outside_dhaka_delivery_charge)}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-ink-muted font-bangla">
                    <Clock className="w-3.5 h-3.5 text-leaf shrink-0" />
                    <span>
                      {settings.delivery_time_outside ||
                        "৪৮–৭২ ঘণ্টার মধ্যে কুরিয়ার হোম ডেলিভারি"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-border-warm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold font-bangla">
                {settings.cod_enabled && (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-leaf-soft text-leaf-dark">
                    <Check className="w-3.5 h-3.5" />
                    <span>ক্যাশ অন ডেলিভারি (COD)</span>
                  </span>
                )}
                {settings.bkash_number && (
                  <span className="px-3 py-1.5 rounded-full bg-[#FCE4EC] text-[#AD1457] tabular-nums">
                    bKash: {settings.bkash_number}
                  </span>
                )}
                {settings.nagad_number && (
                  <span className="px-3 py-1.5 rounded-full bg-[#FFF3E0] text-[#E65100] tabular-nums">
                    Nagad: {settings.nagad_number}
                  </span>
                )}
              </div>

              {settings.free_delivery_threshold > 0 && (
                <p className="inline-flex items-center gap-1 text-xs font-bold text-leaf font-bangla tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-leaf text-leaf shrink-0" />
                  <span>
                    {formatBDT(settings.free_delivery_threshold)}+ অর্ডারে ফ্রি
                    ডেলিভারি
                  </span>
                </p>
              )}
            </div>
          </FadeInUp>

          {/* Farm Location & Support Card */}
          <FadeInUp
            delay={0.08}
            className="lg:col-span-5 bg-gradient-to-br from-grape to-grape-dark text-cream rounded-3xl p-6 sm:p-8 shadow-lg flex flex-col justify-between"
          >
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-semibold font-bangla">
                ফার্ম ও কাস্টমার সাপোর্ট
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-white font-bangla">
                সরাসরি কথা বলুন বা বাগান ভিজিট করুন
              </h2>
              <p className="mt-2 text-sm text-cream/80 font-bangla leading-relaxed">
                চারা রোপণ, যত্ন কিংবা আপনার অর্ডারের আপডেট জানতে প্রতিদিন সকাল
                ৯টা থেকে রাত ১০টা পর্যন্ত আমাদের কল বা WhatsApp করুন।
              </p>

              <div className="mt-6 space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-leaf-soft shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-cream/65 font-bangla">
                      বাগান ও ডিসপ্যাচ ঠিকানা
                    </p>
                    <p className="font-medium text-white font-bangla">
                      {settings.address}
                    </p>
                    {settings.google_maps_url && (
                      <a
                        href={settings.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-leaf-soft hover:text-white underline underline-offset-4 font-bangla"
                      >
                        <span>Google Maps-এ লোকেশন দেখুন</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-leaf-soft shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-cream/65 font-bangla">
                      হটলাইন নম্বর
                    </p>
                    <a
                      href={`tel:${settings.phone}`}
                      className="font-bold text-white hover:underline tabular-nums"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-xl bg-white text-grape hover:bg-cream font-semibold text-sm font-bangla transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>কল করুন</span>
              </a>
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold text-sm font-bangla transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp করুন</span>
              </a>
            </div>
          </FadeInUp>
        </div>
      </section>
    </StorefrontShell>
  );
}
