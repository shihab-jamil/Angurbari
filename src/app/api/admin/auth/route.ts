import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_OTP_COOKIE_NAME,
  createAdminSessionToken,
  createOtpChallengeToken,
  generateSixDigitOtp,
  getAdminAuthProvider,
  getAdminSession,
  isAllowedAdminEmail,
  sendOtpViaResend,
  verifyOtpChallengeToken,
} from "@/lib/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const authProvider = getAdminAuthProvider();
  const session = await getAdminSession();

  return NextResponse.json({
    authenticated: Boolean(session),
    email: session?.email,
    authProvider,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: "request_otp" | "verify_otp";
      email?: string;
      otp?: string;
    };

    const action = body.action;
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!isAllowedAdminEmail(email)) {
      return NextResponse.json(
        { error: "You are not authorized." },
        { status: 403 }
      );
    }

    const authProvider = getAdminAuthProvider();

    if (action === "request_otp") {
      if (authProvider === "supabase") {
        // Use implicit flow without PKCE so Supabase GoTrue issues a standard
        // 6-digit email OTP verifiable via verifyOtp (PKCE prefixes tokens and
        // causes verifyOtp to fail with otp_expired).
        const otpClient = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          {
            auth: {
              flowType: "implicit",
              persistSession: false,
              autoRefreshToken: false,
            },
          }
        );

        const { error } = await otpClient.auth.signInWithOtp({
          email,
          options: {
            shouldCreateUser: true,
          },
        });

        if (error) {
          return NextResponse.json(
            { error: error.message || "Could not send OTP email." },
            { status: 400 }
          );
        }

        return NextResponse.json({
          ok: true,
          message: "A 6-digit OTP has been sent to your email.",
          authProvider: "supabase",
        });
      }

      const otp = generateSixDigitOtp();
      const challengeToken = createOtpChallengeToken(email, otp);

      if (authProvider === "resend") {
        const sent = await sendOtpViaResend(email, otp);
        if (!sent.ok) {
          return NextResponse.json(
            { error: sent.error || "Failed to send OTP email." },
            { status: 502 }
          );
        }
      } else {
        if (process.env.NODE_ENV === "production") {
          return NextResponse.json(
            {
              error:
                "Email OTP provider is not configured yet. Add Supabase Auth keys or RESEND_API_KEY in Vercel Environment Variables.",
            },
            { status: 503 }
          );
        }
        console.log(
          `\n========================================\n[AngurBari Admin OTP]\nEmail: ${email}\nCode : ${otp}\n(Expires in 10 minutes)\n========================================\n`
        );
      }

      const response = NextResponse.json({
        ok: true,
        message:
          authProvider === "resend"
            ? "A 6-digit OTP has been sent to your email."
            : "Local dev mode: OTP printed in your server terminal.",
        authProvider,
      });

      response.cookies.set(ADMIN_OTP_COOKIE_NAME, challengeToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 10,
      });

      return response;
    }

    if (action === "verify_otp") {
      const otp = typeof body.otp === "string" ? body.otp.replace(/\s+/g, "") : "";
      if (!/^\d{6,8}$/.test(otp)) {
        return NextResponse.json(
          { error: "Please enter the OTP code from your email (6–8 digits)." },
          { status: 400 }
        );
      }

      if (authProvider === "supabase") {
        const supabase = await createServerSupabaseClient();
        if (!supabase) {
          return NextResponse.json(
            { error: "Supabase Auth is not available." },
            { status: 500 }
          );
        }

        let verifyResult = await supabase.auth.verifyOtp({
          email,
          token: otp,
          type: "email",
        });

        // Fallback for magiclink or first-time signup tokens
        if (verifyResult.error || !verifyResult.data.user) {
          for (const fallbackType of ["magiclink", "signup"] as const) {
            const alt = await supabase.auth.verifyOtp({
              email,
              token: otp,
              type: fallbackType,
            });
            if (!alt.error && alt.data.user) {
              verifyResult = alt;
              break;
            }
          }
        }

        if (verifyResult.error || !verifyResult.data.user) {
          return NextResponse.json(
            {
              error:
                verifyResult.error?.message || "Invalid or expired OTP code.",
            },
            { status: 401 }
          );
        }

        return NextResponse.json({
          ok: true,
          email: verifyResult.data.user.email,
          authProvider: "supabase",
        });
      }

      const cookieStore = await cookies();
      const challengeToken = cookieStore.get(ADMIN_OTP_COOKIE_NAME)?.value;
      const check = verifyOtpChallengeToken(challengeToken, email, otp);

      if (!check.valid) {
        return NextResponse.json(
          { error: check.reason || "Invalid or expired OTP code." },
          { status: 401 }
        );
      }

      const sessionToken = createAdminSessionToken(email);
      const response = NextResponse.json({
        ok: true,
        email,
        authProvider,
      });

      response.cookies.set(ADMIN_COOKIE_NAME, sessionToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      response.cookies.set(ADMIN_OTP_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
      });

      return response;
    }

    return NextResponse.json(
      { error: "Invalid action. Use 'request_otp' or 'verify_otp'." },
      { status: 400 }
    );
  } catch (err) {
    console.error("Admin OTP auth POST error:", err);
    return NextResponse.json(
      { error: "Unable to process authentication request." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    if (getAdminAuthProvider() === "supabase") {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    response.cookies.set(ADMIN_OTP_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (err) {
    console.error("Admin auth DELETE error:", err);
    return NextResponse.json({ ok: true });
  }
}
