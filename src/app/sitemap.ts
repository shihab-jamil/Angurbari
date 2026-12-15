import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    getCategories(false),
    getProducts({ includeInactive: false }),
  ]);

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: absoluteUrl("/shop"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories
    .filter((cat) => cat.is_active && cat.slug)
    .map((cat) => ({
      url: absoluteUrl(`/shop?category=${encodeURIComponent(cat.slug)}`),
      lastModified: cat.created_at ? new Date(cat.created_at) : now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  const productRoutes: MetadataRoute.Sitemap = products
    .filter((product) => product.is_active && product.slug)
    .map((product) => ({
      url: absoluteUrl(`/product/${encodeURIComponent(product.slug)}`),
      lastModified: product.updated_at
        ? new Date(product.updated_at)
        : product.created_at
          ? new Date(product.created_at)
          : now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
