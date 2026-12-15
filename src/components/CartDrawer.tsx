"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatBDT } from "@/lib/format";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import type { StoreSettings } from "@/lib/types";

interface CartDrawerProps {
  settings: StoreSettings;
}

export default function CartDrawer({ settings }: CartDrawerProps) {
  const {
    items,
    isOpen,
    itemCount,
    subtotal,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();
  const prefersReduced = useReducedMotion();

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, closeCart]);

  // Lock body scroll while open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const freeThreshold = settings.free_delivery_threshold || 0;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);
  const freeProgress =
    freeThreshold > 0 ? Math.min(100, (subtotal / freeThreshold) * 100) : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="শপিং কার্ট"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 bg-ink/45 backdrop-blur-xs"
            onClick={closeCart}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
            transition={
              prefersReduced
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 360, damping: 34 }
            }
            className="relative z-10 w-full max-w-md bg-cream h-full shadow-2xl border-l border-border-warm flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-surface border-b border-border-warm flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-grape-soft text-grape flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-ink font-bangla">
                    আপনার কার্ট
                  </h2>
                  <p className="text-xs text-ink-muted font-bangla tabular-nums">
                    মোট {itemCount} টি পণ্য
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="কার্ট বন্ধ করুন"
                className="w-10 h-10 flex items-center justify-center rounded-xl text-ink-muted hover:text-ink hover:bg-cream-dark transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Progress */}
            {freeThreshold > 0 && items.length > 0 && (
              <div className="px-5 py-3.5 bg-leaf-soft/75 border-b border-border-warm">
                <div className="flex items-center gap-2 text-xs font-medium text-leaf-dark font-bangla">
                  {remainingForFree > 0 ? (
                    <>
                      <Truck className="w-4 h-4 shrink-0 text-leaf" />
                      <span>
                        আর মাত্র{" "}
                        <strong className="font-sans tabular-nums">
                          {formatBDT(remainingForFree)}
                        </strong>{" "}
                        যোগ করলেই ফ্রি হোম ডেলিভারি!
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-leaf" />
                      <span className="font-semibold">
                        অভিনন্দন! আপনার অর্ডারে ফ্রি ডেলিভারি আনলক হয়েছে।
                      </span>
                    </>
                  )}
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-white/85 overflow-hidden border border-leaf/15">
                  <motion.div
                    initial={false}
                    animate={{ width: `${freeProgress}%` }}
                    transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                    className="h-full rounded-full bg-gradient-to-r from-leaf to-leaf-light"
                  />
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-16 h-16 rounded-2xl bg-grape-soft text-grape flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-ink font-bangla">
                    আপনার কার্ট এখনো খালি
                  </h3>
                  <p className="mt-1.5 text-sm text-ink-muted font-bangla max-w-xs leading-relaxed">
                    বাগান থেকে সরাসরি তাজা আঙ্গুর, ছাদবাগানের চারা কিংবা গ্রো
                    কিট কার্টে যোগ করুন।
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-grape hover:bg-grape-dark text-white text-sm font-semibold font-bangla shadow-sm transition-colors"
                  >
                    <span>শপ ভিজিট করুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.product_id}
                      layout={!prefersReduced}
                      initial={
                        prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, x: 40, scale: 0.96 }
                      }
                      transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                      className="flex gap-3.5 p-3 rounded-2xl bg-surface border border-border-warm shadow-2xs"
                    >
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="w-20 h-20 rounded-xl bg-cream-dark overflow-hidden shrink-0 border border-border-warm/60"
                      >
                        <img
                          src={item.image_url}
                          alt={item.name_bn || item.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={closeCart}
                              className="block text-sm font-semibold text-ink hover:text-grape font-bangla line-clamp-2 leading-snug"
                            >
                              {item.name_bn || item.name}
                            </Link>
                            <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                              {item.unit} · {formatBDT(item.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.product_id)}
                            aria-label={`${item.name} মুছুন`}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between">
                          {/* Quantity Stepper */}
                          <div className="inline-flex items-center rounded-full border border-border-warm bg-cream">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.product_id,
                                  item.quantity - 1
                                )
                              }
                              aria-label="পরিমাণ কমান"
                              className="w-8 h-8 flex items-center justify-center text-ink hover:text-grape cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-ink tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.product_id,
                                  item.quantity + 1
                                )
                              }
                              disabled={
                                item.stock_quantity > 0 &&
                                item.quantity >= item.stock_quantity
                              }
                              aria-label="পরিমাণ বাড়ান"
                              className="w-8 h-8 flex items-center justify-center text-ink hover:text-grape disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-grape tabular-nums">
                            {formatBDT(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-5 bg-surface border-t border-border-warm space-y-3.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-base font-bold text-ink">
                    <span className="font-bangla">সাবটোটাল</span>
                    <span className="text-grape text-xl tabular-nums">
                      {formatBDT(subtotal)}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted font-bangla">
                    ১০০% ক্যাশ অন ডেলিভারি সুবিধা · ডেলিভারি চার্জ চেকআউটে যুক্ত
                    হবে।
                  </p>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl bg-grape hover:bg-grape-dark text-white font-semibold text-base font-bangla shadow-md shadow-grape/20 transition-all active:scale-[0.99]"
                >
                  <span>অর্ডার করুন (Checkout)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={closeCart}
                  className="w-full py-2 text-xs font-medium text-ink-muted hover:text-grape font-bangla cursor-pointer transition-colors"
                >
                  আরও পণ্য দেখুন
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
