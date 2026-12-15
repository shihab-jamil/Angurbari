import { NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const timestamp = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "demo",
      timestamp,
    });
  }

  try {
    const supabase = isSupabaseAdminConfigured()
      ? createAdminSupabaseClient()
      : await createServerSupabaseClient();

    if (supabase) {
      // Lightweight query to keep Supabase free-tier database active
      await supabase.from("store_settings").select("id").limit(1);
    }

    return NextResponse.json({
      ok: true,
      mode: "supabase",
      timestamp,
    });
  } catch (err) {
    console.error("Health check Supabase ping error:", err);
    return NextResponse.json(
      {
        ok: false,
        mode: "supabase",
        error: err instanceof Error ? err.message : "Database ping failed",
        timestamp,
      },
      { status: 500 }
    );
  }
}
