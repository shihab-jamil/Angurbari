import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminAuthProvider,
  getAdminSession,
  verifyAdminCredentials,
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
      email?: string;
      password?: string;
    };

    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const authProvider = getAdminAuthProvider();

    if (authProvider === "credentials") {
      if (!verifyAdminCredentials(email, password)) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }

      const token = createAdminSessionToken(email);
      const response = NextResponse.json({
        ok: true,
        email: email.toLowerCase(),
        authProvider: "credentials",
      });

      response.cookies.set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Authentication service unavailable." },
        { status: 500 }
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Invalid login credentials." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      ok: true,
      email: data.user.email,
      authProvider: "supabase",
    });
  } catch (err) {
    console.error("Admin auth POST error:", err);
    return NextResponse.json(
      { error: "Unable to process login request." },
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
    return response;
  } catch (err) {
    console.error("Admin auth DELETE error:", err);
    return NextResponse.json({ ok: true });
  }
}
