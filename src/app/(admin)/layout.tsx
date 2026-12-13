import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/auth";
import { openSosCount } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/">) {
  const admin = await requireAdmin();
  const supabase = await createClient();
  const [{ count: pendingDrivers, error: driversError }, { count: pendingPartners, error: partnersError }, openSos] = await Promise.all([
    supabase.from("providers").select("id", { count: "exact", head: true }).eq("verification_status", "pending"),
    supabase.from("partner_applications").select("id", { count: "exact", head: true }).eq("status", "pending"),
    openSosCount(),
  ]);

  return (
    <AdminShell
      email={admin.email}
      pendingDrivers={driversError ? null : pendingDrivers}
      pendingPartners={partnersError ? null : pendingPartners}
      openSos={openSos}
    >
      {children}
    </AdminShell>
  );
}
