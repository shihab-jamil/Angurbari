"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

interface WhatsAppFloatProps {
  whatsapp: string;
  storeName?: string;
}

export default function WhatsAppFloat({
  whatsapp,
  storeName = "AngurBari",
}: WhatsAppFloatProps) {
  const prefersReduced = useReducedMotion();
  const digits = whatsapp.replace(/[^\d]/g, "").replace(/^0/, "880");
  const prefill = encodeURIComponent(
    `আসসালামু আলাইকুম ${storeName}, আমি আঙ্গুর/চারা অর্ডার করতে চাই।`
  );
  const href = `https://wa.me/${digits}?text=${prefill}`;

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp-এ যোগাযোগ করুন"
      initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay: 0.35, ease: EDITORIAL_EASE }}
      whileHover={prefersReduced ? undefined : { scale: 1.04, y: -2 }}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 group inline-flex items-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white px-4 py-3 sm:px-5 sm:py-3.5 shadow-lg shadow-[#25D366]/30 hover:shadow-xl transition-colors"
    >
      <MessageCircle className="w-5 h-5 fill-white/15 shrink-0" />
      <span className="hidden sm:inline text-sm font-semibold font-bangla tracking-wide">
        WhatsApp সাপোর্ট
      </span>
    </motion.a>
  );
}
