import type { Metadata } from "next";
import { AdminGate, AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "Sirkula Ops",
    template: "%s · Sirkula Ops",
  },
  description: "Konsol operasi Sirkula: moderasi, sengketa, KYC, payout, ledger, dan audit.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGate>
      <AdminShell>{children}</AdminShell>
    </AdminGate>
  );
}
