"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Grape,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import type { StoreSettings } from "@/lib/types";

interface AuthStatusResponse {
  authenticated: boolean;
  email?: string;
  authProvider?: string;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [storeName, setStoreName] = useState("AngurBari");

  useEffect(() => {
    let active = true;

    async function init() {
      const [authResult, settingsResult] = await Promise.allSettled([
        fetch("/api/admin/auth", { cache: "no-store" }),
        fetch("/api/settings", { cache: "no-store" }),
      ]);

      if (!active) return;

      if (authResult.status === "fulfilled" && authResult.value.ok) {
        try {
          const data = (await authResult.value.json()) as AuthStatusResponse;
          if (!active) return;
          if (data.authenticated) {
            router.replace("/admin");
            return;
          }
        } catch {
          // Allow manual sign-in if response parsing fails
        }
      }

      if (settingsResult.status === "fulfilled" && settingsResult.value.ok) {
        try {
          const data = (await settingsResult.value.json()) as {
            settings?: StoreSettings;
          };
          if (active && data.settings) {
            if (data.settings.logo_url) setLogoUrl(data.settings.logo_url);
            if (data.settings.store_name) setStoreName(data.settings.store_name);
          }
        } catch {
          // Keep default branding
        }
      }

      if (active) setCheckingAuth(false);
    }

    init();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid admin email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          data.error ||
            "Invalid email or password. Please check your credentials and try again."
        );
        setSubmitting(false);
        return;
      }

      router.replace("/admin");
    } catch {
      setError("Unable to reach the server. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-ink-muted">
          <Loader2 className="h-6 w-6 animate-spin text-grape" />
          <p className="text-sm font-medium">Verifying admin session…</p>
        </div>
      </div>
    );
  }

  const cardMotionProps = prefersReduced
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.48, ease: EDITORIAL_EASE },
      };

  const brandMotionProps = prefersReduced
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4, ease: EDITORIAL_EASE },
      };

  return (
    <div className="min-h-screen bg-cream relative flex flex-col items-center justify-center px-4 py-12 selection:bg-grape-soft selection:text-grape">
      {/* Subtle botanical wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 right-[-10%] h-96 w-96 rounded-full bg-grape/[0.04] blur-3xl" />
        <div className="absolute -bottom-32 left-[-10%] h-96 w-96 rounded-full bg-leaf/[0.05] blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-[420px]">
        <motion.div {...brandMotionProps} className="mb-7 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-grape transition-colors mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to {storeName} Storefront
          </Link>

          <div className="flex flex-col items-center gap-3">
            {logoUrl && !logoError ? (
              <div className="h-14 w-14 rounded-2xl bg-surface border border-border-warm shadow-xs flex items-center justify-center p-2 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoUrl}
                  alt={storeName}
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="h-13 w-13 rounded-2xl bg-grape text-white flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(74,29,106,0.4)]">
                <Grape className="h-6 w-6" />
              </div>
            )}

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-ink">
                {storeName} Admin
              </h1>
              <p className="text-sm text-ink-muted font-bangla mt-0.5">
                আঙ্গুরবাড়ি স্টোর ম্যানেজমেন্ট পোর্টাল
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          {...cardMotionProps}
          className="bg-surface border border-border-warm rounded-2xl shadow-[0_12px_36px_-16px_rgba(28,25,23,0.12)] p-6 sm:p-8"
        >
          <div className="mb-6">
            <h2 className="text-lg font-semibold tracking-tight text-ink">
              Sign in to Dashboard
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              Enter your administrator credentials to manage products, orders,
              and storefront settings.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50/90 px-3.5 py-3 text-sm text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="name@angurbari.com"
                  className="w-full rounded-xl border border-border-warm bg-cream/40 pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 caret-grape focus:outline-none focus:ring-2 focus:ring-grape/20 focus:border-grape focus:bg-surface transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-border-warm bg-cream/40 pl-10 pr-11 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 caret-grape focus:outline-none focus:ring-2 focus:ring-grape/20 focus:border-grape focus:bg-surface transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-1.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-grape/30 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-grape hover:bg-grape-dark active:scale-[0.99] disabled:opacity-60 disabled:active:scale-100 text-white font-semibold text-sm py-2.5 px-4 shadow-[0_6px_16px_-6px_rgba(74,29,106,0.45)] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-grape focus-visible:ring-offset-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-border-warm flex items-center justify-center gap-2 text-xs text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-leaf shrink-0" />
            <span>Protected administrator access</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
