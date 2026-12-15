import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  createAdminSupabaseClient,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

function sanitizeFilename(name: string): string {
  const ext = path.extname(name).toLowerCase() || ".png";
  const base = path
    .basename(name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${Date.now()}-${base || "image"}${ext}`;
}

export async function POST(request: Request) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided (expected field 'file')." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP, or AVIF images are allowed." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const filename = sanitizeFilename(file.name || "upload.png");

    if (isSupabaseConfigured()) {
      const supabase = isSupabaseAdminConfigured()
        ? createAdminSupabaseClient()
        : await createServerSupabaseClient();

      if (supabase) {
        const storagePath = `uploads/${filename}`;
        const { error: uploadErr } = await supabase.storage
          .from("product-images")
          .upload(storagePath, buffer, {
            contentType: file.type || "image/png",
            upsert: false,
          });

        if (uploadErr) {
          throw new Error(uploadErr.message);
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("product-images").getPublicUrl(storagePath);

        return NextResponse.json({ url: publicUrl });
      }
    }

    // Demo mode: save locally to public/uploads/
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    const filePath = path.join(uploadsDir, filename);
    await fs.writeFile(filePath, buffer);

    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to upload image.",
      },
      { status: 500 }
    );
  }
}
