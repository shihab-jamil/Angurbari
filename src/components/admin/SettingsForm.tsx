"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Globe,
  Grape,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Megaphone,
  RotateCcw,
  Save,
  Search,
  Share2,
  Store,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import { formatBDT, formatDate } from "@/lib/format";
import type { StoreSettings, UpdateStoreSettingsInput } from "@/lib/types";

type SettingsTab = "brand" | "contact" | "delivery" | "seo";

const TABS: {
  id: SettingsTab;
  label: string;
  shortLabel: string;
  icon: typeof Store;
}[] = [
  { id: "brand", label: "Brand & Hero", shortLabel: "Brand", icon: Store },
  {
    id: "contact",
    label: "Contact & Social",
    shortLabel: "Contact",
    icon: MapPin,
  },
  {
    id: "delivery",
    label: "Delivery & Payments",
    shortLabel: "Delivery",
    icon: Truck,
  },
  {
    id: "seo",
    label: "SEO & Google Search",
    shortLabel: "SEO",
    icon: Globe,
  },
];

interface SettingsFormState {
  store_name: string;
  store_name_bn: string;
  tagline: string;
  tagline_bn: string;
  logo_url: string;
  hero_title: string;
  hero_title_bn: string;
  hero_subtitle: string;
  hero_subtitle_bn: string;
  hero_image_url: string;
  announcement_bar: string;
  is_announcement_active: boolean;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  google_maps_url: string;
  facebook_url: string;
  instagram_url: string;
  youtube_url: string;
  dhaka_delivery_charge: number;
  outside_dhaka_delivery_charge: number;
  free_delivery_threshold: number;
  delivery_time_dhaka: string;
  delivery_time_outside: string;
  cod_enabled: boolean;
  bkash_number: string;
  nagad_number: string;
  payment_instructions: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  og_image_url: string;
  google_site_verification: string;
}

const INITIAL_STATE: SettingsFormState = {
  store_name: "",
  store_name_bn: "",
  tagline: "",
  tagline_bn: "",
  logo_url: "",
  hero_title: "",
  hero_title_bn: "",
  hero_subtitle: "",
  hero_subtitle_bn: "",
  hero_image_url: "",
  announcement_bar: "",
  is_announcement_active: true,
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  google_maps_url: "",
  facebook_url: "",
  instagram_url: "",
  youtube_url: "",
  dhaka_delivery_charge: 80,
  outside_dhaka_delivery_charge: 150,
  free_delivery_threshold: 2500,
  delivery_time_dhaka: "",
  delivery_time_outside: "",
  cod_enabled: true,
  bkash_number: "",
  nagad_number: "",
  payment_instructions: "",
  seo_title: "",
  seo_description: "",
  seo_keywords: "",
  og_image_url: "",
  google_site_verification: "",
};

const INPUT_CLASS =
  "w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 caret-grape focus:outline-none focus:ring-2 focus:ring-grape/20 focus:border-grape focus:bg-surface transition";

export function SettingsForm() {
  const prefersReduced = useReducedMotion();
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const heroInputRef = useRef<HTMLInputElement | null>(null);
  const ogInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<SettingsTab>("brand");
  const [form, setForm] = useState<SettingsFormState>(INITIAL_STATE);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploadingField, setUploadingField] = useState<
    "logo_url" | "hero_image_url" | "og_image_url" | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function updateField<K extends keyof SettingsFormState>(
    key: K,
    value: SettingsFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3600);
  }

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/settings", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load store settings.");
        const data = (await res.json()) as { settings: StoreSettings };
        if (!active || !data.settings) return;

        const s = data.settings;
        setForm({
          store_name: s.store_name ?? "",
          store_name_bn: s.store_name_bn ?? "",
          tagline: s.tagline ?? "",
          tagline_bn: s.tagline_bn ?? "",
          logo_url: s.logo_url ?? "",
          hero_title: s.hero_title ?? "",
          hero_title_bn: s.hero_title_bn ?? "",
          hero_subtitle: s.hero_subtitle ?? "",
          hero_subtitle_bn: s.hero_subtitle_bn ?? "",
          hero_image_url: s.hero_image_url ?? "",
          announcement_bar: s.announcement_bar ?? "",
          is_announcement_active: Boolean(s.is_announcement_active),
          phone: s.phone ?? "",
          whatsapp: s.whatsapp ?? "",
          email: s.email ?? "",
          address: s.address ?? "",
          google_maps_url: s.google_maps_url ?? "",
          facebook_url: s.facebook_url ?? "",
          instagram_url: s.instagram_url ?? "",
          youtube_url: s.youtube_url ?? "",
          dhaka_delivery_charge: s.dhaka_delivery_charge ?? 80,
          outside_dhaka_delivery_charge:
            s.outside_dhaka_delivery_charge ?? 150,
          free_delivery_threshold: s.free_delivery_threshold ?? 0,
          delivery_time_dhaka: s.delivery_time_dhaka ?? "",
          delivery_time_outside: s.delivery_time_outside ?? "",
          cod_enabled: s.cod_enabled ?? true,
          bkash_number: s.bkash_number ?? "",
          nagad_number: s.nagad_number ?? "",
          payment_instructions: s.payment_instructions ?? "",
          seo_title: s.seo_title ?? "",
          seo_description: s.seo_description ?? "",
          seo_keywords: s.seo_keywords ?? "",
          og_image_url: s.og_image_url ?? "",
          google_site_verification: s.google_site_verification ?? "",
        });
        setUpdatedAt(s.updated_at ?? null);
        setDirty(false);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not fetch settings."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSettings();
    return () => {
      active = false;
    };
  }, []);

  async function handleImageUpload(
    field: "logo_url" | "hero_image_url" | "og_image_url",
    file: File | null
  ) {
    if (!file) return;
    setUploadingField(field);
    setError(null);

    try {
      const body = new FormData();
      body.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.error || `Failed to upload ${file.name}`);
      }

      updateField(field, data.url as string);
      showToast("Image uploaded. Remember to save settings.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingField(null);
      if (field === "logo_url" && logoInputRef.current) {
        logoInputRef.current.value = "";
      }
      if (field === "hero_image_url" && heroInputRef.current) {
        heroInputRef.current.value = "";
      }
      if (field === "og_image_url" && ogInputRef.current) {
        ogInputRef.current.value = "";
      }
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!form.store_name.trim()) {
      setActiveTab("brand");
      setError("Store Name (English) is required.");
      return;
    }
    if (!form.phone.trim() || !form.whatsapp.trim() || !form.address.trim()) {
      setActiveTab("contact");
      setError("Phone, WhatsApp, and Farm/Shop Address are required.");
      return;
    }

    setSaving(true);
    try {
      const payload: UpdateStoreSettingsInput = {
        store_name: form.store_name.trim(),
        store_name_bn: form.store_name_bn.trim(),
        tagline: form.tagline.trim(),
        tagline_bn: form.tagline_bn.trim(),
        logo_url: form.logo_url.trim() || null,
        hero_title: form.hero_title.trim(),
        hero_title_bn: form.hero_title_bn.trim(),
        hero_subtitle: form.hero_subtitle.trim(),
        hero_subtitle_bn: form.hero_subtitle_bn.trim(),
        hero_image_url: form.hero_image_url.trim(),
        announcement_bar: form.announcement_bar.trim(),
        is_announcement_active: form.is_announcement_active,
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        google_maps_url: form.google_maps_url.trim(),
        facebook_url: form.facebook_url.trim(),
        instagram_url: form.instagram_url.trim(),
        youtube_url: form.youtube_url.trim(),
        dhaka_delivery_charge: Math.max(
          0,
          Number(form.dhaka_delivery_charge) || 0
        ),
        outside_dhaka_delivery_charge: Math.max(
          0,
          Number(form.outside_dhaka_delivery_charge) || 0
        ),
        free_delivery_threshold: Math.max(
          0,
          Number(form.free_delivery_threshold) || 0
        ),
        delivery_time_dhaka: form.delivery_time_dhaka.trim(),
        delivery_time_outside: form.delivery_time_outside.trim(),
        cod_enabled: form.cod_enabled,
        bkash_number: form.bkash_number.trim(),
        nagad_number: form.nagad_number.trim(),
        payment_instructions: form.payment_instructions.trim(),
        seo_title: form.seo_title.trim(),
        seo_description: form.seo_description.trim(),
        seo_keywords: form.seo_keywords.trim(),
        og_image_url: form.og_image_url.trim(),
        google_site_verification: form.google_site_verification.trim(),
      };

      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to update store settings.");
      }

      if (data.settings?.updated_at) {
        setUpdatedAt(data.settings.updated_at);
      }
      setDirty(false);
      showToast("Store settings saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save store settings."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-ink-muted gap-2.5">
        <Loader2 className="h-5 w-5 animate-spin text-grape" />
        <span className="text-sm font-medium">Loading store configuration…</span>
      </div>
    );
  }

  const seoTitleLen = form.seo_title.trim().length;
  const seoDescLen = form.seo_description.trim().length;
  const previewTitle =
    form.seo_title.trim() ||
    `${form.store_name || "AngurBari"} — ${form.tagline || "Fresh Grapes & Nursery"}`;
  const previewDescription =
    form.seo_description.trim() ||
    "Fresh orchard grapes, grafted grape saplings, and rooftop vineyard care delivered nationwide across Bangladesh.";

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl pb-24 space-y-6">
      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            role="status"
            className="fixed bottom-20 right-4 sm:right-8 z-50 flex items-center gap-2.5 rounded-xl border border-leaf/25 bg-surface px-4 py-3 text-sm font-medium text-ink shadow-[0_12px_32px_-8px_rgba(28,25,23,0.18)]"
          >
            <CheckCircle2 className="h-4 w-4 text-leaf shrink-0" />
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-1 text-ink-muted hover:text-ink p-0.5 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2.5"
        >
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Tab Navigation Bar */}
      <div
        role="tablist"
        aria-label="Store settings sections"
        className="bg-surface border border-border-warm rounded-2xl p-1.5 shadow-2xs grid grid-cols-2 sm:grid-cols-4 gap-1"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "bg-grape text-white shadow-xs"
                  : "text-ink-muted hover:text-ink hover:bg-cream"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
          className="space-y-6"
        >
          {/* TAB 1: BRAND & HERO */}
          {activeTab === "brand" && (
            <>
              {/* Store Logo */}
              <section className="bg-surface border border-border-warm rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center gap-3 pb-3.5 border-b border-border-warm">
                  <div className="h-9 w-9 rounded-xl bg-grape-soft text-grape flex items-center justify-center shrink-0">
                    <Store className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      Store Logo &amp; Identity
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Shown in the storefront navbar, footer, invoice header,
                      and admin sidebar
                    </p>
                  </div>
                </div>

                {/* Logo Upload Row */}
                <div className="rounded-2xl border border-border-warm bg-cream/50 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="h-20 w-20 rounded-2xl border border-border-warm bg-surface flex items-center justify-center p-2.5 overflow-hidden shrink-0 shadow-2xs">
                    {form.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={form.logo_url}
                        alt="Store logo preview"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-xl bg-grape text-white flex items-center justify-center">
                        <Grape className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        Storefront Logo
                      </p>
                      <p className="text-xs text-ink-muted">
                        PNG, SVG, or WebP with transparent background
                        recommended (square or horizontal).
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(
                            "logo_url",
                            e.target.files?.[0] ?? null
                          )
                        }
                      />
                      <button
                        type="button"
                        disabled={uploadingField === "logo_url"}
                        onClick={() => logoInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-grape-soft hover:bg-grape hover:text-white text-grape text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {uploadingField === "logo_url" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        {uploadingField === "logo_url"
                          ? "Uploading…"
                          : form.logo_url
                            ? "Replace Logo"
                            : "Upload Logo"}
                      </button>

                      {form.logo_url && (
                        <button
                          type="button"
                          onClick={() => updateField("logo_url", "")}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-surface hover:bg-red-50 hover:text-red-700 hover:border-red-200 px-3 py-2 text-xs font-medium text-ink-muted transition-colors cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reset to Default SVG
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bilingual Name & Tagline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="store-name-en"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Store Name (English) *
                    </label>
                    <input
                      id="store-name-en"
                      type="text"
                      value={form.store_name}
                      onChange={(e) =>
                        updateField("store_name", e.target.value)
                      }
                      placeholder="AngurBari"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="store-name-bn"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Store Name (Bangla)
                    </label>
                    <input
                      id="store-name-bn"
                      type="text"
                      value={form.store_name_bn}
                      onChange={(e) =>
                        updateField("store_name_bn", e.target.value)
                      }
                      placeholder="আঙ্গুরবাড়ি"
                      className={`${INPUT_CLASS} font-bangla`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tagline-en"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Tagline (English)
                    </label>
                    <input
                      id="tagline-en"
                      type="text"
                      value={form.tagline}
                      onChange={(e) => updateField("tagline", e.target.value)}
                      placeholder="Fresh Orchard Grapes & Certified Saplings"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tagline-bn"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Tagline (Bangla)
                    </label>
                    <input
                      id="tagline-bn"
                      type="text"
                      value={form.tagline_bn}
                      onChange={(e) =>
                        updateField("tagline_bn", e.target.value)
                      }
                      placeholder="বাগান থেকে সরাসরি তাজা আঙ্গুর ও কলমের চারা"
                      className={`${INPUT_CLASS} font-bangla`}
                    />
                  </div>
                </div>

                {/* Announcement Bar */}
                <div className="pt-3 border-t border-border-warm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label
                      htmlFor="announcement-bar"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-ink"
                    >
                      <Megaphone className="h-4 w-4 text-grape" />
                      Top Announcement Bar
                    </label>
                    <label className="inline-flex items-center gap-2.5 text-xs font-medium text-ink-muted cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={form.is_announcement_active}
                        onChange={(e) =>
                          updateField(
                            "is_announcement_active",
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 rounded border-border-warm accent-grape cursor-pointer"
                      />
                      Active on storefront
                    </label>
                  </div>
                  <input
                    id="announcement-bar"
                    type="text"
                    value={form.announcement_bar}
                    onChange={(e) =>
                      updateField("announcement_bar", e.target.value)
                    }
                    placeholder="তাজা মৌসুমি আঙ্গুর ও কলমের চারা সারাদেশে হোম ডেলিভারি!"
                    className={`${INPUT_CLASS} font-bangla`}
                  />
                </div>
              </section>

              {/* Hero Banner Configuration */}
              <section className="bg-surface border border-border-warm rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center gap-3 pb-3.5 border-b border-border-warm">
                  <div className="h-9 w-9 rounded-xl bg-leaf-soft text-leaf flex items-center justify-center shrink-0">
                    <ImageIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      Homepage Hero Banner
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Customize the primary headline, subtitle, and hero
                      photography on the landing page
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="hero-title-en"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Hero Title (English)
                    </label>
                    <input
                      id="hero-title-en"
                      type="text"
                      value={form.hero_title}
                      onChange={(e) =>
                        updateField("hero_title", e.target.value)
                      }
                      placeholder="Orchard-Fresh Grapes & Grafted Saplings"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="hero-title-bn"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Hero Title (Bangla)
                    </label>
                    <input
                      id="hero-title-bn"
                      type="text"
                      value={form.hero_title_bn}
                      onChange={(e) =>
                        updateField("hero_title_bn", e.target.value)
                      }
                      placeholder="বাগানের তাজা আঙ্গুর ও মিষ্টি জাতের কলমের চারা"
                      className={`${INPUT_CLASS} font-bangla`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="hero-subtitle-en"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Hero Subtitle (English)
                    </label>
                    <textarea
                      id="hero-subtitle-en"
                      rows={3}
                      value={form.hero_subtitle}
                      onChange={(e) =>
                        updateField("hero_subtitle", e.target.value)
                      }
                      placeholder="Hand-harvested sweet grapes and certified rooftop-ready vines..."
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="hero-subtitle-bn"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Hero Subtitle (Bangla)
                    </label>
                    <textarea
                      id="hero-subtitle-bn"
                      rows={3}
                      value={form.hero_subtitle_bn}
                      onChange={(e) =>
                        updateField("hero_subtitle_bn", e.target.value)
                      }
                      placeholder="সরাসরি রাজশাহী ও আমাদের নিজস্ব বাগান থেকে..."
                      className={`${INPUT_CLASS} font-bangla`}
                    />
                  </div>
                </div>

                {/* Hero Banner Image Upload */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="hero-image-url"
                      className="text-xs font-semibold text-ink"
                    >
                      Hero Banner Image
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        ref={heroInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(
                            "hero_image_url",
                            e.target.files?.[0] ?? null
                          )
                        }
                      />
                      <button
                        type="button"
                        disabled={uploadingField === "hero_image_url"}
                        onClick={() => heroInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-grape-soft hover:bg-grape hover:text-white text-grape text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {uploadingField === "hero_image_url" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        {uploadingField === "hero_image_url"
                          ? "Uploading…"
                          : "Upload Banner"}
                      </button>
                    </div>
                  </div>

                  <input
                    id="hero-image-url"
                    type="text"
                    value={form.hero_image_url}
                    onChange={(e) =>
                      updateField("hero_image_url", e.target.value)
                    }
                    placeholder="/images/hero-vineyard.png or https://..."
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />

                  {form.hero_image_url && (
                    <div className="relative rounded-2xl border border-border-warm bg-cream overflow-hidden aspect-[16/7] max-h-60">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.hero_image_url}
                        alt="Hero banner preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {/* TAB 2: CONTACT & SOCIAL */}
          {activeTab === "contact" && (
            <>
              <section className="bg-surface border border-border-warm rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center gap-3 pb-3.5 border-b border-border-warm">
                  <div className="h-9 w-9 rounded-xl bg-grape-soft text-grape flex items-center justify-center shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      Contact &amp; Farm / Shop Location
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Displayed in the header, footer, WhatsApp chat button, and
                      order confirmations
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Store Phone Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="text"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="+880 1711-000000"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-whatsapp"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      WhatsApp Number *
                    </label>
                    <input
                      id="contact-whatsapp"
                      type="text"
                      value={form.whatsapp}
                      onChange={(e) => updateField("whatsapp", e.target.value)}
                      placeholder="8801711000000"
                      className={INPUT_CLASS}
                    />
                    <p className="text-[11px] text-ink-muted mt-1">
                      Include country code without + (e.g. 88017…) for direct
                      WhatsApp links.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Support Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="hello@angurbari.com"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-maps"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Google Maps URL
                    </label>
                    <input
                      id="contact-maps"
                      type="url"
                      value={form.google_maps_url}
                      onChange={(e) =>
                        updateField("google_maps_url", e.target.value)
                      }
                      placeholder="https://maps.google.com/?q=..."
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-address"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Farm / Shop Address *
                  </label>
                  <textarea
                    id="contact-address"
                    rows={2}
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="AngurBari Vineyard & Nursery, Rajshahi / Dhaka Hub..."
                    className={INPUT_CLASS}
                  />
                </div>
              </section>

              <section className="bg-surface border border-border-warm rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center gap-3 pb-3.5 border-b border-border-warm">
                  <div className="h-9 w-9 rounded-xl bg-leaf-soft text-leaf flex items-center justify-center shrink-0">
                    <Share2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      Social Media Profiles
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Connect your official channels to the storefront footer
                      and structured data
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="social-facebook"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Facebook Page URL
                    </label>
                    <input
                      id="social-facebook"
                      type="url"
                      value={form.facebook_url}
                      onChange={(e) =>
                        updateField("facebook_url", e.target.value)
                      }
                      placeholder="https://facebook.com/angurbari"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="social-instagram"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Instagram URL
                    </label>
                    <input
                      id="social-instagram"
                      type="url"
                      value={form.instagram_url}
                      onChange={(e) =>
                        updateField("instagram_url", e.target.value)
                      }
                      placeholder="https://instagram.com/angurbari"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="social-youtube"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      YouTube Channel URL
                    </label>
                    <input
                      id="social-youtube"
                      type="url"
                      value={form.youtube_url}
                      onChange={(e) =>
                        updateField("youtube_url", e.target.value)
                      }
                      placeholder="https://youtube.com/@angurbari"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </section>
            </>
          )}

          {/* TAB 3: DELIVERY & PAYMENTS */}
          {activeTab === "delivery" && (
            <>
              <section className="bg-surface border border-border-warm rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center gap-3 pb-3.5 border-b border-border-warm">
                  <div className="h-9 w-9 rounded-xl bg-leaf-soft text-leaf flex items-center justify-center shrink-0">
                    <Truck className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      Delivery Charges &amp; Timelines
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Automatically calculated at checkout based on customer
                      delivery zone
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="dhaka-charge"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Inside Dhaka (৳)
                    </label>
                    <input
                      id="dhaka-charge"
                      type="number"
                      min={0}
                      value={form.dhaka_delivery_charge}
                      onChange={(e) =>
                        updateField(
                          "dhaka_delivery_charge",
                          Number(e.target.value)
                        )
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="outside-charge"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Outside Dhaka (৳)
                    </label>
                    <input
                      id="outside-charge"
                      type="number"
                      min={0}
                      value={form.outside_dhaka_delivery_charge}
                      onChange={(e) =>
                        updateField(
                          "outside_dhaka_delivery_charge",
                          Number(e.target.value)
                        )
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="free-threshold"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Free Delivery Threshold (৳)
                    </label>
                    <input
                      id="free-threshold"
                      type="number"
                      min={0}
                      value={form.free_delivery_threshold}
                      onChange={(e) =>
                        updateField(
                          "free_delivery_threshold",
                          Number(e.target.value)
                        )
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                    <p className="text-[11px] text-ink-muted mt-1">
                      Set to 0 to disable free delivery threshold.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label
                      htmlFor="delivery-time-dhaka"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Dhaka Delivery Time
                    </label>
                    <input
                      id="delivery-time-dhaka"
                      type="text"
                      value={form.delivery_time_dhaka}
                      onChange={(e) =>
                        updateField("delivery_time_dhaka", e.target.value)
                      }
                      placeholder="24–48 hours (Same-day for morning orders)"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-time-outside"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Outside Dhaka Delivery Time
                    </label>
                    <input
                      id="delivery-time-outside"
                      type="text"
                      value={form.delivery_time_outside}
                      onChange={(e) =>
                        updateField("delivery_time_outside", e.target.value)
                      }
                      placeholder="2–4 business days via Steadfast / Sundarban"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </section>

              <section className="bg-surface border border-border-warm rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center gap-3 pb-3.5 border-b border-border-warm">
                  <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      Payment Methods &amp; Instructions
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Configure Cash on Delivery, bKash, Nagad, and checkout
                      guidance
                    </p>
                  </div>
                </div>

                {/* COD Toggle Card */}
                <div className="rounded-xl bg-cream/70 border border-border-warm p-4 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-ink">
                      Cash on Delivery (COD)
                    </p>
                    <p className="text-xs text-ink-muted">
                      Allow customers to pay in cash upon delivery (Dhaka:{" "}
                      {formatBDT(Number(form.dhaka_delivery_charge) || 0)},
                      Outside:{" "}
                      {formatBDT(
                        Number(form.outside_dhaka_delivery_charge) || 0
                      )}
                      ).
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={form.cod_enabled}
                      onChange={(e) =>
                        updateField("cod_enabled", e.target.checked)
                      }
                      aria-label="Enable Cash on Delivery"
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-border-warm rounded-full peer peer-checked:bg-leaf transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-transform peer-checked:after:translate-x-5" />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="bkash-number"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      bKash Personal / Merchant Number
                    </label>
                    <input
                      id="bkash-number"
                      type="text"
                      value={form.bkash_number}
                      onChange={(e) =>
                        updateField("bkash_number", e.target.value)
                      }
                      placeholder="01711-000000"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="nagad-number"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Nagad Personal / Merchant Number
                    </label>
                    <input
                      id="nagad-number"
                      type="text"
                      value={form.nagad_number}
                      onChange={(e) =>
                        updateField("nagad_number", e.target.value)
                      }
                      placeholder="01711-000000"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="payment-instructions"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Payment Instructions
                  </label>
                  <textarea
                    id="payment-instructions"
                    rows={3}
                    value={form.payment_instructions}
                    onChange={(e) =>
                      updateField("payment_instructions", e.target.value)
                    }
                    placeholder="For bKash/Nagad, send money and enter your Transaction ID at checkout..."
                    className={INPUT_CLASS}
                  />
                </div>
              </section>
            </>
          )}

          {/* TAB 4: SEO & GOOGLE SEARCH */}
          {activeTab === "seo" && (
            <>
              {/* Live Google Search Result Snippet Preview */}
              <section className="bg-surface border border-border-warm rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-grape-soft text-grape flex items-center justify-center shrink-0">
                    <Search className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-ink">
                      Google Search Result Preview
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Live preview of how your storefront appears in Google
                      search results
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border-warm bg-cream/35 p-4 sm:p-5 space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-full border border-border-warm bg-surface flex items-center justify-center overflow-hidden shrink-0">
                      {form.logo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={form.logo_url}
                          alt=""
                          className="h-5 w-5 object-contain"
                        />
                      ) : (
                        <Grape className="h-3.5 w-3.5 text-grape" />
                      )}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs font-medium text-ink truncate">
                        {form.store_name || "AngurBari"}
                      </p>
                      <p className="text-[11px] text-ink-muted truncate">
                        https://angurbari.com
                      </p>
                    </div>
                  </div>

                  <p className="text-lg font-medium text-[#1a0dab] leading-snug line-clamp-1 pt-0.5">
                    {previewTitle}
                  </p>
                  <p className="text-xs sm:text-[13px] text-[#4d5156] leading-relaxed line-clamp-2">
                    {previewDescription}
                  </p>
                </div>
              </section>

              {/* SEO Metadata Form */}
              <section className="bg-surface border border-border-warm rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center gap-3 pb-3.5 border-b border-border-warm">
                  <div className="h-9 w-9 rounded-xl bg-leaf-soft text-leaf flex items-center justify-center shrink-0">
                    <Globe className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      Search Metadata &amp; Verification
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Control meta tags, social share previews, and Google
                      Search Console ownership
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="seo-title"
                      className="text-xs font-semibold text-ink"
                    >
                      SEO Title
                    </label>
                    <span
                      className={`text-[11px] tabular-nums font-medium ${
                        seoTitleLen > 65
                          ? "text-amber-700"
                          : seoTitleLen >= 30
                            ? "text-leaf"
                            : "text-ink-muted"
                      }`}
                    >
                      {seoTitleLen} / 60 chars
                    </span>
                  </div>
                  <input
                    id="seo-title"
                    type="text"
                    value={form.seo_title}
                    onChange={(e) => updateField("seo_title", e.target.value)}
                    placeholder="AngurBari — Fresh Orchard Grapes & Grafted Saplings in Bangladesh"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="seo-description"
                      className="text-xs font-semibold text-ink"
                    >
                      Meta Description
                    </label>
                    <span
                      className={`text-[11px] tabular-nums font-medium ${
                        seoDescLen > 165
                          ? "text-red-700"
                          : seoDescLen >= 110
                            ? "text-leaf"
                            : "text-ink-muted"
                      }`}
                    >
                      {seoDescLen} / 160 chars
                    </span>
                  </div>
                  <textarea
                    id="seo-description"
                    rows={3}
                    value={form.seo_description}
                    onChange={(e) =>
                      updateField("seo_description", e.target.value)
                    }
                    placeholder="Order fresh, chemical-free sweet grapes and certified grafted grape saplings online in Bangladesh..."
                    className={INPUT_CLASS}
                  />
                  <p className="text-[11px] text-ink-muted mt-1">
                    Aim for 120–160 characters so Google doesn&apos;t truncate
                    your description.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="seo-keywords"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Meta Keywords
                  </label>
                  <input
                    id="seo-keywords"
                    type="text"
                    value={form.seo_keywords}
                    onChange={(e) =>
                      updateField("seo_keywords", e.target.value)
                    }
                    placeholder="fresh grapes bangladesh, grape saplings dhaka, angur chara, rajshahi grapes"
                    className={INPUT_CLASS}
                  />
                  <p className="text-[11px] text-ink-muted mt-1">
                    Comma-separated English and Bangla search terms.
                  </p>
                </div>

                {/* OG Image Upload */}
                <div className="space-y-3 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label
                        htmlFor="og-image-url"
                        className="text-xs font-semibold text-ink"
                      >
                        Social Share OG Image (1200 × 630)
                      </label>
                      <p className="text-[11px] text-ink-muted">
                        Shown when your store link is shared on Facebook,
                        WhatsApp, or LinkedIn
                      </p>
                    </div>

                    <div>
                      <input
                        ref={ogInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(
                            "og_image_url",
                            e.target.files?.[0] ?? null
                          )
                        }
                      />
                      <button
                        type="button"
                        disabled={uploadingField === "og_image_url"}
                        onClick={() => ogInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-grape-soft hover:bg-grape hover:text-white text-grape text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {uploadingField === "og_image_url" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        {uploadingField === "og_image_url"
                          ? "Uploading…"
                          : "Upload OG Image"}
                      </button>
                    </div>
                  </div>

                  <input
                    id="og-image-url"
                    type="text"
                    value={form.og_image_url}
                    onChange={(e) =>
                      updateField("og_image_url", e.target.value)
                    }
                    placeholder="/images/hero-vineyard.png or https://..."
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />

                  {form.og_image_url && (
                    <div className="rounded-2xl border border-border-warm bg-cream overflow-hidden aspect-[1200/630] max-w-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.og_image_url}
                        alt="Open Graph preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Google Search Console Verification Token */}
                <div className="pt-2 border-t border-border-warm">
                  <label
                    htmlFor="gsc-token"
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Google Search Console Verification Token
                  </label>
                  <input
                    id="gsc-token"
                    type="text"
                    value={form.google_site_verification}
                    onChange={(e) =>
                      updateField("google_site_verification", e.target.value)
                    }
                    placeholder="e.g. abc123XYZ_google_verification_token"
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />
                  <p className="text-[11px] text-ink-muted mt-1">
                    Paste only the{" "}
                    <code className="font-mono text-ink bg-cream-dark px-1 py-0.5 rounded">
                      content
                    </code>{" "}
                    token value from Google Search Console HTML tag
                    verification.
                  </p>
                </div>
              </section>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Sticky Save Bar */}
      <div className="sticky bottom-4 z-30">
        <div className="rounded-2xl border border-border-warm bg-surface/95 backdrop-blur-md px-4 sm:px-5 py-3.5 shadow-[0_12px_32px_-10px_rgba(28,25,23,0.16)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-ink-muted min-w-0">
            {dirty ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Unsaved changes
              </span>
            ) : (
              <span>
                {updatedAt
                  ? `Last saved: ${formatDate(updatedAt)}`
                  : "All changes synced"}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={saving || uploadingField !== null}
            className="inline-flex items-center gap-2 rounded-xl bg-grape hover:bg-grape-dark active:scale-[0.99] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 shadow-[0_6px_16px_-6px_rgba(74,29,106,0.45)] transition cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
