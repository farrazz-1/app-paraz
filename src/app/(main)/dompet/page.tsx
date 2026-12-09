import type { Metadata } from "next";
import { WalletClient } from "@/components/wallet/wallet-client";

export const metadata: Metadata = {
  title: "Dompet penjual",
  description: "Pantau saldo, escrow, mutasi, dan pencairan dengan maker-checker.",
};

export default function WalletPage() {
  return <WalletClient />;
}
