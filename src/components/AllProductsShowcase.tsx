"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpDown,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import ProductCard from "./ProductCard";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import type { Category, Product } from "@/lib/types";

interface AllProductsShowcaseProps {
  categories: Category[];
  products: Product[];
}

type SortOption = "featured" | "price_asc" | "price_desc";

export default function AllProductsShowcase({
  categories,
  products,
}: AllProductsShowcaseProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const prefersReduced = useReducedMotion();

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory) {
      list = list.filter((p) => p.category?.slug === selectedCategory);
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
  }, [products, selectedCategory, searchQuery, sortBy]);

  const tabs = useMemo(() => {
    const base = [
      { slug: "", label: "সব প্রোডাক্ট", count: products.length },
      ...categories.map((cat) => ({
        slug: cat.slug,
        label: cat.name_bn,
        count: products.filter((p) => p.category?.slug === cat.slug).length,
      })),
    ];
    return base;
  }, [categories, products]);

  const resetFilters = () => {
    setSelectedCategory("");
    setSearchQuery("");
    setSortBy("featured");
  };

  return (
    <section
      id="all-products"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-ink font-bangla tracking-tight">
            আমাদের সকল পণ্য এক নজরে
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-ink-muted font-bangla max-w-2xl">
            তাজা আঙ্গুর, কলমের চারা কিংবা ছাদবাগানের গ্রো কিট—ক্যাটাগরি বেছে
            নিন অথবা নাম লিখে খুঁজে অর্ডার করুন।
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-end">
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-grape-soft text-grape text-xs sm:text-sm font-bold font-bangla tabular-nums">
            মোট {filteredProducts.length}টি পণ্য
          </span>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-grape hover:text-grape-dark font-bangla transition-colors"
          >
            <span>পূর্ণ শপ</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-surface rounded-2xl border border-border-warm p-3.5 sm:p-4 shadow-[0_2px_12px_rgba(28,25,23,0.03)] space-y-3.5 mb-8">
        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="পণ্যের ক্যাটাগরি ফিল্টার"
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {tabs.map((tab) => {
            const active = selectedCategory === tab.slug;
            return (
              <button
                key={tab.slug || "all"}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(tab.slug)}
                className={`relative px-4 py-2.5 min-h-[42px] rounded-full text-sm font-semibold font-bangla whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "text-white"
                    : "text-ink-muted hover:text-ink bg-cream hover:bg-cream-dark border border-border-warm"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "homeCategoryPill"}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-grape shadow-xs"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{tab.label}</span>
                  <span
                    className={`text-xs tabular-nums ${
                      active ? "text-cream/85" : "text-ink-muted"
                    }`}
                  >
                    ({tab.count})
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort Row */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-3 border-t border-border-warm/70">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="পণ্য খুঁজুন... (যেমন: বাইকনুর, লাল আঙ্গুর, চারা, সার)"
              aria-label="পণ্য খুঁজুন"
              className="w-full pl-10 pr-10 py-2.5 min-h-[44px] rounded-xl bg-cream border border-border-warm text-sm text-ink placeholder:text-ink-muted/75 font-bangla focus:outline-none focus:border-grape focus:ring-2 focus:ring-grape/15"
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

          {/* Sort Dropdown */}
          <div className="flex items-center justify-between sm:justify-end gap-3">
            {(selectedCategory || searchQuery || sortBy !== "featured") && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-grape hover:underline font-bangla cursor-pointer"
              >
                ফিল্টার মুছুন
              </button>
            )}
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
          </div>
        </div>
      </div>

      {/* Animated Product Grid */}
      {filteredProducts.length > 0 ? (
        <motion.div
          layout={!prefersReduced}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                layout={!prefersReduced}
                initial={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }
                }
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="bg-surface rounded-3xl border border-border-warm py-14 px-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-grape-soft text-grape flex items-center justify-center mx-auto mb-4">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-ink font-bangla">
            কোনো পণ্য পাওয়া যায়নি
          </h3>
          <p className="mt-1.5 text-sm text-ink-muted font-bangla max-w-md mx-auto">
            আপনার সার্চ বা ক্যাটাগরি ফিল্টারের সাথে মিল রয়েছে এমন কোনো পণ্য
            পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-grape hover:bg-grape-dark text-white text-sm font-semibold font-bangla cursor-pointer transition-colors"
          >
            সব পণ্য দেখুন
          </button>
        </div>
      )}
    </section>
  );
}
