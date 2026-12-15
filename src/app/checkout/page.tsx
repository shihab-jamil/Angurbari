import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/data";
import CheckoutClient from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "চেকআউট (Checkout)",
  description:
    "AngurBari — ক্যাশ অন ডেলিভারিতে সহজ অর্ডার। ঢাকার ভেতরে ২৪ ঘণ্টায় ও সারাদেশে হোম ডেলিভারি।",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const settings = await getStoreSettings();
  return <CheckoutClient settings={settings} />;
}
