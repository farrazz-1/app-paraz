import type { Metadata } from "next";
import { SellerDashboard } from "@/components/seller/seller-dashboard";
import { SellerGate } from "@/components/seller/seller-gate";

export const metadata: Metadata = {
  title: "Ruang penjual",
  description: "Kelola listing, pantau performa, dan cairkan penghasilan di Sirkula.",
};

export default function SellerPage() {
  return (
    <SellerGate>
      <SellerDashboard />
    </SellerGate>
  );
}
