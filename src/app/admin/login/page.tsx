"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Grape,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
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

  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [storeName, setStoreName] = useState("AngurBari");

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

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
          // Continue to sign-in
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

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (step === "otp") {
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    }
  }, [step]);

  async function requestOtp(targetEmail: string) {
    setError(null);
    setInfo(null);

    const trimmedEmail = targetEmail.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid admin email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_otp",
          email: trimmedEmail,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        setError(data.error || "Could not send OTP. Please try again.");
        setSubmitting(false);
        return;
      }

      setEmail(trimmedEmail);
      setOtpDigits(["", "", "", "", "", ""]);
      setStep("otp");
      setResendCooldown(60);
      setInfo(data.message || "A 6-digit OTP has been sent to your email.");
    } catch {
      setError("Unable to reach the server. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRequestOtpSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await requestOtp(email);
  }

  async function handleVerifyOtpSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const otp = otpDigits.join("");
    if (otp.length !== 6) {
      setError("Please enter all 6 digits of your OTP code.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          email: email.trim().toLowerCase(),
          otp,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(data.error || "Invalid or expired OTP code.");
        setSubmitting(false);
        return;
      }

      router.replace("/admin");
    } catch {
      setError("Unable to reach the server. Please check your connection.");
      setSubmitting(false);
    }
  }

  function handleOtpChange(index: number, value: string) {
    if (error) setError(null);
    const digitsOnly = value.replace(/\D/g, "");
    if (!digitsOnly) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    // Support pasting full 6-digit code
    if (digitsOnly.length > 1) {
      const chars = digitsOnly.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(chars.length, 5);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digitsOnly;
      return next;
    });

    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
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
        transition: { duration: 0.45, ease: EDITORIAL_EASE },
      };

  const brandMotionProps = prefersReduced
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.38, ease: EDITORIAL_EASE },
      };

  return (
    <div className="min-h-screen bg-cream relative flex flex-col items-center justify-center px-4 py-12 selection:bg-grape-soft selection:text-grape">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 right-[-10%] h-96 w-96 rounded-full bg-grape/[0.04] blur-3xl" />
        <div className="absolute -bottom-32 left-[-10%] h-96 w-96 rounded-full bg-leaf/[0.05] blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-[430px]">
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
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50/90 px-3.5 py-3 text-sm text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-leaf/25 bg-leaf-soft/70 px-3.5 py-3 text-sm text-leaf flex items-start gap-2.5"
            >
              <CheckCircle2 className="h-4 w-4 text-leaf shrink-0 mt-0.5" />
              <span>{info}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === "email" ? (
              <motion.div
                key="email-step"
                initial={prefersReduced ? false : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, x: 10 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              >
                <div className="mb-6">
                  <h2 className="text-lg font-semibold tracking-tight text-ink">
                    Sign in with Email OTP
                  </h2>
                  <p className="text-sm text-ink-muted mt-1">
                    Enter your authorized admin email address. We&apos;ll send a
                    6-digit one-time verification code.
                  </p>
                </div>

                <form
                  onSubmit={handleRequestOtpSubmit}
                  noValidate
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Admin Email Address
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
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-border-warm bg-cream/40 pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 caret-grape focus:outline-none focus:ring-2 focus:ring-grape/20 focus:border-grape focus:bg-surface transition"
                      />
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
                        Sending OTP…
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-4 w-4" />
                        Send 6-Digit OTP
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="otp-step"
                initial={prefersReduced ? false : { opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, x: -10 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              >
                <div className="mb-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold tracking-tight text-ink">
                      Enter Verification Code
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("email");
                        setError(null);
                        setInfo(null);
                      }}
                      className="text-xs font-medium text-grape hover:underline cursor-pointer"
                    >
                      Change email
                    </button>
                  </div>
                  <p className="text-sm text-ink-muted mt-1">
                    Enter the 6-digit code sent to{" "}
                    <span className="font-semibold text-ink">{email}</span>.
                  </p>
                </div>

                <form
                  onSubmit={handleVerifyOtpSubmit}
                  noValidate
                  className="space-y-5"
                >
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-2">
                      6-Digit OTP Code
                    </label>
                    <div className="grid grid-cols-6 gap-2">
                      {otpDigits.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => {
                            otpRefs.current[index] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          maxLength={6}
                          aria-label={`OTP digit ${index + 1}`}
                          value={digit}
                          onChange={(e) =>
                            handleOtpChange(index, e.target.value)
                          }
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          className="h-12 w-full rounded-xl border border-border-warm bg-cream/40 text-center text-lg font-bold text-ink caret-grape focus:outline-none focus:ring-2 focus:ring-grape/25 focus:border-grape focus:bg-surface transition"
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || otpDigits.join("").length !== 6}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-grape hover:bg-grape-dark active:scale-[0.99] disabled:opacity-60 disabled:active:scale-100 text-white font-semibold text-sm py-2.5 px-4 shadow-[0_6px_16px_-6px_rgba(74,29,106,0.45)] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-grape focus-visible:ring-offset-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying…
                      </>
                    ) : (
                      "Verify & Sign In"
                    )}
                  </button>

                  <div className="flex items-center justify-between text-xs text-ink-muted pt-1">
                    <span>Didn&apos;t receive the code?</span>
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || submitting}
                      onClick={() => requestOtp(email)}
                      className="inline-flex items-center gap-1 font-semibold text-grape hover:text-grape-dark disabled:text-ink-muted/60 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <RefreshCw className="h-3 w-3" />
                      {resendCooldown > 0
                        ? `Resend in ${resendCooldown}s`
                        : "Resend OTP"}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-6 pt-5 border-t border-border-warm flex items-center justify-center gap-2 text-xs text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-leaf shrink-0" />
            <span>Passwordless Email OTP protected access</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
