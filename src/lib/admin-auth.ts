import crypto from "node:crypto";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "./supabase/client";
import { createServerSupabaseClient } from "./supabase/server";

export const ADMIN_COOKIE_NAME = "angurbari_admin_session";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export type AdminAuthProvider = "supabase" | "credentials";

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "angurbari-admin-session-secret-2026"
  );
}

function getConfiguredAdminCredentials(): { email: string; password: string } {
  return {
    email: (process.env.ADMIN_EMAIL || "admin@angurbari.com")
      .trim()
      .toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "AngurBari@2026",
  };
}

export function getAdminAuthProvider(): AdminAuthProvider {
  return isSupabaseConfigured() ? "supabase" : "credentials";
}

function safeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf-8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf-8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyAdminCredentials(
  email: string,
  password: string
): boolean {
  const expected = getConfiguredAdminCredentials();
  const emailMatch = safeStringEqual(
    email.trim().toLowerCase(),
    expected.email
  );
  const passwordMatch = safeStringEqual(password, expected.password);
  return emailMatch && passwordMatch;
}

export function createAdminSessionToken(email: string): string {
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
  });
  const encoded = Buffer.from(payload, "utf-8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined
): { email: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as { email?: string; exp?: number };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) {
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

  if (provider === "credentials") {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    const verified = verifyAdminSessionToken(token);
    if (!verified) return null;
    return { email: verified.email, authProvider: "credentials" };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email) return null;
  return { email: user.email, authProvider: "supabase" };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const session = await getAdminSession();
  return session !== null;
}
