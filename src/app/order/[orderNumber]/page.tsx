import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Grape,
  Home,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { getOrderByNumber, getStoreSettings } from "@/lib/data";
import { formatBDT, formatDate } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `অর্ডার ${orderNumber.toUpperCase()}`,
    description: `AngurBari Order Confirmation & Tracking for ${orderNumber.toUpperCase()}`,
  };
}

const STATUS_META: Record<
  OrderStatus,
  { labelBn: string; labelEn: string; pillClass: string }
> = {
  pending: {
    labelBn: "অপেক্ষমাণ",
    labelEn: "Pending",
    pillClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  confirmed: {
    labelBn: "কনফার্মড",
    labelEn: "Confirmed",
    pillClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  packed: {
    labelBn: "প্যাকিং সম্পন্ন",
    labelEn: "Packed",
    pillClass: "bg-purple-100 text-purple-800 border-purple-200",
  },
  shipped: {
    labelBn: "ডেলিভারির পথে",
    labelEn: "Shipped",
    pillClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  delivered: {
    labelBn: "ডেলিভারি সম্পন্ন",
    labelEn: "Delivered",
    pillClass: "bg-leaf-soft text-leaf border-leaf/30",
  },
  cancelled: {
    labelBn: "বাতিল",
    labelEn: "Cancelled",
    pillClass: "bg-red-100 text-red-700 border-red-200",
  },
};

const STEPS: Array<{ key: OrderStatus; labelBn: string }> = [
  { key: "pending", labelBn: "অর্ডার গৃহীত" },
  { key: "confirmed", labelBn: "কনফার্মড" },
  { key: "packed", labelBn: "প্যাকিং" },
  { key: "shipped", labelBn: "পথে আছে" },
  { key: "delivered", labelBn: "ডেলিভার্ড" },
];

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const [order, settings] = await Promise.all([
    getOrderByNumber(decodeURIComponent(orderNumber)),
    getStoreSettings(),
  ]);

  if (!order) {
    notFound();
  }

  const statusMeta = STATUS_META[order.status] ?? STATUS_META.pending;
  const activeStepIndex = STEPS.findIndex((s) => s.key === order.status);
  const cleanWhatsapp = settings.whatsapp.replace(/[^\d]/g, "");
  const whatsappMessage = encodeURIComponent(
    `আসসালামু আলাইকুম AngurBari! আমি আমার অর্ডারটি কনফার্ম করতে চাই।\nঅর্ডার নম্বর: ${order.order_number}\nনাম: ${order.customer_name}\nফোন: ${order.customer_phone}\nমোট: ${formatBDT(order.total)}`
  );
  const whatsappHref = `https://wa.me/${cleanWhatsapp}?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Header */}
      <header className="border-b border-border-warm bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-grape hover:opacity-90"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-grape text-white shadow-sm">
              <Grape className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight">
                {settings.store_name}
              </span>
              <span className="block font-bangla text-xs font-medium text-leaf">
                {settings.store_name_bn}
              </span>
            </div>
          </Link>

          <Link
            href="/shop"
            className="font-bangla inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:border-grape/40 hover:text-grape sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            আরও শপিং করুন
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
        {/* Hero Status Card */}
        <div className="rounded-2xl border border-border-warm bg-surface p-6 text-center shadow-sm sm:p-8">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
              order.status === "cancelled"
                ? "bg-red-100 text-red-600"
                : "bg-leaf-soft text-leaf"
            }`}
          >
            {order.status === "cancelled" ? (
              <XCircle className="h-9 w-9" />
            ) : (
              <CheckCircle2 className="h-9 w-9" />
            )}
          </div>

          <h1 className="font-bangla mt-4 text-2xl font-extrabold text-ink sm:text-3xl">
            {order.status === "cancelled"
              ? "অর্ডারটি বাতিল করা হয়েছে"
              : "ধন্যবাদ! আপনার অর্ডারটি সফলভাবে গৃহীত হয়েছে"}
          </h1>
          <p className="font-bangla mt-2 text-sm text-ink-muted">
            আমাদের প্রতিনিধি শীঘ্রই আপনার মোবাইল নম্বরে কল করে অর্ডারটি কনফার্ম করবেন।
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-grape-soft px-4 py-1.5 text-sm font-extrabold text-grape">
              <Package className="h-4 w-4" />
              অর্ডার নম্বর: {order.order_number}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold ${statusMeta.pillClass}`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span className="font-bangla">{statusMeta.labelBn}</span> (
              {statusMeta.labelEn})
            </span>
          </div>

          <p className="mt-3 text-xs text-ink-muted">
            অর্ডারের সময়: {formatDate(order.created_at)}
          </p>

          {/* Progress Stepper */}
          {order.status !== "cancelled" && (
            <div className="mt-8 grid grid-cols-5 gap-2 border-t border-border-warm pt-6">
              {STEPS.map((step, idx) => {
                const completed = idx <= activeStepIndex;
                return (
                  <div key={step.key} className="flex flex-col items-center">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        completed
                          ? "bg-leaf text-white"
                          : "bg-cream-dark text-ink-muted"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`font-bangla mt-1.5 text-[11px] font-semibold sm:text-xs ${
                        completed ? "text-leaf" : "text-ink-muted"
                      }`}
                    >
                      {step.labelBn}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bangla inline-flex w-full items-center justify-center gap-2 rounded-xl bg-leaf px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-leaf-dark transition-colors sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp-এ অর্ডার কনফার্ম করুন
            </a>
            <Link
              href="/"
              className="font-bangla inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border-warm bg-cream px-6 py-3 text-sm font-bold text-ink hover:border-grape/40 hover:text-grape transition-colors sm:w-auto"
            >
              <Home className="h-4 w-4" />
              হোম পেজে ফিরে যান
            </Link>
          </div>
        </div>

        {/* Details Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Ordered Items */}
          <section className="rounded-2xl border border-border-warm bg-surface p-5 shadow-sm md:col-span-7 sm:p-6">
            <h2 className="font-bangla text-lg font-bold text-ink">
              অর্ডারকৃত পণ্যসমূহ
            </h2>

            <ul className="mt-4 divide-y divide-border-warm">
              {(order.items ?? []).map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3.5 py-3.5"
                >
                  {item.product_image && (
                    <img
                      src={item.product_image}
                      alt={item.product_name}
                      className="h-14 w-14 shrink-0 rounded-xl border border-border-warm object-cover bg-cream"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-bangla text-sm font-bold text-ink">
                      {item.product_name_bn || item.product_name}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {formatBDT(item.unit_price)} × {item.quantity}
                      {item.unit ? ` (${item.unit})` : ""}
                    </p>
                  </div>
                  <div className="text-sm font-bold text-ink">
                    {formatBDT(item.line_total)}
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-border-warm pt-4 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span className="font-bangla">সাবটোটাল</span>
                <span className="font-semibold text-ink">
                  {formatBDT(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span className="font-bangla">ডেলিভারি চার্জ</span>
                <span className="font-semibold text-ink">
                  {order.delivery_charge === 0 ? (
                    <span className="font-bangla text-leaf">ফ্রি</span>
                  ) : (
                    formatBDT(order.delivery_charge)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-border-warm pt-3 text-base font-extrabold text-ink">
                <span className="font-bangla">সর্বমোট পরিশোধযোগ্য</span>
                <span className="text-lg text-grape">
                  {formatBDT(order.total)}
                </span>
              </div>
            </div>
          </section>

          {/* Customer & COD Instructions */}
          <section className="space-y-6 md:col-span-5">
            <div className="rounded-2xl border border-border-warm bg-surface p-5 shadow-sm sm:p-6">
              <h2 className="font-bangla flex items-center gap-2 text-base font-bold text-ink">
                <MapPin className="h-4 w-4 text-grape" />
                গ্রাহকের তথ্য
              </h2>
              <dl className="mt-3.5 space-y-2.5 text-sm">
                <div>
                  <dt className="font-bangla text-xs text-ink-muted">নাম</dt>
                  <dd className="font-semibold text-ink">
                    {order.customer_name}
                  </dd>
                </div>
                <div>
                  <dt className="font-bangla text-xs text-ink-muted">মোবাইল</dt>
                  <dd className="font-semibold text-ink">
                    {order.customer_phone}
                  </dd>
                </div>
                <div>
                  <dt className="font-bangla text-xs text-ink-muted">ঠিকানা</dt>
                  <dd className="text-ink">
                    {order.shipping_address} ({order.district})
                  </dd>
                </div>
                {order.notes && (
                  <div>
                    <dt className="font-bangla text-xs text-ink-muted">নোট</dt>
                    <dd className="text-ink-muted">{order.notes}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-2xl border border-leaf/25 bg-leaf-soft/60 p-5 sm:p-6">
              <h2 className="font-bangla flex items-center gap-2 text-base font-bold text-leaf">
                <Truck className="h-4 w-4" />
                পেমেন্ট ও ডেলিভারি নির্দেশনা
              </h2>
              <p className="font-bangla mt-2 text-xs leading-relaxed text-ink">
                {order.payment_method === "cod" ? (
                  <>
                    আপনি <strong>ক্যাশ অন ডেলিভারি</strong> নির্বাচন করেছেন। পণ্য
                    হাতে পেয়ে যাচাই করার পর ডেলিভারি ম্যানকে{" "}
                    <strong>{formatBDT(order.total)}</strong> পরিশোধ করুন।
                  </>
                ) : (
                  <>
                    পেমেন্ট মাধ্যম:{" "}
                    <strong className="uppercase">{order.payment_method}</strong>
                    {order.payment_trx_id
                      ? ` (TrxID: ${order.payment_trx_id})`
                      : " (পেমেন্ট ভেরিফিকেশন অপেক্ষমাণ)"}
                    ।
                  </>
                )}
              </p>
              <p className="font-bangla mt-3 flex items-center gap-1.5 text-xs font-semibold text-leaf">
                <Phone className="h-3.5 w-3.5" />
                হেল্পলাইন: {settings.phone}
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
