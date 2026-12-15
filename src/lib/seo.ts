import type { Product, StoreSettings } from "./types";

const DEFAULT_SITE_URL = "https://angurbari.vercel.app";

/**
 * Resolves the canonical site URL with no trailing slash.
 * Priority: NEXT_PUBLIC_SITE_URL -> VERCEL_PROJECT_PRODUCTION_URL -> default.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    const normalized = /^https?:\/\//i.test(explicit)
      ? explicit
      : `https://${explicit}`;
    return normalized.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    const normalized = /^https?:\/\//i.test(vercelProd)
      ? vercelProd
      : `https://${vercelProd}`;
    return normalized.replace(/\/+$/, "");
  }

  return DEFAULT_SITE_URL;
}

/**
 * Converts a relative path into a full absolute URL using getSiteUrl().
 * Passes through already-absolute http(s) URLs untouched.
 */
export function absoluteUrl(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") {
    return getSiteUrl();
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${getSiteUrl()}${normalizedPath}`;
}

function isHttpUrl(value: string | null | undefined): value is string {
  return Boolean(value && /^https?:\/\//i.test(value.trim()));
}

/**
 * Schema.org Store / LocalBusiness JSON-LD for AngurBari.
 */
export function buildOrganizationJsonLd(
  settings: StoreSettings
): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const sameAs = [
    settings.facebook_url,
    settings.instagram_url,
    settings.youtube_url,
  ]
    .filter(isHttpUrl)
    .map((url) => url.trim());

  const logoUrl = settings.logo_url?.trim()
    ? absoluteUrl(settings.logo_url)
    : absoluteUrl("/opengraph-image");

  const imageUrl = settings.og_image_url?.trim()
    ? absoluteUrl(settings.og_image_url)
    : absoluteUrl("/opengraph-image");

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["Store", "LocalBusiness"],
    "@id": `${siteUrl}/#organization`,
    name: settings.store_name || "AngurBari",
    alternateName: settings.store_name_bn || "আঙ্গুরবাড়ি",
    description:
      settings.seo_description ||
      settings.tagline ||
      "Fresh Bangladeshi Grapes, Grafted Saplings & Rooftop Grow Kits",
    url: siteUrl,
    logo: logoUrl,
    image: imageUrl,
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    priceRange: "৳৳",
    currenciesAccepted: "BDT",
    paymentAccepted: settings.cod_enabled
      ? "Cash, bKash, Nagad"
      : "bKash, Nagad",
    areaServed: {
      "@type": "Country",
      name: "Bangladesh",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address || "Dhanmondi, Dhaka, Bangladesh",
      addressLocality: "Dhaka",
      addressRegion: "Dhaka",
      postalCode: "1205",
      addressCountry: "BD",
    },
  };

  if (isHttpUrl(settings.google_maps_url)) {
    data.hasMap = settings.google_maps_url.trim();
  }

  if (sameAs.length > 0) {
    data.sameAs = sameAs;
  }

  return data;
}

/**
 * Schema.org WebSite JSON-LD with SearchAction targeting /shop?q={search_term_string}.
 */
export function buildWebsiteJsonLd(
  settings: StoreSettings
): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const storeName = settings.store_name || "AngurBari";
  const storeNameBn = settings.store_name_bn || "আঙ্গুরবাড়ি";

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: `${storeName} — ${storeNameBn}`,
    alternateName: [storeName, storeNameBn],
    url: siteUrl,
    inLanguage: ["bn-BD", "en-BD"],
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * Schema.org Product JSON-LD (and FAQPage via @graph when product.faqs is non-empty).
 */
export function buildProductJsonLd(
  product: Product,
  settings: StoreSettings
): Record<string, unknown> {
  const productUrl = absoluteUrl(`/product/${product.slug}`);
  const rawImages = [product.image_url, ...(product.gallery_urls ?? [])].filter(
    (img): img is string => Boolean(img && img.trim())
  );
  const images = Array.from(new Set(rawImages)).map((img) => absoluteUrl(img));

  const combinedDescription = [product.description, product.description_bn]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(" — ");

  const additionalProperty: Array<Record<string, unknown>> = [];
  if (product.variety?.trim()) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Variety",
      value: product.variety.trim(),
    });
  }
  if (product.origin?.trim()) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Origin",
      value: product.origin.trim(),
    });
  }
  if (product.unit?.trim()) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Unit",
      value: product.unit.trim(),
    });
  }
  if (product.specifications && typeof product.specifications === "object") {
    for (const [key, value] of Object.entries(product.specifications)) {
      if (key.trim() && value?.trim()) {
        additionalProperty.push({
          "@type": "PropertyValue",
          name: key.trim(),
          value: value.trim(),
        });
      }
    }
  }

  const productNode: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name_bn
      ? `${product.name} (${product.name_bn})`
      : product.name,
    description: combinedDescription || product.name,
    image: images.length > 0 ? images : [absoluteUrl("/opengraph-image")],
    sku: product.slug,
    brand: {
      "@type": "Brand",
      name: settings.store_name || "AngurBari",
    },
    ...(product.category?.name ? { category: product.category.name } : {}),
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "BDT",
      price: product.price,
      availability:
        product.is_active && product.stock_quantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: settings.store_name || "AngurBari",
        url: getSiteUrl(),
      },
    },
  };

  const validFaqs = (product.faqs ?? []).filter(
    (faq) => faq && faq.q?.trim() && faq.a?.trim()
  );

  if (validFaqs.length > 0) {
    return {
      "@context": "https://schema.org",
      "@graph": [
        productNode,
        {
          "@type": "FAQPage",
          "@id": `${productUrl}#faq`,
          mainEntity: validFaqs.map((faq) => ({
            "@type": "Question",
            name: faq.q.trim(),
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.a.trim(),
            },
          })),
        },
      ],
    };
  }

  return {
    "@context": "https://schema.org",
    ...productNode,
  };
}

/**
 * Schema.org BreadcrumbList JSON-LD.
 */
export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * Schema.org CollectionPage + ItemList JSON-LD for the Shop catalog page.
 */
export function buildShopJsonLd(
  products: Product[],
  settings: StoreSettings
): Record<string, unknown> {
  const shopUrl = absoluteUrl("/shop");
  const storeName = settings.store_name || "AngurBari";
  const storeNameBn = settings.store_name_bn || "আঙ্গুরবাড়ি";

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${shopUrl}#collection`,
    name: `${storeName} Shop — ${storeNameBn}`,
    description:
      settings.seo_description ||
      settings.tagline ||
      "Browse fresh Bangladeshi grapes, grafted grape saplings, and organic rooftop grow kits.",
    url: shopUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/product/${product.slug}`),
        name: product.name_bn
          ? `${product.name} (${product.name_bn})`
          : product.name,
        image: absoluteUrl(product.image_url || "/opengraph-image"),
      })),
    },
  };
}
