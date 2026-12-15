"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatBDT, formatDate } from "@/lib/format";
import type { DashboardStats, Order, OrderStatus, Product } from "@/lib/types";

const STATUS_STYLES: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  packed: {
    label: "Packed",
    className: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  shipped: {
    label: "Shipped",
    className: "bg-purple-100 text-purple-800 border-purple-200",
  },
  delivered: {
    label: "Delivered",
    className: "bg-leaf-soft text-leaf border-leaf/20",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-100 text-red-700 border-red-200",
  },
};

function isSameLocalDay(isoString: string, refDate: Date): boolean {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return false;
  return (
    date.getFullYear() === refDate.getFullYear() &&
    date.getMonth() === refDate.getMonth() &&
    date.getDate() === refDate.getDate()
  );
}

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [lowStockList, setLowStockList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    try {
      const [ordersRes, productsRes] = await Promise.all([
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/products", { cache: "no-store" }),
      ]);

      if (!ordersRes.ok) {
        throw new Error("Failed to load orders data.");
      }

      const ordersData = (await ordersRes.json()) as {
        orders: Order[];
        stats: DashboardStats;
      };
      setOrders(ordersData.orders ?? []);
      setStats(ordersData.stats ?? null);

      if (productsRes.ok) {
        const productsData = (await productsRes.json()) as {
          products: Product[];
        };
        const low = (productsData.products ?? []).filter(
          (p) => p.is_active && p.stock_quantity <= 5
        );
        setLowStockList(low);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load dashboard metrics."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const today = new Date();
  const todaysOrdersCount = orders.filter((o) =>
    isSameLocalDay(o.created_at, today)
  ).length;
  const recentOrders = stats?.recentOrders?.length
    ? stats.recentOrders
    : orders.slice(0, 6);

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Overview of AngurBari orders, revenue, and stock health"
      actions={
        <>
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-surface hover:bg-cream px-3 py-2 text-xs sm:text-sm font-medium text-ink transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <Link
            href="/admin/products?new=1"
            className="inline-flex items-center gap-1.5 rounded-xl bg-grape hover:bg-grape-dark text-white px-3.5 py-2 text-xs sm:text-sm font-medium shadow-xs transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add New Product
          </Link>
        </>
      }
    >
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && !stats ? (
        <div className="flex items-center justify-center py-20 text-ink-muted gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-grape" />
          <span className="text-sm">Loading dashboard…</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4 KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-surface border border-border-warm rounded-2xl p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Today&apos;s Orders
                </span>
                <div className="h-9 w-9 rounded-xl bg-grape-soft text-grape flex items-center justify-center">
                  <ShoppingBag className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-ink">
                {todaysOrdersCount}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {stats?.totalOrders ?? orders.length} total orders all-time
              </p>
            </div>

            <Link
              href="/admin/orders?status=pending"
              className="group bg-surface border border-border-warm hover:border-amber-300 rounded-2xl p-5 shadow-2xs transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Pending Orders
                </span>
                <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Clock className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-ink">
                {stats?.pendingOrders ?? 0}
              </p>
              <p className="mt-1 text-xs text-amber-700 font-medium inline-flex items-center gap-1">
                Needs confirmation
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>

            <div className="bg-surface border border-border-warm rounded-2xl p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Total Revenue
                </span>
                <div className="h-9 w-9 rounded-xl bg-leaf-soft text-leaf flex items-center justify-center">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-ink">
                {formatBDT(stats?.totalRevenue ?? 0)}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Excludes cancelled orders
              </p>
            </div>

            <Link
              href="/admin/products"
              className="group bg-surface border border-border-warm hover:border-grape/40 rounded-2xl p-5 shadow-2xs transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  Low Stock Products
                </span>
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                    (stats?.lowStockProducts ?? 0) > 0
                      ? "bg-red-100 text-red-700"
                      : "bg-cream-dark text-ink-muted"
                  }`}
                >
                  <AlertTriangle className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-ink">
                {stats?.lowStockProducts ?? 0}
              </p>
              <p className="mt-1 text-xs text-ink-muted inline-flex items-center gap-1">
                Out of {stats?.totalProducts ?? 0} catalog products
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Recent Orders Table */}
            <section className="xl:col-span-2 bg-surface border border-border-warm rounded-2xl shadow-2xs overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border-warm">
                <div>
                  <h2 className="text-base font-semibold text-ink">
                    Recent Orders
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Latest customer orders from the storefront
                  </p>
                </div>
                <Link
                  href="/admin/orders"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-grape hover:text-grape-dark"
                >
                  View all orders
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <div className="p-10 text-center text-sm text-ink-muted">
                  No orders yet. Once customers place orders, they will appear
                  here.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border-warm bg-cream/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                        <th className="px-5 py-3">Order</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-warm text-sm">
                      {recentOrders.map((order) => {
                        const badge =
                          STATUS_STYLES[order.status] ?? STATUS_STYLES.pending;
                        return (
                          <tr
                            key={order.id}
                            className="hover:bg-cream/40 transition-colors"
                          >
                            <td className="px-5 py-3.5 font-semibold text-grape whitespace-nowrap">
                              <Link
                                href={`/admin/orders?search=${encodeURIComponent(
                                  order.order_number
                                )}`}
                                className="hover:underline"
                              >
                                #{order.order_number}
                              </Link>
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-medium text-ink">
                                {order.customer_name}
                              </p>
                              <p className="text-xs text-ink-muted">
                                {order.customer_phone}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-ink whitespace-nowrap">
                              {formatBDT(order.total)}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right text-xs text-ink-muted whitespace-nowrap">
                              {formatDate(order.created_at)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Low Stock & Quick Actions */}
            <section className="bg-surface border border-border-warm rounded-2xl shadow-2xs overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border-warm">
                <div>
                  <h2 className="text-base font-semibold text-ink">
                    Low Stock Alerts
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Active products with 5 or fewer units
                  </p>
                </div>
                <Package className="h-4 w-4 text-ink-muted" />
              </div>

              <div className="flex-1 divide-y divide-border-warm">
                {lowStockList.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm font-medium text-leaf">
                      All active products are well stocked
                    </p>
                    <p className="text-xs text-ink-muted mt-1">
                      Products with ≤ 5 items remaining will show here.
                    </p>
                  </div>
                ) : (
                  lowStockList.slice(0, 6).map((product) => (
                    <div
                      key={product.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-ink-muted font-bangla truncate">
                          {product.name_bn} · {product.unit}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.stock_quantity === 0
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {product.stock_quantity === 0
                          ? "Out of stock"
                          : `${product.stock_quantity} left`}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 border-t border-border-warm bg-cream/40 flex items-center justify-between gap-2">
                <Link
                  href="/admin/products"
                  className="text-xs font-medium text-grape hover:text-grape-dark inline-flex items-center gap-1"
                >
                  Manage inventory
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/admin/settings"
                  className="text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Store Settings
                </Link>
              </div>
            </section>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
