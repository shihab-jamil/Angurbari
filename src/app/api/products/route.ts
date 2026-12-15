import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createProduct, getCategories, getProducts } from "@/lib/data";
import type { CreateProductInput, ProductFaq } from "@/lib/types";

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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get("category") || undefined;
    const search = searchParams.get("search") || undefined;
    const featuredParam = searchParams.get("featured");
    const sortParam = searchParams.get("sort") as
      | "featured"
      | "price_asc"
      | "price_desc"
      | "newest"
      | null;

    const isAdmin = await isAdminAuthenticated();
    const includeInactive =
      isAdmin || searchParams.get("includeInactive") === "true";

    const [products, categories] = await Promise.all([
      getProducts({
        categorySlug,
        search,
        featured: featuredParam === "true" ? true : undefined,
        sort: sortParam || undefined,
        includeInactive: isAdmin ? includeInactive : false,
      }),
      getCategories(isAdmin),
    ]);

    return NextResponse.json({ products, categories });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as Partial<CreateProductInput> & {
      compare_price?: number | null;
    };

    if (!body.name || !body.category_id || body.price === undefined) {
      return NextResponse.json(
        { error: "name, category_id, and price are required." },
        { status: 400 }
      );
    }

    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "price must be a valid non-negative number." },
        { status: 400 }
      );
    }

    const rawCompare =
      body.compare_at_price !== undefined
        ? body.compare_at_price
        : body.compare_price;

    const input: CreateProductInput = {
      category_id: String(body.category_id),
      name: String(body.name).trim(),
      name_bn: String(body.name_bn || body.name).trim(),
      slug: body.slug ? String(body.slug) : undefined,
      description: String(body.description || ""),
      description_bn: body.description_bn ?? null,
      price,
      compare_at_price:
        rawCompare !== undefined &&
        rawCompare !== null &&
        rawCompare !== ("" as unknown)
          ? Number(rawCompare)
          : null,
      unit: String(body.unit || "1 kg"),
      stock_quantity: Number.isFinite(Number(body.stock_quantity))
        ? Number(body.stock_quantity)
        : 0,
      image_url:
        body.image_url ||
        (Array.isArray(body.gallery_urls) && body.gallery_urls[0]) ||
        "/images/green-grapes.png",
      gallery_urls: Array.isArray(body.gallery_urls)
        ? body.gallery_urls.filter(Boolean)
        : body.image_url
          ? [body.image_url]
          : ["/images/green-grapes.png"],
      badge: body.badge ?? null,
      care_guide: body.care_guide ?? null,
      origin: body.origin ?? null,
      variety: body.variety ? String(body.variety).trim() : "",
      highlights: sanitizeHighlights(body.highlights),
      specifications: sanitizeSpecifications(body.specifications),
      delivery_info: body.delivery_info
        ? String(body.delivery_info).trim()
        : "",
      guarantee_text: body.guarantee_text
        ? String(body.guarantee_text).trim()
        : "",
      faqs: sanitizeFaqs(body.faqs),
      is_featured: Boolean(body.is_featured),
      is_active: body.is_active !== false,
    };

    const product = await createProduct(input);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to create product.",
      },
      { status: 500 }
    );
  }
}
