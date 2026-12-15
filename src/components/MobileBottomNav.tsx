"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Home, MessageCircle, ShoppingBag, Store } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { StoreSettings } from "@/lib/types";

interface MobileBottomNavProps {
  settings: StoreSettings;
}

export default function MobileBottomNav({ settings }: MobileBottomNavProps) {
  const pathname = usePathname();
  const { itemCount, isHydrated, openCart } = useCart();
  const prefersReduced = useReducedMotion();

  const waDigits = settings.whatsapp
    .replace(/[^\d]/g, "")
    .replace(/^0/, "880");
  const prefill = encodeURIComponent(
    `আসসালামু আলাইকুম ${settings.store_name_bn || "আঙ্গুরবাড়ি"}, আমি আঙ্গুর/চারা সম্পর্কে জানতে চাই।`
  );
  const waHref = `https://wa.me/${waDigits}?text=${prefill}`;

  const isHome = pathname === "/";
  const isShop = pathname.startsWith("/shop");

  return (
    <nav
      aria-label="মোবাইল বটম নেভিগেশন"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-surface/95 backdrop-blur-xl border-t border-border-warm shadow-[0_-4px_20px_rgba(28,25,23,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16 px-1">
        {/* Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-xl transition-colors ${
            isHome ? "text-grape font-bold" : "text-ink-muted hover:text-grape"
          }`}
        >
          <div className="relative flex items-center justify-center">
            <Home className="w-5 h-5" strokeWidth={isHome ? 2.4 : 1.9} />
            {isHome && (
              <span className="absolute -bottom-1.5 w-1 h-1 rounded-full bg-grape" />
            )}
          </div>
          <span className="text-[11px] font-bangla leading-none mt-1">হোম</span>
        </Link>

        {/* Shop */}
        <Link
          href="/shop"
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-xl transition-colors ${
            isShop ? "text-grape font-bold" : "text-ink-muted hover:text-grape"
          }`}
        >
          <div className="relative flex items-center justify-center">
            <Store className="w-5 h-5" strokeWidth={isShop ? 2.4 : 1.9} />
            {isShop && (
              <span className="absolute -bottom-1.5 w-1 h-1 rounded-full bg-grape" />
            )}
          </div>
          <span className="text-[11px] font-bangla leading-none mt-1">শপ</span>
        </Link>

        {/* Cart Drawer Trigger */}
        <button
          type="button"
          onClick={openCart}
          aria-label={`কার্ট খুলুন (${isHydrated ? itemCount : 0} টি পণ্য)`}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-xl text-ink-muted hover:text-grape active:scale-95 transition-all cursor-pointer"
        >
          <div className="relative flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" strokeWidth={1.9} />
            <AnimatePresence mode="popLayout">
              {isHydrated && itemCount > 0 && (
                <motion.span
                  key={itemCount}
                  initial={prefersReduced ? false : { scale: 0.4, opacity: 0 }}
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : { scale: [1.35, 0.9, 1], opacity: 1 }
                  }
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 460, damping: 20 }}
                  className="absolute -top-2 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-grape text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-xs"
                >
                  {itemCount}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <span className="text-[11px] font-bangla leading-none mt-1">কার্ট</span>
        </button>

        {/* WhatsApp Support */}
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp সাপোর্ট"
          className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-xl text-leaf hover:text-leaf-dark active:scale-95 transition-all"
        >
          <MessageCircle className="w-5 h-5" strokeWidth={2} />
          <span className="text-[11px] font-bangla font-medium leading-none mt-1">
            WhatsApp
          </span>
        </a>
      </div>
    </nav>
  );
}
