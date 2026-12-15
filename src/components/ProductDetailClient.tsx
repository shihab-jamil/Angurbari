"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  HelpCircle,
  Leaf,
  MapPin,
  MessageCircle,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Tag,
  Truck,
  X,
  Zap,
  ZoomIn,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatBDT, getDiscountPercent } from "@/lib/format";
import {
  EDITORIAL_EASE,
  FadeInUp,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import type { Product, StoreSettings } from "@/lib/types";
import ProductCard from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
  settings: StoreSettings;
}

export default function ProductDetailClient({
  product,
  relatedProducts,
  settings,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem, closeCart } = useCart();
  const prefersReduced = useReducedMotion();

  const gallery = useMemo(() => {
    const raw = [product.image_url, ...(product.gallery_urls ?? [])].filter(
      (url): url is string => Boolean(url && url.trim())
    );
    return Array.from(new Set(raw));
  }, [product.image_url, product.gallery_urls]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeImage = gallery[activeIndex] || product.image_url;
  const discount = getDiscountPercent(product.price, product.compare_at_price);
  const isOutOfStock = product.stock_quantity <= 0;
  const maxQty = Math.max(1, product.stock_quantity || 99);

  const specEntries = useMemo(() => {
    if (!product.specifications || typeof product.specifications !== "object") {
      return [];
    }
    return Object.entries(product.specifications).filter(
      ([k, v]) => k.trim() && v?.trim()
    );
  }, [product.specifications]);

  const highlights = useMemo(
    () => (product.highlights ?? []).filter((h) => h && h.trim()),
    [product.highlights]
  );

  const faqs = useMemo(
    () => (product.faqs ?? []).filter((f) => f && f.q?.trim() && f.a?.trim()),
    [product.faqs]
  );

  // Lightbox keyboard navigation & body scroll lock
  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight" && gallery.length > 1) {
        setActiveIndex((prev) => (prev + 1) % gallery.length);
      }
      if (e.key === "ArrowLeft" && gallery.length > 1) {
        setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, gallery.length]);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(product, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const handleDirectOrder = () => {
    if (isOutOfStock) return;
    addItem(product, quantity);
    closeCart();
    router.push("/checkout");
  };

  const waDigits = settings.whatsapp
    .replace(/[^\d]/g, "")
    .replace(/^0/, "880");
  const waText = encodeURIComponent(
    `আসসালামু আলাইকুম, আমি "${product.name_bn || product.name}" (${quantity} × ${product.unit}) অর্ডার করতে চাই।`
  );

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 md:pb-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-ink-muted font-bangla mb-6"
        >
          <Link href="/" className="hover:text-grape transition-colors">
            হোম
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link href="/shop" className="hover:text-grape transition-colors">
            শপ
          </Link>
          {product.category && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="hover:text-grape transition-colors"
              >
                {product.category.name_bn}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-ink font-medium truncate max-w-[200px] sm:max-w-xs">
            {product.name_bn || product.name}
          </span>
        </nav>

        {/* Main Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Interactive Image Gallery + Lightbox Trigger */}
          <div className="lg:col-span-6 space-y-3.5 lg:sticky lg:top-24">
            <div className="relative group aspect-[4/3] sm:aspect-square rounded-3xl overflow-hidden bg-cream-dark border border-border-warm shadow-sm">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage}
                  src={activeImage}
                  alt={product.name_bn || product.name}
                  initial={prefersReduced ? false : { opacity: 0.4, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0.4 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  onClick={() => setLightboxOpen(true)}
                  className="w-full h-full object-cover cursor-zoom-in"
                />
              </AnimatePresence>

              {/* Top-left Badge */}
              {product.badge && (
                <span className="absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-grape text-white text-xs font-bold shadow-xs">
                  <Sparkles className="w-3 h-3" />
                  <span>{product.badge}</span>
                </span>
              )}

              {/* Top-right Discount Badge */}
              {discount && !isOutOfStock && (
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-leaf text-white text-xs font-bold shadow-xs tabular-nums">
                  -{discount}% ছাড়
                </span>
              )}

              {/* Zoom Button */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="ছবি বড় করে দেখুন"
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface/90 backdrop-blur-md border border-border-warm text-xs font-semibold text-ink hover:text-grape shadow-sm transition-colors cursor-pointer font-bangla"
              >
                <ZoomIn className="w-4 h-4 text-grape" />
                <span>বড় করে দেখুন</span>
              </button>

              {/* Prev/Next Controls when multiple images */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (prev) => (prev - 1 + gallery.length) % gallery.length
                      )
                    }
                    aria-label="আগের ছবি"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface/85 backdrop-blur-sm border border-border-warm text-ink hover:text-grape flex items-center justify-center shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev + 1) % gallery.length)
                    }
                    aria-label="পরের ছবি"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface/85 backdrop-blur-sm border border-border-warm text-ink hover:text-grape flex items-center justify-center shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {gallery.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`ছবি ${idx + 1} দেখুন`}
                    className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      activeIndex === idx
                        ? "border-grape shadow-sm scale-[1.03]"
                        : "border-border-warm opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info, Highlights & Purchase Controls */}
          <div className="lg:col-span-6 space-y-6">
            {/* Category, Variety & Origin Badges */}
            <div className="flex flex-wrap items-center gap-2">
              {product.category && (
                <Link
                  href={`/shop?category=${product.category.slug}`}
                  className="px-3 py-1 rounded-full bg-grape-soft text-grape text-xs font-semibold font-bangla hover:bg-grape hover:text-white transition-colors"
                >
                  {product.category.name_bn}
                </Link>
              )}
              {product.variety && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cream-dark border border-border-warm text-ink text-xs font-semibold">
                  <Tag className="w-3.5 h-3.5 text-grape" />
                  <span>{product.variety}</span>
                </span>
              )}
              {product.origin && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-leaf-soft text-leaf-dark text-xs font-medium">
                  <MapPin className="w-3.5 h-3.5 text-leaf" />
                  <span>{product.origin}</span>
                </span>
              )}
            </div>

            {/* Title */}
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-ink font-bangla leading-tight tracking-tight">
                {product.name_bn || product.name}
              </h1>
              <p className="mt-1 text-sm sm:text-base text-ink-muted">
                {product.name}
              </p>
            </div>

            {/* Price, Unit & Stock Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-warm shadow-2xs space-y-3">
              <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
                <span className="text-3xl sm:text-4xl font-extrabold text-grape">
                  {formatBDT(product.price)}
                </span>
                {product.compare_at_price &&
                  product.compare_at_price > product.price && (
                    <>
                      <span className="text-lg text-ink-muted line-through">
                        {formatBDT(product.compare_at_price)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-leaf-soft text-leaf-dark text-xs font-bold font-bangla">
                        সাশ্রয়{" "}
                        {formatBDT(product.compare_at_price - product.price)}
                      </span>
                    </>
                  )}
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm pt-1">
                <span className="text-ink-muted font-bangla">
                  প্যাক/পরিমাণ:{" "}
                  <strong className="text-ink font-sans">{product.unit}</strong>
                </span>
                <span className="text-border-warm" aria-hidden="true">
                  |
                </span>
                {isOutOfStock ? (
                  <span className="text-red-600 font-semibold font-bangla">
                    বর্তমানে স্টক শেষ
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-leaf font-semibold font-bangla tabular-nums">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>স্টকে আছে ({product.stock_quantity}টি)</span>
                  </span>
                )}
              </div>
            </div>

            {/* Key Highlights Visual Checklist */}
            {highlights.length > 0 && (
              <div className="rounded-2xl bg-surface border border-border-warm p-5 space-y-3">
                <h2 className="text-sm font-bold text-ink font-bangla flex items-center gap-2">
                  <Award className="w-4 h-4 text-grape shrink-0" />
                  <span>মূল বৈশিষ্ট্যসমূহ</span>
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {highlights.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="flex items-start gap-2 text-sm text-ink font-bangla leading-snug"
                    >
                      <span className="w-5 h-5 rounded-full bg-leaf-soft text-leaf flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quantity & Primary CTAs */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-ink font-bangla">
                    পরিমাণ:
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-border-warm bg-surface">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={isOutOfStock || quantity <= 1}
                      aria-label="পরিমাণ কমান"
                      className="w-11 h-11 flex items-center justify-center text-ink hover:text-grape disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-11 text-center text-base font-bold text-ink tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(maxQty, q + 1))
                      }
                      disabled={isOutOfStock || quantity >= maxQty}
                      aria-label="পরিমাণ বাড়ান"
                      className="w-11 h-11 flex items-center justify-center text-ink hover:text-grape disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-right tabular-nums">
                  <p className="text-xs text-ink-muted font-bangla">
                    মোট মূল্য
                  </p>
                  <p className="text-xl font-extrabold text-grape">
                    {formatBDT(product.price * quantity)}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  whileTap={
                    prefersReduced || isOutOfStock ? undefined : { scale: 0.97 }
                  }
                  className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[50px] rounded-xl border-2 font-bold text-base font-bangla disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                    justAdded
                      ? "border-leaf bg-leaf-soft text-leaf-dark"
                      : "border-grape bg-grape-soft/70 hover:bg-grape-soft text-grape"
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>কার্টে যোগ হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      <span>কার্টে যোগ করুন</span>
                    </>
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleDirectOrder}
                  whileTap={
                    prefersReduced || isOutOfStock ? undefined : { scale: 0.97 }
                  }
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[50px] rounded-xl bg-grape hover:bg-grape-dark text-white font-bold text-base font-bangla shadow-md shadow-grape/20 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Zap className="w-5 h-5" />
                  <span>সরাসরি অর্ডার করুন</span>
                </motion.button>
              </div>

              {/* WhatsApp Quick Order */}
              <a
                href={`https://wa.me/${waDigits}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-leaf-soft hover:bg-leaf-soft/90 border border-leaf/25 text-leaf-dark font-semibold text-sm font-bangla transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-leaf" />
                <span>WhatsApp-এ সরাসরি অর্ডার করুন</span>
              </a>
            </div>

            {/* Delivery & Guarantee Card */}
            <div className="rounded-2xl bg-cream-dark/70 border border-border-warm p-5 space-y-3.5">
              <h2 className="text-sm font-bold text-ink font-bangla flex items-center gap-2">
                <Truck className="w-4 h-4 text-grape shrink-0" />
                <span>ডেলিভারি ও গ্যারান্টি তথ্য</span>
              </h2>

              <ul className="space-y-2.5 text-sm text-ink-muted font-bangla">
                {product.guarantee_text && (
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-leaf shrink-0 mt-0.5" />
                    <span className="text-ink font-medium">
                      {product.guarantee_text}
                    </span>
                  </li>
                )}

                {product.delivery_info && (
                  <li className="flex items-start gap-2.5">
                    <PackageCheck className="w-4 h-4 text-grape shrink-0 mt-0.5" />
                    <span>{product.delivery_info}</span>
                  </li>
                )}

                <li className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-leaf shrink-0 mt-0.5" />
                  <span className="tabular-nums">
                    ঢাকার ভিতরে{" "}
                    <strong className="text-ink font-sans">
                      {formatBDT(settings.dhaka_delivery_charge)}
                    </strong>{" "}
                    ({settings.delivery_time_dhaka || "২৪ ঘণ্টা"}) · ঢাকার বাইরে{" "}
                    <strong className="text-ink font-sans">
                      {formatBDT(settings.outside_dhaka_delivery_charge)}
                    </strong>{" "}
                    ({settings.delivery_time_outside || "৪৮–৭২ ঘণ্টা"})
                  </span>
                </li>

                {settings.free_delivery_threshold > 0 && (
                  <li className="flex items-start gap-2.5">
                    <Leaf className="w-4 h-4 text-leaf shrink-0 mt-0.5" />
                    <span className="tabular-nums">
                      <strong className="text-leaf font-sans">
                        {formatBDT(settings.free_delivery_threshold)}
                      </strong>{" "}
                      বা তার বেশি অর্ডারে সারাদেশে ফ্রি হোম ডেলিভারি!
                    </span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Rich Description, Specifications Table & Care Guide */}
        <FadeInUp className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Detailed Description */}
          <div
            className={`${
              product.care_guide ? "lg:col-span-7" : "lg:col-span-12"
            } bg-surface rounded-3xl border border-border-warm p-6 sm:p-8 space-y-4`}
          >
            <h2 className="text-xl font-bold text-ink font-bangla">
              পণ্যের বিস্তারিত বিবরণ
            </h2>
            {product.description_bn && (
              <p className="text-base text-ink font-bangla leading-relaxed">
                {product.description_bn}
              </p>
            )}
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Care & Planting Guide */}
          {product.care_guide && (
            <div className="lg:col-span-5 bg-leaf-soft/65 rounded-3xl border border-leaf/20 p-6 sm:p-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-leaf-dark font-bold font-bangla">
                <Sprout className="w-5 h-5 text-leaf shrink-0" />
                <h2 className="text-lg">সংরক্ষণ ও রোপণ গাইড (Care Guide)</h2>
              </div>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed font-bangla">
                {product.care_guide}
              </p>
            </div>
          )}
        </FadeInUp>

        {/* Specifications Table & Interactive FAQ Accordion */}
        {(specEntries.length > 0 || faqs.length > 0) && (
          <FadeInUp className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Specifications Table */}
            {specEntries.length > 0 && (
              <div
                className={`${
                  faqs.length > 0 ? "lg:col-span-5" : "lg:col-span-12"
                } bg-surface rounded-3xl border border-border-warm p-6 sm:p-8`}
              >
                <h2 className="text-xl font-bold text-ink font-bangla mb-5">
                  পণ্যের স্পেসিফিকেশন
                </h2>
                <div className="divide-y divide-border-warm rounded-2xl border border-border-warm overflow-hidden">
                  {specEntries.map(([key, value], idx) => (
                    <div
                      key={key}
                      className={`grid grid-cols-12 gap-3 px-4 py-3 text-sm ${
                        idx % 2 === 0 ? "bg-cream/60" : "bg-surface"
                      }`}
                    >
                      <span className="col-span-5 font-semibold text-ink-muted font-bangla">
                        {key}
                      </span>
                      <span className="col-span-7 font-medium text-ink font-bangla">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive FAQ Accordion */}
            {faqs.length > 0 && (
              <div
                className={`${
                  specEntries.length > 0 ? "lg:col-span-7" : "lg:col-span-12"
                } bg-surface rounded-3xl border border-border-warm p-6 sm:p-8`}
              >
                <div className="flex items-center gap-2 mb-5">
                  <HelpCircle className="w-5 h-5 text-grape shrink-0" />
                  <h2 className="text-xl font-bold text-ink font-bangla">
                    সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)
                  </h2>
                </div>

                <div className="space-y-2.5">
                  {faqs.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div
                        key={`${faq.q}-${idx}`}
                        className={`rounded-2xl border transition-colors ${
                          isOpen
                            ? "border-grape/30 bg-grape-soft/25"
                            : "border-border-warm bg-cream/40"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenFaqIdx(isOpen ? null : idx)
                          }
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between gap-3 px-4 py-3.5 min-h-[48px] text-left cursor-pointer"
                        >
                          <span className="text-sm sm:text-base font-bold text-ink font-bangla leading-snug">
                            {faq.q}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-grape shrink-0 transition-transform duration-200 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={
                                prefersReduced
                                  ? { opacity: 0 }
                                  : { height: 0, opacity: 0 }
                              }
                              animate={
                                prefersReduced
                                  ? { opacity: 1 }
                                  : { height: "auto", opacity: 1 }
                              }
                              exit={
                                prefersReduced
                                  ? { opacity: 0 }
                                  : { height: 0, opacity: 0 }
                              }
                              transition={{
                                duration: 0.25,
                                ease: EDITORIAL_EASE,
                              }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4 text-sm text-ink-muted font-bangla leading-relaxed border-t border-border-warm/60 pt-3">
                                {faq.a}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </FadeInUp>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between mb-6 gap-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-ink font-bangla">
                সম্পর্কিত অন্যান্য পণ্য
              </h2>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-grape hover:text-grape-dark font-bangla shrink-0"
              >
                <span>সব দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {relatedProducts.map((item) => (
                <StaggerItem key={item.id}>
                  <ProductCard product={item} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}
      </div>

      {/* Sticky Mobile Bottom Purchase Bar */}
      <div className="fixed bottom-0 inset-x-0 z-45 md:hidden bg-surface/95 backdrop-blur-xl border-t border-border-warm shadow-[0_-6px_24px_rgba(28,25,23,0.10)] px-3.5 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0 tabular-nums">
            <p className="text-[11px] text-ink-muted font-bangla leading-none">
              মোট মূল্য ({quantity}×)
            </p>
            <p className="text-lg font-extrabold text-grape leading-tight mt-0.5 truncate">
              {formatBDT(product.price * quantity)}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl border text-xs font-bold font-bangla disabled:opacity-45 transition-colors cursor-pointer ${
                justAdded
                  ? "border-leaf bg-leaf-soft text-leaf-dark"
                  : "border-grape/35 bg-grape-soft/75 text-grape"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>যোগ হয়েছে</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>কার্টে যোগ</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleDirectOrder}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-grape hover:bg-grape-dark text-white text-xs font-bold font-bangla shadow-sm shadow-grape/20 disabled:opacity-45 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>অর্ডার করুন</span>
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Zoom Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name_bn || product.name} ছবির প্রিভিউ`}
            className="fixed inset-0 z-50 bg-ink/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxOpen(false)}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="প্রিভিউ বন্ধ করুন"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Main Lightbox Image */}
            <motion.div
              initial={prefersReduced ? false : { scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={prefersReduced ? undefined : { scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              className="relative max-w-4xl w-full max-h-[78vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={activeImage}
                alt={product.name_bn || product.name}
                className="max-w-full max-h-[78vh] object-contain rounded-2xl shadow-2xl"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (prev) => (prev - 1 + gallery.length) % gallery.length
                      )
                    }
                    aria-label="আগের ছবি"
                    className="absolute left-2 sm:-left-14 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev + 1) % gallery.length)
                    }
                    aria-label="পরের ছবি"
                    className="absolute right-2 sm:-right-14 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </motion.div>

            {/* Lightbox Thumbnails */}
            {gallery.length > 1 && (
              <div
                className="mt-5 flex items-center gap-2.5 overflow-x-auto max-w-full pb-1"
                onClick={(e) => e.stopPropagation()}
              >
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`lb-${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`ছবি ${idx + 1}`}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      activeIndex === idx
                        ? "border-white scale-105"
                        : "border-white/25 opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
