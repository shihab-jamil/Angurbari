import type { Metadata } from "next";
import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import { JsonLd } from "@/components/JsonLd";
import { getStoreSettings } from "@/lib/data";
import {
  absoluteUrl,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
  getSiteUrl,
} from "@/lib/seo";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

const DEFAULT_SEO_TITLE =
  "AngurBari (আঙ্গুরবাড়ি) — Fresh Grapes, Saplings & Grow Kits in Bangladesh";
const DEFAULT_SEO_DESCRIPTION =
  "Order fresh chemical-free Bangladeshi grapes (আঙ্গুর), grafted grape saplings (আঙ্গুরগাছের চারা), and rooftop vineyard grow kits delivered across Bangladesh.";
const DEFAULT_KEYWORDS = [
  "AngurBari",
  "আঙ্গুরবাড়ি",
  "আঙ্গুরগাছের চারা",
  "তাজা আঙ্গুর ঢাকা",
  "fresh grapes Bangladesh",
  "grape sapling",
  "rooftop grape grow kit",
];

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  const siteUrl = getSiteUrl();

  const title = settings.seo_title?.trim() || DEFAULT_SEO_TITLE;
  const description =
    settings.seo_description?.trim() ||
    settings.tagline?.trim() ||
    DEFAULT_SEO_DESCRIPTION;

  const parsedKeywords = (settings.seo_keywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  const keywords =
    parsedKeywords.length > 0 ? parsedKeywords : DEFAULT_KEYWORDS;

  const siteName = `${settings.store_name || "AngurBari"} — ${settings.store_name_bn || "আঙ্গুরবাড়ি"}`;

  const ogImages: Array<{
    url: string;
    width?: number;
    height?: number;
    alt?: string;
  }> = [
    {
      url: absoluteUrl("/opengraph-image"),
      width: 1200,
      height: 630,
      alt: title,
    },
  ];

  if (settings.og_image_url?.trim()) {
    const customOgUrl = absoluteUrl(settings.og_image_url);
    if (customOgUrl !== absoluteUrl("/opengraph-image")) {
      ogImages.unshift({
        url: customOgUrl,
        alt: title,
      });
    }
  }

  const googleVerification =
    settings.google_site_verification?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
    undefined;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: "%s | AngurBari — আঙ্গুরবাড়ি",
    },
    description,
    keywords,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "bn_BD",
      alternateLocale: ["en_US"],
      url: "/",
      siteName,
      title,
      description,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImages.map((img) => img.url),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google: googleVerification,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getStoreSettings();

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${hindSiliguri.variable}`}
    >
      <body className="min-h-screen bg-cream text-ink antialiased">
        <JsonLd data={buildOrganizationJsonLd(settings)} />
        <JsonLd data={buildWebsiteJsonLd(settings)} />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
