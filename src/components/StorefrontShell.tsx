import React from "react";
import { getStoreSettings } from "@/lib/data";
import type { StoreSettings } from "@/lib/types";
import Navbar from "./Navbar";
import CartDrawer from "./CartDrawer";
import Footer from "./Footer";
import WhatsAppFloat from "./WhatsAppFloat";
import MobileBottomNav from "./MobileBottomNav";

interface StorefrontShellProps {
  children: React.ReactNode;
  settings?: StoreSettings;
}

export default async function StorefrontShell({
  children,
  settings,
}: StorefrontShellProps) {
  const storeSettings = settings ?? (await getStoreSettings());

  return (
    <div className="min-h-dvh flex flex-col bg-cream text-ink pb-20 md:pb-0">
      <Navbar settings={storeSettings} />
      <CartDrawer settings={storeSettings} />
      <main className="flex-1">{children}</main>
      <Footer settings={storeSettings} />
      <WhatsAppFloat
        whatsapp={storeSettings.whatsapp}
        storeName={storeSettings.store_name_bn || storeSettings.store_name}
      />
      <MobileBottomNav settings={storeSettings} />
    </div>
  );
}
