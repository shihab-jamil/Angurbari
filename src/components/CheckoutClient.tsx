"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Grape,
  Loader2,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatBDT } from "@/lib/format";
import type { DeliveryZone, PaymentMethod, StoreSettings } from "@/lib/types";

interface CheckoutClientProps {
  settings: StoreSettings;
}

export default function CheckoutClient({ settings }: CheckoutClientProps) {
  const router = useRouter();
  const {
    items,
    isHydrated,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("dhaka");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [paymentTrxId, setPaymentTrxId] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deliveryCharge = useMemo(() => {
    if (items.length === 0) return 0;
    if (
      settings.free_delivery_threshold > 0 &&
      subtotal >= settings.free_delivery_threshold
    ) {
      return 0;
    }
    return deliveryZone === "dhaka"
      ? settings.dhaka_delivery_charge
      : settings.outside_dhaka_delivery_charge;
  }, [items.length, subtotal, deliveryZone, settings]);

  const total = subtotal + deliveryCharge;
  const remainingForFreeDelivery =
    settings.free_delivery_threshold > 0
      ? Math.max(0, settings.free_delivery_threshold - subtotal)
      : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("আপনার কার্ট খালি! অনুগ্রহ করে আগে পণ্য যোগ করুন।");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          shipping_address: shippingAddress,
          district:
            deliveryZone === "dhaka" ? "Dhaka" : district || "Outside Dhaka",
          delivery_zone: deliveryZone,
          payment_method: paymentMethod,
          payment_trx_id:
            paymentMethod === "cod" ? null : paymentTrxId.trim() || null,
          notes: notes.trim() || null,
          items: items.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        order?: { order_number: string };
        error?: string;
      };

      if (!res.ok || !data.order) {
        setError(
          data.error || "অর্ডার সম্পন্ন করা যায়নি। অনুগ্রহ করে তথ্যগুলো যাচাই করুন।"
        );
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/order/${encodeURIComponent(data.order.order_number)}`);
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Clean Self-Contained Header */}
      <header className="sticky top-0 z-30 border-b border-border-warm bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-grape hover:opacity-90 transition-opacity"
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
            className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:border-grape/40 hover:text-grape transition-colors sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="font-bangla">শপে ফিরে যান</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-leaf">
              Fast F-Commerce Checkout
            </p>
            <h1 className="font-bangla mt-1 text-2xl font-bold text-ink sm:text-3xl">
              অর্ডার কনফার্ম করুন
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-leaf-soft px-3.5 py-1.5 text-xs font-semibold text-leaf">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span className="font-bangla">
              ১০০% ক্যাশ অন ডেলিভারি — অগ্রিম টাকা লাগবে না
            </span>
          </div>
        </div>

        {!isHydrated ? (
          <div className="flex items-center justify-center rounded-2xl border border-border-warm bg-surface py-20">
            <Loader2 className="h-7 w-7 animate-spin text-grape" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-border-warm bg-surface px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-grape-soft text-grape">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h2 className="font-bangla mt-4 text-xl font-bold text-ink">
              আপনার কার্টে কোনো পণ্য নেই
            </h2>
            <p className="font-bangla mt-2 text-sm text-ink-muted">
              তাজা আঙ্গুর, কলমের চারা বা গ্রো কিট পছন্দ করে কার্টে যোগ করুন।
            </p>
            <Link
              href="/shop"
              className="font-bangla mt-6 inline-flex items-center gap-2 rounded-xl bg-grape px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-grape-dark transition-colors"
            >
              শপ দেখুন
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            {/* Left: Customer & Delivery Form */}
            <div className="space-y-6 lg:col-span-7">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 font-bangla"
                >
                  {error}
                </div>
              )}

              {/* Customer Info */}
              <section className="rounded-2xl border border-border-warm bg-surface p-5 shadow-sm sm:p-6">
                <h2 className="font-bangla flex items-center gap-2 text-lg font-bold text-ink">
                  <MapPin className="h-5 w-5 text-grape" />
                  ডেলিভারি তথ্য দিন
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="customer_name"
                      className="font-bangla mb-1.5 block text-sm font-semibold text-ink"
                    >
                      আপনার নাম <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="customer_name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="যেমন: নুসরাত জাহান"
                      className="w-full rounded-xl border border-border-warm bg-cream/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-grape focus:bg-white focus:outline-none focus:ring-2 focus:ring-grape/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="customer_phone"
                      className="font-bangla mb-1.5 block text-sm font-semibold text-ink"
                    >
                      মোবাইল নম্বর <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="customer_phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full rounded-xl border border-border-warm bg-cream/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-grape focus:bg-white focus:outline-none focus:ring-2 focus:ring-grape/20"
                    />
                  </div>
                </div>

                {/* Delivery Zone Selector */}
                <div className="mt-5">
                  <span className="font-bangla mb-2 block text-sm font-semibold text-ink">
                    ডেলিভারি এলাকা বেছে নিন <span className="text-red-500">*</span>
                  </span>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDeliveryZone("dhaka");
                        setDistrict("Dhaka");
                      }}
                      className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                        deliveryZone === "dhaka"
                          ? "border-grape bg-grape-soft/60 ring-2 ring-grape/20"
                          : "border-border-warm bg-cream/40 hover:border-grape/40"
                      }`}
                    >
                      <div>
                        <p className="font-bangla text-sm font-bold text-ink">
                          ঢাকার ভেতরে
                        </p>
                        <p className="font-bangla text-xs text-ink-muted">
                          ২৪ ঘণ্টার মধ্যে ডেলিভারি
                        </p>
                      </div>
                      <span className="text-sm font-bold text-grape">
                        {formatBDT(settings.dhaka_delivery_charge)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDeliveryZone("outside_dhaka");
                        if (district === "Dhaka") setDistrict("");
                      }}
                      className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                        deliveryZone === "outside_dhaka"
                          ? "border-grape bg-grape-soft/60 ring-2 ring-grape/20"
                          : "border-border-warm bg-cream/40 hover:border-grape/40"
                      }`}
                    >
                      <div>
                        <p className="font-bangla text-sm font-bold text-ink">
                          ঢাকার বাইরে (সারাদেশ)
                        </p>
                        <p className="font-bangla text-xs text-ink-muted">
                          ২–৩ দিনের মধ্যে হোম ডেলিভারি
                        </p>
                      </div>
                      <span className="text-sm font-bold text-grape">
                        {formatBDT(settings.outside_dhaka_delivery_charge)}
                      </span>
                    </button>
                  </div>
                </div>

                {deliveryZone === "outside_dhaka" && (
                  <div className="mt-4">
                    <label
                      htmlFor="district"
                      className="font-bangla mb-1.5 block text-sm font-semibold text-ink"
                    >
                      জেলা / শহর
                    </label>
                    <input
                      id="district"
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="যেমন: চট্টগ্রাম, রাজশাহী, সিলেট, খুলনা"
                      className="w-full rounded-xl border border-border-warm bg-cream/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-grape focus:bg-white focus:outline-none focus:ring-2 focus:ring-grape/20"
                    />
                  </div>
                )}

                <div className="mt-4">
                  <label
                    htmlFor="shipping_address"
                    className="font-bangla mb-1.5 block text-sm font-semibold text-ink"
                  >
                    সম্পূর্ণ ঠিকানা <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="shipping_address"
                    required
                    rows={3}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="বাসা/ফ্ল্যাট নং, রোড নং, এলাকা, থানা লিখুন..."
                    className="w-full rounded-xl border border-border-warm bg-cream/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-grape focus:bg-white focus:outline-none focus:ring-2 focus:ring-grape/20"
                  />
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="notes"
                    className="font-bangla mb-1.5 block text-sm font-semibold text-ink"
                  >
                    অতিরিক্ত নোট (ঐচ্ছিক)
                  </label>
                  <input
                    id="notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="যেমন: বিকাল ৫টার আগে ডেলিভারি দিলে ভালো হয়"
                    className="w-full rounded-xl border border-border-warm bg-cream/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-grape focus:bg-white focus:outline-none focus:ring-2 focus:ring-grape/20"
                  />
                </div>
              </section>

              {/* Payment Method */}
              <section className="rounded-2xl border border-border-warm bg-surface p-5 shadow-sm sm:p-6">
                <h2 className="font-bangla flex items-center gap-2 text-lg font-bold text-ink">
                  <Truck className="h-5 w-5 text-leaf" />
                  পেমেন্ট পদ্ধতি
                </h2>

                <div className="mt-4 space-y-3">
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                      paymentMethod === "cod"
                        ? "border-leaf bg-leaf-soft/60 ring-2 ring-leaf/20"
                        : "border-border-warm bg-cream/30 hover:border-leaf/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="mt-1 h-4 w-4 accent-leaf"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bangla text-sm font-bold text-ink">
                          ক্যাশ অন ডেলিভারি (Cash on Delivery)
                        </span>
                        <span className="rounded-full bg-leaf px-2 py-0.5 text-[11px] font-bold text-white">
                          জনপ্রিয়
                        </span>
                      </div>
                      <p className="font-bangla mt-1 text-xs text-ink-muted">
                        পণ্য হাতে পেয়ে দেখে তারপর ডেলিভারি ম্যানের কাছে টাকা পরিশোধ করুন।
                      </p>
                    </div>
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all ${
                        paymentMethod === "bkash"
                          ? "border-grape bg-grape-soft/60 ring-2 ring-grape/20"
                          : "border-border-warm bg-cream/30 hover:border-grape/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value="bkash"
                        checked={paymentMethod === "bkash"}
                        onChange={() => setPaymentMethod("bkash")}
                        className="mt-1 h-4 w-4 accent-grape"
                      />
                      <div>
                        <span className="text-sm font-bold text-ink">
                          bKash (বিকাশ)
                        </span>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Send Money: {settings.bkash_number}
                        </p>
                      </div>
                    </label>

                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all ${
                        paymentMethod === "nagad"
                          ? "border-grape bg-grape-soft/60 ring-2 ring-grape/20"
                          : "border-border-warm bg-cream/30 hover:border-grape/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value="nagad"
                        checked={paymentMethod === "nagad"}
                        onChange={() => setPaymentMethod("nagad")}
                        className="mt-1 h-4 w-4 accent-grape"
                      />
                      <div>
                        <span className="text-sm font-bold text-ink">
                          Nagad (নগদ)
                        </span>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Send Money: {settings.nagad_number}
                        </p>
                      </div>
                    </label>
                  </div>

                  {paymentMethod !== "cod" && (
                    <div className="rounded-xl border border-grape/20 bg-grape-soft/40 p-4">
                      <p className="font-bangla text-xs font-medium text-ink">
                        অনুগ্রহ করে{" "}
                        <strong className="text-grape">
                          {paymentMethod === "bkash"
                            ? settings.bkash_number
                            : settings.nagad_number}
                        </strong>{" "}
                        নম্বরে <strong>{formatBDT(total)}</strong> Send Money করে
                        নিচে Transaction ID (TrxID) লিখুন (ঐচ্ছিক — পরে ফোনেও কনফার্ম করতে পারবেন):
                      </p>
                      <input
                        type="text"
                        value={paymentTrxId}
                        onChange={(e) => setPaymentTrxId(e.target.value)}
                        placeholder="Transaction ID (যেমন: BKS892341KL)"
                        className="mt-2.5 w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-ink focus:border-grape focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Right: Order Summary */}
            <aside className="lg:col-span-5">
              <div className="sticky top-24 rounded-2xl border border-border-warm bg-surface p-5 shadow-sm sm:p-6">
                <h2 className="font-bangla text-lg font-bold text-ink">
                  আপনার অর্ডার ({items.reduce((s, i) => s + i.quantity, 0)}টি পণ্য)
                </h2>

                {settings.free_delivery_threshold > 0 && (
                  <div className="mt-3 rounded-xl bg-leaf-soft px-3.5 py-2.5 text-xs font-medium text-leaf font-bangla">
                    {remainingForFreeDelivery === 0 ? (
                      <span className="flex items-center gap-1.5 font-semibold">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        অভিনন্দন! আপনি ফ্রি ডেলিভারি পেয়েছেন।
                      </span>
                    ) : (
                      <span>
                        আরও <strong>{formatBDT(remainingForFreeDelivery)}</strong>{" "}
                        যোগ করলে ডেলিভারি চার্জ একদম ফ্রি!
                      </span>
                    )}
                  </div>
                )}

                <ul className="mt-4 divide-y divide-border-warm">
                  {items.map((item) => (
                    <li
                      key={item.product_id}
                      className="flex items-center gap-3.5 py-3.5"
                    >
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-16 w-16 shrink-0 rounded-xl border border-border-warm object-cover bg-cream"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bangla truncate text-sm font-bold text-ink">
                          {item.name_bn || item.name}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {formatBDT(item.price)} / {item.unit}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="inline-flex items-center rounded-lg border border-border-warm bg-cream">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.product_id,
                                  item.quantity - 1
                                )
                              }
                              aria-label="Decrease quantity"
                              className="p-1.5 text-ink hover:text-grape"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-bold text-ink">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.product_id,
                                  item.quantity + 1
                                )
                              }
                              aria-label="Increase quantity"
                              className="p-1.5 text-ink hover:text-grape"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.product_id)}
                            aria-label="Remove item"
                            className="p-1 text-ink-muted hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="text-right text-sm font-bold text-ink">
                        {formatBDT(item.price * item.quantity)}
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 space-y-2.5 border-t border-border-warm pt-4 text-sm">
                  <div className="flex justify-between text-ink-muted">
                    <span className="font-bangla">সাবটোটাল</span>
                    <span className="font-semibold text-ink">
                      {formatBDT(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span className="font-bangla">
                      ডেলিভারি চার্জ (
                      {deliveryZone === "dhaka" ? "ঢাকা" : "ঢাকার বাইরে"})
                    </span>
                    <span className="font-semibold text-ink">
                      {deliveryCharge === 0 ? (
                        <span className="font-bangla text-leaf">ফ্রি</span>
                      ) : (
                        formatBDT(deliveryCharge)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border-warm pt-3 text-base font-extrabold text-ink">
                    <span className="font-bangla">সর্বমোট</span>
                    <span className="text-lg text-grape">
                      {formatBDT(total)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="font-bangla mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-grape px-5 py-3.5 text-base font-bold text-white shadow-md hover:bg-grape-dark disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      অর্ডার প্রক্রিয়াধীন...
                    </>
                  ) : (
                    <>অর্ডার কনফার্ম করুন ({formatBDT(total)})</>
                  )}
                </button>

                <p className="font-bangla mt-3 text-center text-xs text-ink-muted">
                  জরুরি প্রয়োজনে কল করুন:{" "}
                  <a
                    href={`tel:${settings.phone}`}
                    className="inline-flex items-center gap-1 font-semibold text-grape hover:underline"
                  >
                    <Phone className="h-3 w-3" />
                    {settings.phone}
                  </a>
                </p>
              </div>
            </aside>
          </form>
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-border-warm bg-surface py-5 text-center text-xs text-ink-muted">
        <p className="font-bangla">
          © {new Date().getFullYear()} {settings.store_name} ({settings.store_name_bn}) — নিরাপদ ও বিশ্বস্ত হোম ডেলিভারি।
        </p>
      </footer>
    </div>
  );
}
