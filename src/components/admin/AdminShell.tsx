"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ExternalLink,
  Grape,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  X,
} from "lucide-react";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import type { StoreSettings } from "@/lib/types";

interface AdminAuthState {
  authenticated: boolean;
  email?: string;
  authProvider?: string;
}

interface AdminShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/settings", label: "Store Settings", icon: Settings },
];

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReduced = useReducedMotion();

  const [auth, setAuth] = useState<AdminAuthState | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [storeName, setStoreName] = useState("AngurBari");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        if (!res.ok) {
          if (active) router.replace("/admin/login");
          return;
        }
        const data = (await res.json()) as AdminAuthState;
        if (!active) return;

        if (!data.authenticated) {
          router.replace("/admin/login");
          return;
        }
        setAuth(data);
      } catch {
        if (active) router.replace("/admin/login");
        return;
      }

      // Fetch store branding (custom logo & name) in the background
      try {
        const settingsRes = await fetch("/api/settings", { cache: "no-store" });
        if (!settingsRes.ok || !active) return;
        const data = (await settingsRes.json()) as { settings?: StoreSettings };
        if (active && data.settings) {
          setLogoUrl(data.settings.logo_url || null);
          setLogoError(false);
          if (data.settings.store_name) {
            setStoreName(data.settings.store_name);
          }
        }
      } catch {
        // Fallback to default SVG emblem
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [router]);

  // Close mobile sidebar on Escape key
  useEffect(() => {
    if (!sidebarOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSidebarOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } finally {
      router.replace("/admin/login");
    }
  }

  if (!auth) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-ink-muted">
          <Loader2 className="h-6 w-6 animate-spin text-grape" />
          <p className="text-sm font-medium">Loading Admin Portal…</p>
        </div>
      </div>
    );
  }

  const isNavActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface border-r border-border-warm">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-border-warm">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 min-w-0"
          onClick={() => setSidebarOpen(false)}
        >
          {logoUrl && !logoError ? (
            <div className="h-9 w-9 rounded-xl bg-cream border border-border-warm flex items-center justify-center p-1 overflow-hidden shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoUrl}
                alt={storeName}
                onError={() => setLogoError(true)}
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="h-9 w-9 rounded-xl bg-grape text-white flex items-center justify-center shadow-xs shrink-0">
              <Grape className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink leading-tight truncate">
              {storeName}
            </p>
            <p className="text-[11px] text-ink-muted leading-tight">
              Admin Portal
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-cream transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin navigation"
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "bg-grape text-white shadow-[0_6px_14px_-6px_rgba(74,29,106,0.45)]"
                  : "text-ink-muted hover:text-ink hover:bg-cream"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition-colors ${
                  active ? "text-white" : "text-ink-muted group-hover:text-grape"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-border-warm">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-leaf hover:bg-leaf-soft/80 transition-colors"
          >
            <span className="flex items-center gap-3">
              <ExternalLink className="h-4 w-4 shrink-0" />
              View Live Store
            </span>
          </Link>
        </div>
      </nav>

      {/* Account Footer */}
      <div className="p-4 border-t border-border-warm space-y-3 bg-cream/40">
        <div className="min-w-0">
          <p className="text-[11px] text-ink-muted">Signed in as</p>
          <p className="text-xs font-semibold text-ink truncate mt-0.5">
            {auth.email || "Administrator"}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-border-warm bg-surface hover:bg-red-50 hover:text-red-700 hover:border-red-200 px-3 py-2 text-xs font-medium text-ink-muted transition-colors cursor-pointer disabled:opacity-60"
        >
          {loggingOut ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LogOut className="h-3.5 w-3.5" />
          )}
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream flex selection:bg-grape-soft selection:text-grape">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.2 }}
              className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={prefersReduced ? { opacity: 0 } : { x: "-100%" }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: "-100%" }}
              transition={{
                duration: prefersReduced ? 0 : 0.28,
                ease: EDITORIAL_EASE,
              }}
              className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-border-warm px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 -ml-1 rounded-xl border border-border-warm bg-cream/60 text-ink hover:bg-cream transition-colors cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-ink truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-ink-muted truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
