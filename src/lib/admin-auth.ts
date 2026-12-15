import crypto from "node:crypto";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "./supabase/client";
import { createServerSupabaseClient } from "./supabase/server";

export const ADMIN_COOKIE_NAME = "angurbari_admin_session";
export const ADMIN_OTP_COOKIE_NAME = "angurbari_admin_otp_challenge";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const OTP_TTL_MS = 1000 * 60 * 10; // 10 minutes

export type AdminAuthProvider = "supabase" | "resend" | "local-console";

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.RESEND_API_KEY ||
    "angurbari-admin-session-secret-2026"
  );
}

export function getAllowedAdminEmails(): string[] {
  const raw =
    process.env.ADMIN_EMAILS ||
    process.env.ADMIN_EMAIL ||
    "shihab9720@gmail.com,labibjamil2003@gmail.com";

  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.includes("@"));
}

export function isAllowedAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) return false;
  const allowed = getAllowedAdminEmails();
  return allowed.includes(normalized);
}

export function getAdminAuthProvider(): AdminAuthProvider {
  if (isSupabaseConfigured()) return "supabase";
  if (process.env.RESEND_API_KEY) return "resend";
  return "local-console";
}

function signPayload(encoded: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf-8");
  const bufB = Buffer.from(b, "utf-8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${email.trim().toLowerCase()}:${otp.trim()}`)
    .digest("hex");
}

export function generateSixDigitOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

export function createOtpChallengeToken(email: string, otp: string): string {
  const normalized = email.trim().toLowerCase();
  const payload = JSON.stringify({
    email: normalized,
    otpHash: hashOtp(normalized, otp),
    exp: Date.now() + OTP_TTL_MS,
  });
  const encoded = Buffer.from(payload, "utf-8").toString("base64url");
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifyOtpChallengeToken(
  token: string | undefined,
  email: string,
  otp: string
): { valid: boolean; reason?: string } {
  if (!token) {
    return { valid: false, reason: "OTP session expired. Please request a new code." };
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return { valid: false, reason: "Invalid OTP session. Please request a new code." };
  }

  const [encoded, sig] = parts;
  if (!safeEqual(sig, signPayload(encoded))) {
    return { valid: false, reason: "Invalid OTP session. Please request a new code." };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as { email?: string; otpHash?: string; exp?: number };

    if (!parsed.email || !parsed.otpHash || !parsed.exp) {
      return { valid: false, reason: "Invalid OTP session. Please request a new code." };
    }

    if (Date.now() > parsed.exp) {
      return { valid: false, reason: "This OTP has expired. Please request a new code." };
    }

    const normalized = email.trim().toLowerCase();
    if (!safeEqual(parsed.email, normalized)) {
      return { valid: false, reason: "Email does not match the OTP request." };
    }

    const expectedHash = hashOtp(normalized, otp);
    if (!safeEqual(parsed.otpHash, expectedHash)) {
      return { valid: false, reason: "Incorrect OTP code. Please try again." };
    }

    return { valid: true };
  } catch {
    return { valid: false, reason: "Invalid OTP session. Please request a new code." };
  }
}

export async function sendOtpViaResend(
  email: string,
  otp: string
): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }

  const from =
    process.env.RESEND_FROM_EMAIL || "AngurBari Admin <onboarding@resend.dev>";

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #FAF8F5; border-radius: 16px; border: 1px solid #E7E0D8;">
      <div style="text-align: center; margin-bottom: 24px;">
        <div style="display: inline-block; background: #4A1D6A; color: #ffffff; font-weight: 700; font-size: 18px; padding: 10px 18px; border-radius: 12px;">
          AngurBari Admin
        </div>
      </div>
      <h2 style="margin: 0 0 8px; color: #1C1917; font-size: 20px; text-align: center;">Your Admin Login OTP</h2>
      <p style="margin: 0 0 24px; color: #57534E; font-size: 14px; line-height: 1.6; text-align: center;">
        Use the 6-digit one-time code below to sign in to the AngurBari Admin Portal. This code expires in 10 minutes.
      </p>
      <div style="background: #ffffff; border: 1px solid #E7E0D8; border-radius: 12px; padding: 20px; text-align: center; letter-spacing: 10px; font-size: 32px; font-weight: 800; color: #4A1D6A; font-family: monospace;">
        ${otp}
      </div>
      <p style="margin: 24px 0 0; color: #78716C; font-size: 12px; text-align: center;">
        If you did not request this code, you can safely ignore this email.
      </p>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: `${otp} is your AngurBari Admin login code`,
        html,
      }),
    });

    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as {
        message?: string;
      };
      return {
        ok: false,
        error: errData.message || `Email provider error (${res.status}).`,
      };
    }

    return { ok: true };
  } catch (err) {
    console.error("Resend email send error:", err);
    return { ok: false, error: "Failed to contact email provider." };
  }
}

export function createAdminSessionToken(email: string): string {
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
  });
  const encoded = Buffer.from(payload, "utf-8").toString("base64url");
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined
): { email: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  if (!safeEqual(sig, signPayload(encoded))) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as { email?: string; exp?: number };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    if (!isAllowedAdminEmail(parsed.email)) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export interface AdminSession {
  email: string;
  authProvider: AdminAuthProvider;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const provider = getAdminAuthProvider();

  if (provider === "supabase") {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!error && user && user.email && isAllowedAdminEmail(user.email)) {
        return { email: user.email, authProvider: "supabase" };
      }
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifyAdminSessionToken(token);
  if (!verified) return null;
  return { email: verified.email, authProvider: provider };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const session = await getAdminSession();
  return session !== null;
}
