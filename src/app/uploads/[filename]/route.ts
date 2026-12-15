import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

const SAFE_FILENAME_RE = /^[a-z0-9][a-z0-9._-]{0,120}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const base = path.basename(filename);

    if (
      !base ||
      base !== filename ||
      base.includes("..") ||
      !SAFE_FILENAME_RE.test(base)
    ) {
      return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
    }

    const ext = path.extname(base).toLowerCase();
    const contentType = MIME_BY_EXT[ext];
    if (!contentType) {
      return NextResponse.json(
        { error: "Unsupported file type." },
        { status: 400 }
      );
    }

    const uploadsDir = path.resolve(process.cwd(), "public", "uploads");
    const filePath = path.resolve(uploadsDir, base);

    if (!filePath.startsWith(uploadsDir + path.sep)) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const buffer = await fs.readFile(filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }
    console.error("GET /uploads/[filename] error:", err);
    return NextResponse.json(
      { error: "Failed to read uploaded file." },
      { status: 500 }
    );
  }
}
