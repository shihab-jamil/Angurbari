"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ShoppingBag, Sparkles, Zap } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatBDT, getDiscountPercent } from "@/lib/format";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addItem, closeCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const prefersReduced = useReducedMotion();

  const discount = getDiscountPercent(product.price, product.compare_at_price);
  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 8;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const handleDirectOrder = () => {
    if (isOutOfStock) return;
    addItem(product, 1);
    closeCart();
    router.push("/checkout");
  };

  return (
    <motion.article
      whileHover={prefersReduced ? undefined : { y: -4 }}
      transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
      className="group bg-surface rounded-2xl border border-border-warm overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(28,25,23,0.03)] hover:shadow-[0_14px_34px_rgba(74,29,106,0.10)] hover:border-grape/30 transition-[box-shadow,border-color] duration-300"
    >
      {/* Product Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-[4/3] bg-cream-dark overflow-hidden block"
      >
        <img
          src={product.image_url}
          alt={product.name_bn || product.name}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-107 ${
            isOutOfStock ? "opacity-60 grayscale-[30%]" : ""
          }`}
        />

        {/* Subtle bottom vignette for crisp badge contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-ink/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />

        {/* Top-left Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[75%]">
          {product.badge && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-grape text-white shadow-xs">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>{product.badge}</span>
            </span>
          )}
          {product.category?.name_bn && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium font-bangla bg-cream/92 text-ink backdrop-blur-xs border border-border-warm/80">
              {product.category.name_bn}
            </span>
          )}
        </div>

        {/* Top-right Discount Badge */}
        {discount && !isOutOfStock && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold bg-leaf text-white shadow-sm tabular-nums">
            -{discount}%
          </span>
        )}

        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-3.5 py-1.5 rounded-full bg-ink/90 text-white text-xs font-bold font-bangla">
              স্টক শেষ
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <Link href={`/product/${product.slug}`} className="block group/title">
            <h3 className="text-base sm:text-[17px] font-bold text-ink group-hover/title:text-grape font-bangla leading-snug line-clamp-2 transition-colors">
              {product.name_bn || product.name}
            </h3>
            <p className="text-xs text-ink-muted mt-0.5 line-clamp-1">
              {product.name}
            </p>
          </Link>

          {/* Variety / Unit Pill & Stock */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className="px-2.5 py-0.5 rounded-md bg-cream-dark text-ink font-medium tabular-nums">
                {product.unit}
              </span>
              {product.variety && (
                <span className="px-2 py-0.5 rounded-md bg-grape-soft/75 text-grape font-medium truncate max-w-[130px]">
                  {product.variety}
                </span>
              )}
            </div>
            {isOutOfStock ? (
              <span className="text-red-600 font-semibold font-bangla shrink-0">
                স্টকে নেই
              </span>
            ) : isLowStock ? (
              <span className="text-amber-700 font-semibold font-bangla shrink-0 tabular-nums">
                মাত্র {product.stock_quantity}টি বাকি
              </span>
            ) : (
              <span className="text-leaf font-semibold font-bangla shrink-0">
                স্টকে আছে
              </span>
            )}
          </div>

          {/* Price */}
          <div className="mt-3 flex items-baseline gap-2 tabular-nums">
            <span className="text-xl font-extrabold text-grape">
              {formatBDT(product.price)}
            </span>
            {product.compare_at_price &&
              product.compare_at_price > product.price && (
                <span className="text-sm text-ink-muted line-through">
                  {formatBDT(product.compare_at_price)}
                </span>
              )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <motion.button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            whileTap={prefersReduced || isOutOfStock ? undefined : { scale: 0.96 }}
            className={`relative overflow-hidden inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-xl border text-xs sm:text-sm font-semibold font-bangla disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer ${
              justAdded
                ? "border-leaf bg-leaf-soft text-leaf-dark"
                : "border-grape/30 bg-grape-soft/60 hover:bg-grape-soft text-grape"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {justAdded ? (
                <motion.span
                  key="added"
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex items-center gap-1"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>যোগ হয়েছে</span>
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>কার্টে যোগ</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            disabled={isOutOfStock}
            onClick={handleDirectOrder}
            whileTap={prefersReduced || isOutOfStock ? undefined : { scale: 0.96 }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-xl bg-grape hover:bg-grape-dark text-white text-xs sm:text-sm font-semibold font-bangla shadow-xs shadow-grape/20 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 shrink-0" />
            <span>অর্ডার করুন</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
