import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getStoreSettings, updateStoreSettings } from "@/lib/data";
import type { UpdateStoreSettingsInput } from "@/lib/types";

const STRING_SETTINGS_KEYS = [
  "store_name",
  "store_name_bn",
  "tagline",
  "tagline_bn",
  "hero_title",
  "hero_title_bn",
  "hero_subtitle",
  "hero_subtitle_bn",
  "hero_image_url",
  "phone",
  "whatsapp",
  "email",
  "address",
  "facebook_url",
  "instagram_url",
  "youtube_url",
  "google_maps_url",
  "delivery_time_dhaka",
  "delivery_time_outside",
  "bkash_number",
  "nagad_number",
  "payment_instructions",
  "announcement_bar",
  "seo_title",
  "seo_description",
  "seo_keywords",
  "og_image_url",
  "google_site_verification",
] as const;

export async function GET() {
  try {
    const settings = await getStoreSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("GET /api/settings error:", err);
    return NextResponse.json(
      { error: "Failed to load store settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updates: UpdateStoreSettingsInput = {};

    for (const key of STRING_SETTINGS_KEYS) {
      if (body[key] !== undefined && body[key] !== null) {
        updates[key] = String(body[key]).trim();
      }
    }

    if (body.logo_url !== undefined) {
      if (body.logo_url === null || String(body.logo_url).trim() === "") {
        updates.logo_url = null;
      } else {
        updates.logo_url = String(body.logo_url).trim();
      }
    }

    if (body.cod_enabled !== undefined) {
      updates.cod_enabled = Boolean(body.cod_enabled);
    }

    if (body.is_announcement_active !== undefined) {
      updates.is_announcement_active = Boolean(body.is_announcement_active);
    }

    if (body.dhaka_delivery_charge !== undefined) {
      const val = Number(body.dhaka_delivery_charge);
      if (!Number.isFinite(val) || val < 0) {
        return NextResponse.json(
          { error: "dhaka_delivery_charge must be a non-negative number." },
          { status: 400 }
        );
      }
      updates.dhaka_delivery_charge = Math.round(val);
    }

    if (body.outside_dhaka_delivery_charge !== undefined) {
      const val = Number(body.outside_dhaka_delivery_charge);
      if (!Number.isFinite(val) || val < 0) {
        return NextResponse.json(
          {
            error:
              "outside_dhaka_delivery_charge must be a non-negative number.",
          },
          { status: 400 }
        );
      }
      updates.outside_dhaka_delivery_charge = Math.round(val);
    }

    if (body.free_delivery_threshold !== undefined) {
      const val = Number(body.free_delivery_threshold);
      if (!Number.isFinite(val) || val < 0) {
        return NextResponse.json(
          { error: "free_delivery_threshold must be a non-negative number." },
          { status: 400 }
        );
      }
      updates.free_delivery_threshold = Math.round(val);
    }

    const settings = await updateStoreSettings(updates);
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("PATCH /api/settings error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to update store settings.",
      },
      { status: 500 }
    );
  }
}
