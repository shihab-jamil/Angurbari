import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getOrderById, getOrderByNumber, updateOrder } from "@/lib/data";
import type { OrderStatus, PaymentStatus, UpdateOrderInput } from "@/lib/types";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

const VALID_PAYMENT_STATUSES: PaymentStatus[] = [
  "unpaid",
  "pending_verification",
  "paid",
];

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const order =
      (await getOrderByNumber(id)) ?? (await getOrderById(id));

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("GET /api/orders/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to load order." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as UpdateOrderInput;

    const updates: UpdateOrderInput = {};

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json(
          { error: "Invalid order status." },
          { status: 400 }
        );
      }
      updates.status = body.status;
    }

    if (body.payment_status !== undefined) {
      if (!VALID_PAYMENT_STATUSES.includes(body.payment_status)) {
        return NextResponse.json(
          { error: "Invalid payment status." },
          { status: 400 }
        );
      }
      updates.payment_status = body.payment_status;
    }

    if (body.admin_notes !== undefined) {
      updates.admin_notes = body.admin_notes;
    }

    // Resolve by id or order_number
    let targetId = id;
    if (id.toUpperCase().startsWith("AB-")) {
      const existing = await getOrderByNumber(id);
      if (!existing) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }
      targetId = existing.id;
    }

    const order = await updateOrder(targetId, updates);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update order.",
      },
      { status: 500 }
    );
  }
}
