import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductsManager } from "@/components/admin/ProductsManager";

export default function AdminProductsPage() {
  return (
    <AdminShell
      title="Products"
      subtitle="Manage fresh grapes, grafted saplings, pricing, stock, and gallery images"
    >
      <Suspense fallback={null}>
        <ProductsManager />
      </Suspense>
    </AdminShell>
  );
}
