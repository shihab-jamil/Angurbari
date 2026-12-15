"use client";

import React, { useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpDown,
  Check,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import ProductCard from "./ProductCard";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import type { Category, Product, StoreSettings } from "@/lib/types";

interface ShopClientProps {
  categories: Category[];
  products: Product[];
  settings: StoreSettings;
  initialCategory?: string;
  initialQuery?: string;
  initialSort?: string;
}

type SortOption = "featured" | "price_asc" | "price_desc";

export default function ShopClient({
  categories,
  products,
  settings,
  initialCategory = "",
  initialQuery = "",
  initialSort = "featured",
}: ShopClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>(
    initialSort === "price_asc" || initialSort === "price_desc"
      ? initialSort
      : "featured"
  );

  // Keep selectedCategory & searchQuery synced if URL searchParams change
  useEffect(() => {
    const urlCat = searchParams.get("category") ?? "";
    const urlQ = searchParams.get("q") ?? "";
    setSelectedCategory(urlCat);
    if (urlQ) setSearchQuery(urlQ);
  }, [searchParams]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set("category", slug);
    } else {
      params.delete("category");
    }
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  const resetFilters = () => {
    setSelectedCategory("");
    setSearchQuery("");
    setInStockOnly(false);
    setSortBy("featured");
    router.replace("/shop", { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory) {
      list = list.filter((p) => p.category?.slug === selectedCategory);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock_quantity > 0);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.name_bn.toLowerCase().includes(q) ||
          (p.variety && p.variety.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q) ||
          (p.description_bn && p.description_bn.toLowerCase().includes(q)) ||
          (p.origin && p.origin.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case "price_asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "featured":
      default:
        list.sort((a, b) => {
          if (a.is_featured !== b.is_featured) {
            return a.is_featured ? -1 : 1;
          }
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        });
        break;
    }

    return list;
  }, [products, selectedCategory, searchQuery, inStockOnly, sortBy]);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const waDigits = settings.whatsapp
    .replace(/[^\d]/g, "")
    .replace(/^0/, "880");

  const hasActiveFilters = Boolean(
    selectedCategory || searchQuery.trim() || inStockOnly || sortBy !== "featured"
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink font-bangla tracking-tight">
            {activeCategoryObj ? activeCategoryObj.name_bn : "আমাদের সকল পণ্য"}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-ink-muted font-bangla max-w-2xl leading-relaxed">
            {activeCategoryObj?.description ||
              "তাজা আঙ্গুর, ছাদবাগানের কলমের চারা এবং জৈব গ্রো কিট—সবকিছু সরাসরি আপনার দরজায়।"}
          </p>
        </div>

        <span className="self-start sm:self-end inline-flex items-center px-3.5 py-1.5 rounded-full bg-grape-soft text-grape text-xs sm:text-sm font-bold font-bangla tabular-nums">
          {filteredProducts.length}টি পণ্য পাওয়া গেছে
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-surface rounded-2xl border border-border-warm p-4 sm:p-5 shadow-2xs space-y-4 mb-8">
        {/* Animated Category Pills */}
        <div
          role="tablist"
          aria-label="ক্যাটাগরি ফিল্টার"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === ""}
            onClick={() => handleCategoryChange("")}
            className={`relative px-4 py-2.5 min-h-[42px] rounded-full text-sm font-semibold font-bangla whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === ""
                ? "text-white"
                : "bg-cream hover:bg-cream-dark text-ink-muted hover:text-ink border border-border-warm"
            }`}
          >
            {selectedCategory === "" && (
              <motion.span
                layoutId={prefersReduced ? undefined : "shopCategoryPill"}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-grape shadow-xs"
              />
            )}
            <span className="relative z-10 tabular-nums">
              সব পণ্য ({products.length})
            </span>
          </button>

          {categories.map((cat) => {
            const count = products.filter(
              (p) => p.category?.slug === cat.slug
            ).length;
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat.slug)}
                className={`relative px-4 py-2.5 min-h-[42px] rounded-full text-sm font-semibold font-bangla whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "text-white"
                    : "bg-cream hover:bg-cream-dark text-ink-muted hover:text-ink border border-border-warm"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "shopCategoryPill"}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-grape shadow-xs"
                  />
                )}
                <span className="relative z-10 tabular-nums">
                  {cat.name_bn} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, In-Stock Toggle & Sort Row */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between pt-3 border-t border-border-warm/70">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="পণ্য খুঁজুন... (যেমন: সবুজ আঙ্গুর, বাইকনুর, চারা, সার)"
              aria-label="পণ্য খুঁজুন"
              className="w-full pl-10 pr-10 py-2.5 min-h-[44px] rounded-xl bg-cream border border-border-warm text-sm text-ink placeholder:text-ink-muted/70 font-bangla focus:outline-none focus:border-grape focus:ring-2 focus:ring-grape/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="সার্চ মুছুন"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* In-Stock Toggle, Reset & Sort */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5">
            <button
              type="button"
              role="switch"
              aria-checked={inStockOnly}
              onClick={() => setInStockOnly((v) => !v)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl border text-xs sm:text-sm font-semibold font-bangla transition-colors cursor-pointer ${
                inStockOnly
                  ? "bg-leaf-soft border-leaf/40 text-leaf-dark"
                  : "bg-cream border-border-warm text-ink-muted hover:text-ink"
              }`}
            >
              <span
                className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                  inStockOnly
                    ? "bg-leaf border-leaf text-white"
                    : "border-ink-muted/40 bg-surface"
                }`}
              >
                {inStockOnly && <Check className="w-3 h-3" strokeWidth={3} />}
              </span>
              <span>শুধু স্টকে আছে</span>
            </button>

            <div className="relative inline-flex items-center">
              <ArrowUpDown className="w-4 h-4 text-grape absolute left-3 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="পণ্য সাজান"
                className="pl-9 pr-8 py-2.5 min-h-[44px] rounded-xl bg-cream border border-border-warm text-sm font-medium text-ink font-bangla focus:outline-none focus:border-grape cursor-pointer"
              >
                <option value="featured">জনপ্রিয়</option>
                <option value="price_asc">কম থেকে বেশি দাম</option>
                <option value="price_desc">বেশি থেকে কম দাম</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2 text-xs font-semibold text-grape hover:underline font-bangla cursor-pointer"
              >
                রিসেট
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Staggered Framer Motion Product Grid or Empty State */}
      {filteredProducts.length > 0 ? (
        <motion.div
          layout={!prefersReduced}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                layout={!prefersReduced}
                initial={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }
                }
                transition={{
                  duration: 0.3,
                  delay: Math.min(index * 0.035, 0.25),
                  ease: EDITORIAL_EASE,
                }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="bg-surface rounded-3xl border border-border-warm py-16 px-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-grape-soft text-grape flex items-center justify-center mx-auto mb-4">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-ink font-bangla">
            কোনো পণ্য পাওয়া যায়নি
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted font-bangla max-w-md mx-auto">
            আপনার সার্চ বা ক্যাটাগরি ফিল্টারের সাথে মিল রয়েছে এমন কোনো পণ্য
            পাওয়া যায়নি। অন্য কিছু লিখে খুঁজুন।
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-grape hover:bg-grape-dark text-white text-sm font-semibold font-bangla cursor-pointer transition-colors"
          >
            সব ফিল্টার মুছুন
          </button>
        </div>
      )}

      {/* Order Tracking & Quick Support Anchor (#contact) */}
      <section
        id="contact"
        className="mt-14 bg-surface rounded-3xl border border-border-warm p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-ink font-bangla">
            অর্ডার ট্র্যাক বা ফোনে অর্ডার করতে চান?
          </h2>
          <p className="text-sm text-ink-muted font-bangla">
            আপনার অর্ডার নম্বর (যেমন AB-1001) জানিয়ে আমাদের কল বা WhatsApp
            করলেই সাথে সাথে ডেলিভারি আপডেট পেয়ে যাবেন।
          </p>
          <p className="text-xs text-ink-muted flex items-center gap-1.5 pt-1 font-bangla">
            <MapPin className="w-3.5 h-3.5 text-grape shrink-0" />
            <span>{settings.address}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <a
            href={`tel:${settings.phone}`}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-grape hover:bg-grape-dark text-white text-sm font-semibold font-bangla transition-colors tabular-nums"
          >
            <Phone className="w-4 h-4" />
            <span>{settings.phone}</span>
          </a>
          <a
            href={`https://wa.me/${waDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-leaf hover:bg-leaf-dark text-white text-sm font-semibold font-bangla transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp সাপোর্ট</span>
          </a>
        </div>
      </section>
    </div>
  );
}
