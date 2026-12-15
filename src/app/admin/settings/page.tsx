import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default function AdminSettingsPage() {
  return (
    <AdminShell
      title="Store Settings"
      subtitle="Configure branding, hero banner, contact links, delivery zones, payments, and Google SEO"
    >
      <SettingsForm />
    </AdminShell>
  );
}
