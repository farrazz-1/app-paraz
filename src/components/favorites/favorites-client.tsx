"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Heart } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/ui";

export function FavoritesClient() {
  const liked = useAppStore((s) => s.liked);
  const products = useAppStore((s) => s.products);
  const items = liked
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="container-x pb-24 pt-6 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-7">
        <div>
          <p className="eyebrow flex items-center gap-1.5">
            <Heart size={11} className="text-clay" /> Disimpan untuk nanti
          </p>
          <h1 className="display mt-3 text-[46px] sm:text-[62px]">Masih di hati.</h1>
        </div>
        <span className="rounded-full border border-line bg-paper/50 px-3 py-1.5 text-[9.5px] font-medium text-muted">
          {items.length} barang
        </span>
      </div>

      {items.length > 0 ? (
        <>
          <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
            {items.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 4} />
            ))}
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-line/60 bg-paper/45 px-5 py-4">
            <p className="text-[10.5px] leading-relaxed text-muted">
              Harga dan ketersediaan bisa berubah. Simpan barang favorit dan kami beri tahu jika
              harganya turun.
            </p>
            <Link href="/jelajah" className="inline-flex items-center gap-1.5 text-[10px] font-semibold underline underline-offset-4">
              Jelajah lagi <ArrowRight size={12} />
            </Link>
          </div>
        </>
      ) : (
        <EmptyState
          className="mt-7"
          icon={<Heart size={22} />}
          title="Belum ada yang disimpan."
          description="Tekan ikon hati pada barang yang menarik. Kamu bisa membandingkannya nanti tanpa kehilangan jejak."
          action={
            <Link href="/jelajah" className="btn btn-ink">
              Temukan barang <ArrowUpRight size={14} />
            </Link>
          }
        />
      )}
    </div>
  );
}
