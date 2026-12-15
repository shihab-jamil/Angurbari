import React, { Suspense } from "react";
import type { Metadata } from "next";
import StorefrontShell from "@/components/StorefrontShell";
import ShopClient from "@/components/ShopClient";
import { JsonLd } from "@/components/JsonLd";
import { getCategories, getProducts, getStoreSettings } from "@/lib/data";
import { buildShopJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "শপ — তাজা আঙ্গুর, চারা ও গ্রো কিট",
  description:
    "আঙ্গুরবাড়ির সকল তাজা আঙ্গুর, কলমের আঙ্গুরগাছের চারা এবং ছাদবাগানের গ্রো কিট ও জৈব সার একসাথে দেখুন এবং অর্ডার করুন।",
  alternates: {
    canonical: "/shop",
  },
};

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    q?: string;
    sort?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const [categories, products, settings] = await Promise.all([
    getCategories(),
    getProducts({ sort: "featured" }),
    getStoreSettings(),
  ]);

  return (
    <StorefrontShell settings={settings}>
      <JsonLd data={buildShopJsonLd(products, settings)} />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-ink-muted font-bangla">
            পণ্য লোড হচ্ছে...
          </div>
        }
      >
        <ShopClient
          categories={categories}
          products={products}
          settings={settings}
          initialCategory={params.category ?? ""}
          initialQuery={params.q ?? ""}
          initialSort={params.sort ?? "featured"}
        />
      </Suspense>
    </StorefrontShell>
  );
}
