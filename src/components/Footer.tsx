import React from "react";
import Link from "next/link";
import {
  Clock,
  CreditCard,
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  Youtube,
} from "lucide-react";
import { formatBDT } from "@/lib/format";
import type { StoreSettings } from "@/lib/types";

interface FooterProps {
  settings: StoreSettings;
}

export default function Footer({ settings }: FooterProps) {
  const waDigits = settings.whatsapp
    .replace(/[^\d]/g, "")
    .replace(/^0/, "880");
  const hasCustomLogo = Boolean(settings.logo_url && settings.logo_url.trim());

  return (
    <footer className="bg-[#1F1228] text-cream/90 border-t border-grape-dark/60 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              {hasCustomLogo ? (
                <div className="w-11 h-11 rounded-xl overflow-hidden bg-white/95 border border-white/20 flex items-center justify-center shrink-0">
                  <img
                    src={settings.logo_url!}
                    alt={settings.store_name_bn || settings.store_name || "AngurBari"}
                    className="w-full h-full object-contain p-1"
                  />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-grape-light/30 border border-white/15 flex items-center justify-center text-cream shrink-0">
                  <svg
                    viewBox="0 0 28 28"
                    fill="none"
                    className="w-6 h-6"
                    aria-hidden="true"
                  >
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
                </div>
              )}
              <div>
                <h3 className="text-xl font-bold text-white font-bangla leading-none">
                  {settings.store_name_bn || "আঙ্গুরবাড়ি"}
                </h3>
                <p className="text-xs uppercase tracking-widest text-leaf-soft mt-1">
                  {settings.store_name || "AngurBari"}
                </p>
              </div>
            </div>

            <p className="text-sm text-cream/75 font-bangla leading-relaxed">
              {settings.tagline_bn ||
                "বাগান থেকে সরাসরি তাজা আঙ্গুর, ছাদবাগানের চারা ও গ্রো কিট পৌঁছে দিচ্ছি সারাদেশে।"}
            </p>

            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AngurBari Facebook"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-grape-light flex items-center justify-center transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AngurBari Instagram"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-grape-light flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AngurBari YouTube"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-grape-light flex items-center justify-center transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="AngurBari WhatsApp"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-leaf flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white font-bangla tracking-wide mb-4">
              কুইক লিংক
            </h4>
            <ul className="space-y-2.5 text-sm font-bangla text-cream/75">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  হোম পেজ
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  সকল পণ্য (শপ)
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=fresh-grapes"
                  className="hover:text-white transition-colors"
                >
                  তাজা আঙ্গুর
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=grape-saplings"
                  className="hover:text-white transition-colors"
                >
                  আঙ্গুরগাছের চারা
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=grow-kits"
                  className="hover:text-white transition-colors"
                >
                  গ্রো কিট ও জৈব সার
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="hover:text-white transition-colors"
                >
                  চেকআউট ও অর্ডার
                </Link>
              </li>
            </ul>
          </div>

          {/* Delivery & Payment */}
          <div>
            <h4 className="text-sm font-bold text-white font-bangla tracking-wide mb-4">
              ডেলিভারি ও পেমেন্ট
            </h4>
            <ul className="space-y-3 text-sm text-cream/80 font-bangla">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-leaf-soft shrink-0 mt-0.5" />
                <span>১০০% ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে মূল্য পরিশোধ</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-leaf-soft shrink-0 mt-0.5" />
                <span className="tabular-nums">
                  ঢাকার ভিতরে {formatBDT(settings.dhaka_delivery_charge)} ·
                  ঢাকার বাইরে {formatBDT(settings.outside_dhaka_delivery_charge)}
                </span>
              </li>
              {(settings.delivery_time_dhaka || settings.delivery_time_outside) && (
                <li className="flex items-start gap-2.5 text-xs text-cream/75">
                  <Clock className="w-4 h-4 text-leaf-soft shrink-0 mt-0.5" />
                  <span>
                    ঢাকা: {settings.delivery_time_dhaka || "২৪ ঘণ্টা"} · বাইরে:{" "}
                    {settings.delivery_time_outside || "৪৮–৭২ ঘণ্টা"}
                  </span>
                </li>
              )}
              {settings.free_delivery_threshold > 0 && (
                <li className="text-xs px-3 py-2 rounded-xl bg-leaf/25 border border-leaf-light/30 text-leaf-soft tabular-nums">
                  {formatBDT(settings.free_delivery_threshold)} বা তার বেশি
                  অর্ডারে সারাদেশে ফ্রি ডেলিভারি!
                </li>
              )}
              {settings.payment_instructions && (
                <li className="flex items-start gap-2 text-xs text-cream/70 pt-0.5 leading-relaxed">
                  <CreditCard className="w-3.5 h-3.5 text-leaf-soft shrink-0 mt-0.5" />
                  <span>{settings.payment_instructions}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Farm Location & Contact */}
          <div>
            <h4 className="text-sm font-bold text-white font-bangla tracking-wide mb-4">
              ফার্ম ও যোগাযোগ
            </h4>
            <ul className="space-y-3 text-sm text-cream/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-leaf-soft shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <span className="font-bangla leading-relaxed block">
                    {settings.address}
                  </span>
                  {settings.google_maps_url && (
                    <a
                      href={settings.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-leaf-soft hover:text-white underline underline-offset-4 font-bangla"
                    >
                      <span>Google Maps-এ দেখুন</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </li>
              <li>
                <a
                  href={`tel:${settings.phone}`}
                  className="flex items-center gap-2.5 hover:text-white transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-leaf-soft shrink-0" />
                  <span>{settings.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-white transition-colors tabular-nums"
                >
                  <MessageCircle className="w-4 h-4 text-leaf-soft shrink-0" />
                  <span>WhatsApp: {settings.whatsapp}</span>
                </a>
              </li>
              {settings.email && (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <Mail className="w-4 h-4 text-leaf-soft shrink-0" />
                    <span>{settings.email}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream/60">
          <p className="font-bangla">
            © {new Date().getFullYear()} {settings.store_name_bn || "আঙ্গুরবাড়ি"}{" "}
            ({settings.store_name || "AngurBari"}). সর্বস্বত্ব সংরক্ষিত।
          </p>
          <div className="flex items-center gap-4">
            <span className="font-bangla">বাংলাদেশের নিজস্ব আঙ্গুর বাগান</span>
            <Link
              href="/admin"
              className="text-cream/45 hover:text-cream/90 transition-colors underline underline-offset-4"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
