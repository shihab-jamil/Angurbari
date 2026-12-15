"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { formatBDT, formatDate } from "@/lib/format";
import type {
  Order,
  OrderStatus,
  PaymentStatus,
  UpdateOrderInput,
} from "@/lib/types";

type StatusFilterTab = "all" | OrderStatus;

const STATUS_TABS: { value: StatusFilterTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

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

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  pending_verification: "Pending Verification",
  paid: "Paid",
};

function formatPhoneForTel(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

function formatWhatsAppUrl(phone: string, orderNumber: string): string {
  const digits = phone.replace(/\D/g, "");
  let normalized = digits;
  if (digits.startsWith("880")) {
    normalized = digits;
  } else if (digits.startsWith("0")) {
    normalized = `88${digits}`;
  } else if (digits.length === 10) {
    normalized = `880${digits}`;
  }
  const message = encodeURIComponent(
    `Assalamu Alaikum! This is AngurBari regarding your order #${orderNumber}.`
  );
  return `https://wa.me/${normalized}?text=${message}`;
}

export function OrdersManager() {
  const searchParams = useSearchParams();

  const initialStatus = (searchParams.get("status") as StatusFilterTab) || "all";
  const initialSearch = searchParams.get("search") || "";

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<StatusFilterTab>(
    STATUS_TABS.some((t) => t.value === initialStatus) ? initialStatus : "all"
  );
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  // Order Detail Drawer
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>("pending");
  const [editPaymentStatus, setEditPaymentStatus] =
    useState<PaymentStatus>("unpaid");
  const [editAdminNotes, setEditAdminNotes] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load orders.");
      const data = (await res.json()) as { orders: Order[] };
      setOrders(data.orders ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  function openOrderDrawer(order: Order) {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditPaymentStatus(order.payment_status);
    setEditAdminNotes(order.admin_notes ?? "");
    setUpdateError(null);
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3500);
  }

  async function handleUpdateOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedOrder) return;

    setUpdating(true);
    setUpdateError(null);
    try {
      const payload: UpdateOrderInput = {
        status: editStatus,
        payment_status: editPaymentStatus,
        admin_notes: editAdminNotes.trim() || null,
      };

      const res = await fetch(`/api/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to update order.");
      }

      const updated = data.order as Order;
      setOrders((prev) =>
        prev.map((o) =>
          o.id === updated.id ? { ...o, ...updated, items: updated.items ?? o.items } : o
        )
      );
      setSelectedOrder((prev) =>
        prev ? { ...prev, ...updated, items: updated.items ?? prev.items } : null
      );
      showToast(`Order #${updated.order_number} updated to ${updated.status}.`);
    } catch (err) {
      setUpdateError(
        err instanceof Error ? err.message : "Could not update order."
      );
    } finally {
      setUpdating(false);
    }
  }

  const countsByStatus = useMemo(() => {
    const counts: Record<StatusFilterTab, number> = {
      all: orders.length,
      pending: 0,
      confirmed: 0,
      packed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const o of orders) {
      if (o.status in counts) counts[o.status] += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (activeTab !== "all" && order.status !== activeTab) return false;
      if (!q) return true;
      return (
        order.order_number.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_phone.toLowerCase().includes(q) ||
        order.district.toLowerCase().includes(q)
      );
    });
  }, [orders, activeTab, searchQuery]);

  return (
    <div className="space-y-5">
      {toast && (
        <div className="rounded-xl border border-leaf/25 bg-leaf-soft px-4 py-3 text-sm text-leaf flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => {
          const isActive = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                isActive
                  ? "bg-grape text-white border-grape shadow-xs"
                  : "bg-surface text-ink-muted border-border-warm hover:text-ink hover:bg-cream"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[11px] font-semibold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-cream-dark text-ink-muted"
                }`}
              >
                {countsByStatus[tab.value]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Refresh Toolbar */}
      <div className="bg-surface border border-border-warm rounded-2xl p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order # (AB-1001), customer name, or phone…"
            className="w-full rounded-xl border border-border-warm bg-cream/40 pl-10 pr-4 py-2 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-grape/25 focus:border-grape"
          />
        </div>
        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-warm bg-surface hover:bg-cream px-3.5 py-2 text-sm font-medium text-ink transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-ink-muted gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-grape" />
          <span className="text-sm">Loading orders…</span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-surface border border-border-warm rounded-2xl p-12 text-center">
          <ShoppingBag className="h-10 w-10 text-ink-muted/40 mx-auto mb-3" />
          <p className="text-base font-semibold text-ink">No orders found</p>
          <p className="text-sm text-ink-muted mt-1">
            Try switching the status tab or clearing your search query.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-surface border border-border-warm rounded-2xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-warm bg-cream/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3.5">Order</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5">Total</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm text-sm">
                  {filteredOrders.map((order) => {
                    const badge =
                      STATUS_STYLES[order.status] ?? STATUS_STYLES.pending;
                    const itemCount =
                      order.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-cream/35 transition-colors"
                      >
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openOrderDrawer(order)}
                            className="font-semibold text-grape hover:underline cursor-pointer"
                          >
                            #{order.order_number}
                          </button>
                          <p className="text-xs text-ink-muted">
                            {formatDate(order.created_at)}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-ink">
                            {order.customer_name}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {order.customer_phone}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-ink">{order.district}</p>
                          <p className="text-xs text-ink-muted">
                            {order.delivery_zone === "dhaka"
                              ? "Inside Dhaka"
                              : "Outside Dhaka"}
                            {itemCount > 0 ? ` · ${itemCount} item(s)` : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="uppercase text-xs font-semibold text-ink">
                            {order.payment_method}
                          </span>
                          <p className="text-xs text-ink-muted">
                            {PAYMENT_STATUS_LABELS[order.payment_status]}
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
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={`tel:${formatPhoneForTel(
                                order.customer_phone
                              )}`}
                              title="Call customer"
                              className="inline-flex items-center justify-center rounded-lg border border-border-warm bg-surface hover:bg-grape-soft hover:text-grape p-1.5 text-ink-muted transition-colors"
                            >
                              <Phone className="h-3.5 w-3.5" />
                            </a>
                            <a
                              href={formatWhatsAppUrl(
                                order.customer_phone,
                                order.order_number
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="WhatsApp customer"
                              className="inline-flex items-center justify-center rounded-lg border border-border-warm bg-surface hover:bg-leaf-soft hover:text-leaf p-1.5 text-ink-muted transition-colors"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => openOrderDrawer(order)}
                              className="inline-flex items-center gap-1 rounded-lg border border-border-warm bg-surface hover:bg-grape hover:text-white hover:border-grape px-2.5 py-1.5 text-xs font-medium text-ink transition-colors cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:hidden">
            {filteredOrders.map((order) => {
              const badge =
                STATUS_STYLES[order.status] ?? STATUS_STYLES.pending;
              return (
                <div
                  key={order.id}
                  className="bg-surface border border-border-warm rounded-2xl p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => openOrderDrawer(order)}
                        className="font-bold text-grape hover:underline cursor-pointer"
                      >
                        #{order.order_number}
                      </button>
                      <p className="text-xs text-ink-muted">
                        {formatDate(order.created_at)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="text-sm">
                    <p className="font-medium text-ink">{order.customer_name}</p>
                    <p className="text-xs text-ink-muted">
                      {order.customer_phone} · {order.district}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-border-warm">
                    <div>
                      <p className="font-bold text-ink">
                        {formatBDT(order.total)}
                      </p>
                      <p className="text-[11px] uppercase text-ink-muted">
                        {order.payment_method} ·{" "}
                        {PAYMENT_STATUS_LABELS[order.payment_status]}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${formatPhoneForTel(order.customer_phone)}`}
                        aria-label="Call customer"
                        className="rounded-lg border border-border-warm p-2 text-ink-muted hover:text-grape hover:bg-grape-soft"
                      >
                        <Phone className="h-4 w-4" />
                      </a>
                      <a
                        href={formatWhatsAppUrl(
                          order.customer_phone,
                          order.order_number
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="WhatsApp customer"
                        className="rounded-lg border border-border-warm p-2 text-ink-muted hover:text-leaf hover:bg-leaf-soft"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => openOrderDrawer(order)}
                        className="rounded-lg bg-grape text-white px-3 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
            onClick={() => !updating && setSelectedOrder(null)}
          />
          <div className="relative z-10 w-full max-w-xl bg-surface h-full shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-warm">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold text-ink">
                    Order #{selectedOrder.order_number}
                  </h2>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      (
                        STATUS_STYLES[selectedOrder.status] ??
                        STATUS_STYLES.pending
                      ).className
                    }`}
                  >
                    {
                      (
                        STATUS_STYLES[selectedOrder.status] ??
                        STATUS_STYLES.pending
                      ).label
                    }
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-0.5">
                  Placed on {formatDate(selectedOrder.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !updating && setSelectedOrder(null)}
                aria-label="Close drawer"
                className="p-2 rounded-xl text-ink-muted hover:text-ink hover:bg-cream cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Customer & 1-Click Contact */}
              <div className="rounded-2xl border border-border-warm bg-cream/40 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Customer
                    </p>
                    <p className="text-base font-bold text-ink mt-0.5">
                      {selectedOrder.customer_name}
                    </p>
                    <p className="text-sm text-ink-muted">
                      {selectedOrder.customer_phone}
                    </p>
                    {selectedOrder.customer_email && (
                      <p className="text-xs text-ink-muted">
                        {selectedOrder.customer_email}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${formatPhoneForTel(
                        selectedOrder.customer_phone
                      )}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-grape hover:bg-grape-dark text-white text-xs font-semibold px-3 py-2 transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                    <a
                      href={formatWhatsAppUrl(
                        selectedOrder.customer_phone,
                        selectedOrder.order_number
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-leaf hover:bg-leaf-dark text-white text-xs font-semibold px-3 py-2 transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                <div className="pt-3 border-t border-border-warm flex items-start gap-2 text-sm text-ink">
                  <MapPin className="h-4 w-4 text-grape shrink-0 mt-0.5" />
                  <div>
                    <p>{selectedOrder.shipping_address}</p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      District: {selectedOrder.district} ·{" "}
                      {selectedOrder.delivery_zone === "dhaka"
                        ? "Inside Dhaka"
                        : "Outside Dhaka"}
                    </p>
                  </div>
                </div>

                {selectedOrder.notes && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    <span className="font-semibold">Customer Note: </span>
                    {selectedOrder.notes}
                  </div>
                )}
              </div>

              {/* Order Items */}
              <div className="rounded-2xl border border-border-warm overflow-hidden">
                <div className="px-4 py-3 bg-cream/60 border-b border-border-warm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Ordered Items ({selectedOrder.items?.length ?? 0})
                  </p>
                </div>
                <div className="divide-y divide-border-warm">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.product_image && (
                            <div className="h-11 w-11 rounded-lg border border-border-warm bg-cream overflow-hidden shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.product_image}
                                alt={item.product_name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink truncate">
                              {item.product_name}
                            </p>
                            <p className="text-xs text-ink-muted font-bangla">
                              {item.quantity} × {formatBDT(item.unit_price)}
                              {item.unit ? ` (${item.unit})` : ""}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm font-semibold text-ink whitespace-nowrap">
                          {formatBDT(item.line_total)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="px-4 py-4 text-xs text-ink-muted">
                      No line items recorded for this order.
                    </p>
                  )}
                </div>

                {/* Totals Summary */}
                <div className="px-4 py-3.5 bg-cream/40 border-t border-border-warm space-y-1.5 text-sm">
                  <div className="flex justify-between text-ink-muted">
                    <span>Subtotal</span>
                    <span>{formatBDT(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span>Delivery Charge</span>
                    <span>{formatBDT(selectedOrder.delivery_charge)}</span>
                  </div>
                  {selectedOrder.discount_amount > 0 && (
                    <div className="flex justify-between text-leaf">
                      <span>Discount</span>
                      <span>-{formatBDT(selectedOrder.discount_amount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-base text-ink pt-1.5 border-t border-border-warm">
                    <span>Grand Total</span>
                    <span>{formatBDT(selectedOrder.total)}</span>
                  </div>
                  <div className="pt-1 text-xs text-ink-muted flex flex-wrap items-center justify-between gap-1">
                    <span>
                      Payment:{" "}
                      <strong className="uppercase text-ink">
                        {selectedOrder.payment_method}
                      </strong>
                    </span>
                    {selectedOrder.payment_trx_id && (
                      <span>
                        TrxID:{" "}
                        <code className="font-mono text-ink bg-surface px-1.5 py-0.5 rounded border border-border-warm">
                          {selectedOrder.payment_trx_id}
                        </code>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Status Updater */}
              <form
                onSubmit={handleUpdateOrder}
                className="rounded-2xl border border-border-warm bg-surface p-4 space-y-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Update Order Status
                </p>

                {updateError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {updateError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-ink mb-1.5">
                      Fulfillment Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) =>
                        setEditStatus(e.target.value as OrderStatus)
                      }
                      className="w-full rounded-xl border border-border-warm bg-cream/40 px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-grape/25 focus:border-grape"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="packed">Packed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink mb-1.5">
                      Payment Status
                    </label>
                    <select
                      value={editPaymentStatus}
                      onChange={(e) =>
                        setEditPaymentStatus(e.target.value as PaymentStatus)
                      }
                      className="w-full rounded-xl border border-border-warm bg-cream/40 px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-grape/25 focus:border-grape"
                    >
                      <option value="unpaid">Unpaid</option>
                      <option value="pending_verification">
                        Pending Verification
                      </option>
                      <option value="paid">Paid</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1.5">
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={2}
                    value={editAdminNotes}
                    onChange={(e) => setEditAdminNotes(e.target.value)}
                    placeholder="Courier tracking ID, delivery rider phone, call summary…"
                    className="w-full rounded-xl border border-border-warm bg-cream/40 px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-grape/25 focus:border-grape"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={updating}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-grape hover:bg-grape-dark disabled:opacity-60 text-white text-sm font-medium px-4 py-2 shadow-xs transition-colors cursor-pointer"
                  >
                    {updating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Updating…
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Order Update
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
