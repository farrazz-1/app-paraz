import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingForm } from "@/components/seller/listing-form";
import { SellerGate } from "@/components/seller/seller-gate";

export const metadata: Metadata = {
  title: "Pasang listing baru",
  description: "Pasang barang preloved dengan detail jujur dan foto yang jelas.",
};

export default function NewListingPage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-10">
          <div className="h-16 w-64 animate-pulse rounded-2xl bg-sand" />
          <div className="mt-8 h-[600px] animate-pulse rounded-[26px] bg-sand/60" />
        </div>
      }
    >
      <SellerGate>
        <ListingForm />
      </SellerGate>
    </Suspense>
  );
}
