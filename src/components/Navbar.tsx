"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Menu,
  Phone,
  ShoppingBag,
  X,
  MessageCircle,
  Truck,
  ArrowRight,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import type { StoreSettings } from "@/lib/types";

interface NavbarProps {
  settings: StoreSettings;
}

const NAV_LINKS = [
  { href: "/", label: "হোম", labelEn: "Home" },
  { href: "/shop", label: "শপ", labelEn: "Shop" },
  { href: "/shop?category=fresh-grapes", label: "তাজা আঙ্গুর", labelEn: "Grapes" },
  { href: "/shop?category=grape-saplings", label: "চারা ও কিট", labelEn: "Saplings" },
  { href: "/shop#contact", label: "অর্ডার ট্র্যাক", labelEn: "Support" },
];

function GrapeMark({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 5C14 3.5 15.5 2.5 17 2.5M14 5C12.2 3.8 10.5 4.2 9.5 5.2"
        stroke="#A7F3D0"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="11" cy="10.5" r="2.7" fill="currentColor" />
      <circle cx="17" cy="10.5" r="2.7" fill="currentColor" />
      <circle cx="8.5" cy="15" r="2.6" fill="currentColor" opacity="0.92" />
      <circle cx="14" cy="15" r="2.7" fill="currentColor" />
      <circle cx="19.5" cy="15" r="2.6" fill="currentColor" opacity="0.92" />
      <circle cx="11.2" cy="19.5" r="2.5" fill="currentColor" opacity="0.88" />
      <circle cx="16.8" cy="19.5" r="2.5" fill="currentColor" opacity="0.88" />
      <circle cx="14" cy="23.4" r="2.3" fill="currentColor" opacity="0.82" />
    </svg>
  );
}

export default function Navbar({ settings }: NavbarProps) {
  const pathname = usePathname();
  const { itemCount, isHydrated, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/shop") return pathname === "/shop";
    return false;
  };

  const waDigits = settings.whatsapp
    .replace(/[^\d]/g, "")
    .replace(/^0/, "880");

  const hasCustomLogo = Boolean(settings.logo_url && settings.logo_url.trim());

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      {settings.is_announcement_active && settings.announcement_bar && (
        <div className="bg-grape-dark text-cream text-xs sm:text-sm py-2 px-4 text-center font-bangla">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
            <Truck className="w-3.5 h-3.5 text-leaf-soft shrink-0 hidden sm:inline" />
            <span className="truncate">{settings.announcement_bar}</span>
          </div>
        </div>
      )}

      {/* Main Sticky Glassmorphic Header */}
      <div
        className={`transition-all duration-300 border-b ${
          scrolled
            ? "bg-cream/90 backdrop-blur-xl border-border-warm shadow-[0_4px_24px_rgba(74,29,106,0.07)]"
            : "bg-cream/95 backdrop-blur-md border-border-warm/80 shadow-[0_1px_12px_rgba(28,25,23,0.03)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4">
          {/* Brand Mark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-grape rounded-xl"
            aria-label={`${settings.store_name || "AngurBari"} Home`}
          >
            {hasCustomLogo ? (
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden bg-surface border border-border-warm shadow-xs flex items-center justify-center shrink-0 group-hover:scale-[1.03] transition-transform">
                <img
                  src={settings.logo_url!}
                  alt={settings.store_name_bn || settings.store_name || "AngurBari"}
                  className="w-full h-full object-contain p-1"
                />
              </div>
            ) : (
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-grape to-grape-dark flex items-center justify-center text-cream shadow-sm group-hover:scale-[1.04] transition-transform shrink-0">
                <GrapeMark className="w-6 h-6" />
              </div>
            )}
            <div className="leading-tight">
              <span className="block text-lg sm:text-xl font-bold text-grape font-bangla tracking-tight">
                {settings.store_name_bn || "আঙ্গুরবাড়ি"}
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-leaf">
                {settings.store_name || "AngurBari"}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden md:flex items-center gap-1 lg:gap-1.5"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3.5 py-2 rounded-full text-sm font-medium font-bangla transition-colors ${
                    active
                      ? "bg-grape-soft text-grape font-semibold"
                      : "text-ink-muted hover:text-grape hover:bg-cream-dark/70"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Phone Quick Link (Desktop) */}
            <a
              href={`tel:${settings.phone}`}
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-leaf-dark bg-leaf-soft/80 hover:bg-leaf-soft border border-leaf/15 transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-leaf" />
              <span>{settings.phone}</span>
            </a>

            {/* Cart Button with Animated Badge Bounce */}
            <motion.button
              type="button"
              onClick={openCart}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              aria-label={`কার্ট খুলুন (${isHydrated ? itemCount : 0} টি পণ্য)`}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-full bg-surface border border-border-warm text-ink hover:border-grape/40 hover:text-grape shadow-xs transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5 text-grape" />
              <span className="hidden sm:inline text-sm font-semibold font-bangla">
                কার্ট
              </span>
              <AnimatePresence mode="popLayout">
                {isHydrated && itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={prefersReduced ? false : { scale: 0.5, opacity: 0 }}
                    animate={
                      prefersReduced
                        ? { opacity: 1 }
                        : { scale: [1.3, 0.92, 1], opacity: 1 }
                    }
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 460, damping: 20 }}
                    className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-grape text-white text-xs font-bold flex items-center justify-center tabular-nums shadow-xs"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="মেনু খুলুন"
              aria-expanded={mobileOpen}
              className="md:hidden w-11 h-11 flex items-center justify-center rounded-xl border border-border-warm bg-surface text-ink hover:text-grape transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Framer Motion Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="মোবাইল নেভিগেশন মেনু"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-ink/45 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { x: "-100%" }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: "-100%" }}
              transition={
                prefersReduced
                  ? { duration: 0.15 }
                  : { type: "spring", stiffness: 360, damping: 34 }
              }
              className="fixed inset-y-0 left-0 w-[84%] max-w-xs bg-cream shadow-2xl border-r border-border-warm flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-border-warm">
                  <div className="flex items-center gap-2.5">
                    {hasCustomLogo ? (
                      <div className="w-9 h-9 rounded-xl overflow-hidden bg-surface border border-border-warm flex items-center justify-center">
                        <img
                          src={settings.logo_url!}
                          alt={settings.store_name_bn || "আঙ্গুরবাড়ি"}
                          className="w-full h-full object-contain p-1"
                        />
                      </div>
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-grape flex items-center justify-center text-cream">
                        <GrapeMark className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-grape font-bangla leading-none">
                        {settings.store_name_bn || "আঙ্গুরবাড়ি"}
                      </p>
                      <p className="text-[11px] text-leaf font-semibold mt-0.5">
                        {settings.store_name || "AngurBari"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="মেনু বন্ধ করুন"
                    className="w-10 h-10 flex items-center justify-center rounded-xl text-ink-muted hover:bg-cream-dark hover:text-ink cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-5 flex flex-col gap-1.5">
                  {NAV_LINKS.map((item, idx) => (
                    <motion.div
                      key={item.href}
                      initial={prefersReduced ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.25,
                        delay: idx * 0.04,
                        ease: EDITORIAL_EASE,
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-between px-3.5 py-3 min-h-[46px] rounded-xl font-bangla text-base transition-colors ${
                          isActive(item.href)
                            ? "bg-grape-soft text-grape font-semibold"
                            : "text-ink hover:bg-cream-dark"
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-xs text-ink-muted font-sans">
                          {item.labelEn}
                        </span>
                      </Link>
                    </motion.div>
                  ))}

                  <Link
                    href="/checkout"
                    onClick={() => setMobileOpen(false)}
                    className="mt-3 flex items-center justify-center gap-2 px-4 py-3.5 min-h-[48px] rounded-xl bg-grape hover:bg-grape-dark text-white font-semibold font-bangla shadow-sm transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>অর্ডার করুন (Checkout)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </nav>
              </div>

              <div className="pt-4 border-t border-border-warm space-y-2.5 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted font-bangla">
                  সরাসরি যোগাযোগ
                </p>
                <a
                  href={`tel:${settings.phone}`}
                  className="flex items-center gap-2.5 py-1.5 text-ink hover:text-grape tabular-nums"
                >
                  <Phone className="w-4 h-4 text-leaf shrink-0" />
                  <span>{settings.phone}</span>
                </a>
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 py-1.5 text-leaf font-medium font-bangla"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp সাপোর্ট</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
