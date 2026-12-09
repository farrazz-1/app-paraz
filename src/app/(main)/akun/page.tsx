import type { Metadata } from "next";
import { AccountClient } from "@/components/account/account-client";

export const metadata: Metadata = {
  title: "Akun saya",
  description: "Kelola profil, alamat, rekening, verifikasi, dan preferensi Sirkula.",
};

export default function AccountPage() {
  return <AccountClient />;
}
