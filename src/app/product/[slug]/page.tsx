import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StorefrontShell from "@/components/StorefrontShell";
import ProductDetailClient from "@/components/ProductDetailClient";
import { JsonLd } from "@/components/JsonLd";
import {
  getProductBySlug,
  getProducts,
  getStoreSettings,
} from "@/lib/data";
import { formatBDT } from "@/lib/format";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "পণ্য পাওয়া যায়নি",
    };
  }

  const title = `${product.name_bn || product.name} — ${formatBDT(product.price)}`;
  const description =
    product.description_bn ||
    product.description ||
    `${product.name} (${product.unit}) — Order fresh from AngurBari with Cash on Delivery across Bangladesh.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    openGraph: {
      title: `${title} | AngurBari (আঙ্গুরবাড়ি)`,
      description,
      type: "website",
      images: [
        {
          url: product.image_url,
          width: 1200,
          height: 630,
          alt: product.name_bn || product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | AngurBari`,
      description,
      images: [product.image_url],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getStoreSettings(),
  ]);

  if (!product || !product.is_active) {
    notFound();
  }

  const sameCategoryProducts = await getProducts({
    categoryId: product.category_id,
    sort: "featured",
  });

  let relatedProducts = sameCategoryProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  if (relatedProducts.length < 4) {
    const fallback = await getProducts({ sort: "featured" });
    const existingIds = new Set([
      product.id,
      ...relatedProducts.map((p) => p.id),
    ]);
    for (const p of fallback) {
      if (!existingIds.has(p.id)) {
        relatedProducts.push(p);
        existingIds.add(p.id);
      }
      if (relatedProducts.length >= 4) break;
    }
  }

  const breadcrumbItems = [
    { name: "হোম", path: "/" },
    { name: "শপ", path: "/shop" },
    ...(product.category
      ? [
          {
            name: product.category.name_bn || product.category.name,
            path: `/shop?category=${product.category.slug}`,
          },
        ]
      : []),
    {
      name: product.name_bn || product.name,
      path: `/product/${product.slug}`,
    },
  ];

  return (
    <StorefrontShell settings={settings}>
      <JsonLd data={buildProductJsonLd(product, settings)} />
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbItems)} />
      <ProductDetailClient
        product={product}
        relatedProducts={relatedProducts}
        settings={settings}
      />
    </StorefrontShell>
  );
}
