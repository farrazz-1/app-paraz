import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSuccessClient } from "@/components/checkout/checkout-success-client";

export const metadata: Metadata = {
  title: "Pembayaran berhasil",
  description: "Dana pesananmu sudah aman di escrow Sirkula.",
};

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-14">
          <div className="mx-auto h-[430px] max-w-3xl animate-pulse rounded-[34px] bg-sand/60" />
        </div>
      }
    >
      <CheckoutSuccessClient />
    </Suspense>
  );
}
