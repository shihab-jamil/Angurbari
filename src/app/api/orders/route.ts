import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createOrder, getDashboardStats, getOrders } from "@/lib/data";
import type {
  CreateOrderInput,
  DeliveryZone,
  OrderStatus,
  PaymentMethod,
} from "@/lib/types";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

function normalizeBDPhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+8801") && digits.length === 14) {
    return digits.slice(3);
  }
  if (digits.startsWith("8801") && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
}

function isValidBDPhone(phone: string): boolean {
  return /^01[3-9]\d{8}$/.test(phone);
}

export async function GET(request: Request) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");
    const search = searchParams.get("search") || undefined;

    const status =
      statusParam &&
      statusParam !== "all" &&
      VALID_STATUSES.includes(statusParam as OrderStatus)
        ? (statusParam as OrderStatus)
        : undefined;

    const [orders, stats] = await Promise.all([
      getOrders({ status, search }),
      getDashboardStats(),
    ]);

    return NextResponse.json({ orders, stats });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CreateOrderInput>;

    const customerName =
      typeof body.customer_name === "string" ? body.customer_name.trim() : "";
    const rawPhone =
      typeof body.customer_phone === "string" ? body.customer_phone.trim() : "";
    const phone = normalizeBDPhone(rawPhone);
    const shippingAddress =
      typeof body.shipping_address === "string"
        ? body.shipping_address.trim()
        : "";
    const district =
      typeof body.district === "string" && body.district.trim()
        ? body.district.trim()
        : body.delivery_zone === "outside_dhaka"
          ? "Outside Dhaka"
          : "Dhaka";

    const deliveryZone: DeliveryZone =
      body.delivery_zone === "outside_dhaka" ? "outside_dhaka" : "dhaka";

    const paymentMethod: PaymentMethod =
      body.payment_method === "bkash" || body.payment_method === "nagad"
        ? body.payment_method
        : "cod";

    if (customerName.length < 2) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে আপনার পুরো নাম লিখুন (Customer name is required)." },
        { status: 400 }
      );
    }

    if (!isValidBDPhone(phone)) {
      return NextResponse.json(
        {
          error:
            "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।",
        },
        { status: 400 }
      );
    }

    if (shippingAddress.length < 6) {
      return NextResponse.json(
        {
          error:
            "অনুগ্রহ করে সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন (Full shipping address is required).",
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "আপনার কার্ট খালি! অন্তত একটি পণ্য যোগ করুন।" },
        { status: 400 }
      );
    }

    const sanitizedItems = body.items
      .filter(
        (item) =>
          item &&
          typeof item.product_id === "string" &&
          item.product_id.trim().length > 0 &&
          Number(item.quantity) > 0
      )
      .map((item) => ({
        product_id: item.product_id.trim(),
        quantity: Math.min(50, Math.max(1, Math.floor(Number(item.quantity)))),
      }));

    if (sanitizedItems.length === 0) {
      return NextResponse.json(
        { error: "Invalid order items." },
        { status: 400 }
      );
    }

    const order = await createOrder({
      customer_name: customerName,
      customer_phone: phone,
      customer_email:
        typeof body.customer_email === "string" && body.customer_email.trim()
          ? body.customer_email.trim()
          : null,
      shipping_address: shippingAddress,
      district,
      delivery_zone: deliveryZone,
      payment_method: paymentMethod,
      payment_trx_id:
        typeof body.payment_trx_id === "string" && body.payment_trx_id.trim()
          ? body.payment_trx_id.trim()
          : null,
      notes:
        typeof body.notes === "string" && body.notes.trim()
          ? body.notes.trim()
          : null,
      items: sanitizedItems,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "অর্ডার সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
      },
      { status: 500 }
    );
  }
}
