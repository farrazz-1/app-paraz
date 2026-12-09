import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk atau daftar akun Sirkula untuk mulai belanja dan menjual barang preloved.",
};

export default function MasukPage() {
  return <AuthScreen />;
}
