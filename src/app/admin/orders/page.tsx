import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrdersManager } from "@/components/admin/OrdersManager";

export default function AdminOrdersPage() {
  return (
    <AdminShell
      title="Orders"
      subtitle="Track customer orders, update fulfillment status, and contact buyers via Call or WhatsApp"
    >
      <Suspense fallback={null}>
        <OrdersManager />
      </Suspense>
    </AdminShell>
  );
}
