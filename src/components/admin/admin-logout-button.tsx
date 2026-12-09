"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "@/lib/auth";

export function AdminLogoutButton({ className }: { className?: string }) {
  const router = useRouter();

  function logout() {
    signOut();
    router.replace("/masuk");
    router.refresh();
  }

  return (
    <button type="button" onClick={logout} className={className}>
      <LogOut size={13} /> Keluar akun
    </button>
  );
}
