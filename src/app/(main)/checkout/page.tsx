import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Selesaikan pembayaran dengan perlindungan escrow Sirkula.",
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-14">
          <div className="h-16 w-64 animate-pulse rounded-2xl bg-sand" />
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_390px]">
            <div className="h-[620px] animate-pulse rounded-[26px] bg-sand/60" />
            <div className="h-[420px] animate-pulse rounded-[26px] bg-sand/60" />
          </div>
        </div>
      }
    >
      <CheckoutClient />
    </Suspense>
  );
}
