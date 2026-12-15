import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteProduct,
  getProductById,
  getProductBySlug,
  updateProduct,
} from "@/lib/data";
import type { ProductFaq, UpdateProductInput } from "@/lib/types";

function sanitizeHighlights(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => String(item ?? "").trim())
    .filter((item) => item.length > 0);
}

function sanitizeSpecifications(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const k = key.trim();
    const v = String(value ?? "").trim();
    if (k && v) {
      result[k] = v;
    }
  }
  return result;
}

function sanitizeFaqs(raw: unknown): ProductFaq[] {
  if (!Array.isArray(raw)) return [];
  const result: ProductFaq[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as { q?: unknown; a?: unknown };
    const q = String(obj.q ?? "").trim();
    const a = String(obj.a ?? "").trim();
    if (q && a) {
      result.push({ q, a });
    }
  }
  return result;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = (await getProductById(id)) ?? (await getProductBySlug(id));
    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ product });
  } catch (err) {
    console.error("GET /api/products/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to load product." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as UpdateProductInput & {
      compare_price?: number | null;
    };

    const updates: UpdateProductInput = { ...body };
    if (
      updates.compare_at_price === undefined &&
      body.compare_price !== undefined
    ) {
      updates.compare_at_price = body.compare_price;
    }

    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0) {
        return NextResponse.json(
          { error: "price must be a valid non-negative number." },
          { status: 400 }
        );
      }
      updates.price = price;
    }

    if (body.variety !== undefined) {
      updates.variety = String(body.variety ?? "").trim();
    }
    if (body.highlights !== undefined) {
      updates.highlights = sanitizeHighlights(body.highlights);
    }
    if (body.specifications !== undefined) {
      updates.specifications = sanitizeSpecifications(body.specifications);
    }
    if (body.delivery_info !== undefined) {
      updates.delivery_info = String(body.delivery_info ?? "").trim();
    }
    if (body.guarantee_text !== undefined) {
      updates.guarantee_text = String(body.guarantee_text ?? "").trim();
    }
    if (body.faqs !== undefined) {
      updates.faqs = sanitizeFaqs(body.faqs);
    }

    const product = await updateProduct(id, updates);
    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ product });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update product.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const deleted = await deleteProduct(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/products/[id] error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete product.",
      },
      { status: 500 }
    );
  }
}
