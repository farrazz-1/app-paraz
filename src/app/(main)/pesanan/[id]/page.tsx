import type { Metadata } from "next";
import { OrderDetailClient } from "@/components/orders/order-detail-client";

export const metadata: Metadata = {
  title: "Detail pesanan",
  description: "Status escrow, pengiriman, dan perlindungan pembeli Sirkula.",
};

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetailClient id={id} />;
}
