import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogClient } from "@/components/catalog/catalog-client";

export const metadata: Metadata = {
  title: "Jelajah barang bekas",
  description: "Temukan kamera, furnitur, fashion, dan barang preloved terkurasi dengan perlindungan escrow.",
};

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-16">
          <div className="h-16 w-40 animate-pulse rounded-2xl bg-sand" />
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-[28px] bg-sand/70" />
            ))}
          </div>
        </div>
      }
    >
      <CatalogClient />
    </Suspense>
  );
}
