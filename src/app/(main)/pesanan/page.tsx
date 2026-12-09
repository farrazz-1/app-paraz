import type { Metadata } from "next";
import { OrdersClient } from "@/components/orders/orders-client";

export const metadata: Metadata = {
  title: "Pesanan",
  description: "Pantau status pesanan, escrow, pengiriman, dan sengketa.",
};

export default function OrdersPage() {
  return <OrdersClient />;
}
