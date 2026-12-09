"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/ui";
import { cn } from "@/lib/format";
import type { CategoryId } from "@/lib/types";

type Filter = "semua" | "nego" | CategoryId;

const CHIPS: { id: Filter; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "nego", label: "Bisa nego" },
  { id: "elektronik", label: "Elektronik" },
  { id: "furnitur", label: "Furnitur" },
  { id: "fashion", label: "Fashion" },
  { id: "hobi", label: "Hobi & buku" },
  { id: "rumah", label: "Rumah" },
];

export function TrendingSection() {
  const products = useAppStore((s) => s.products);
  const [filter, setFilter] = useState<Filter>("semua");

  const active = products.filter((p) => p.status === "ACTIVE");
  const filtered = active.filter((p) => {
    if (filter === "semua") return true;
    if (filter === "nego") return p.negotiable;
    return p.category === filter;
  });
  const visible = filtered.slice(0, 8);

  return (
    <section className="container-x mt-20 sm:mt-24">
      <SectionHeading
        kicker="Baru dari kurator"
        title={
          <>
            Lagi <span className="font-serif font-normal italic">banyak</span> dicari.
          </>
        }
        action={
          <Link
            href="/jelajah"
            className="group inline-flex items-center gap-2 text-[12px] font-semibold"
          >
            Lihat semua
            <span className="grid h-8 w-8 place-items-center rounded-full border border-ink/20 transition group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
              <ArrowUpRight size={14} />
            </span>
          </Link>
        }
      />

      <div className="no-scrollbar -mx-5 mt-7 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {CHIPS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setFilter(chip.id)}
            className={cn("chip", filter === chip.id && "chip-active")}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
          {visible.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 4} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-[28px] border border-dashed border-line py-16 text-center">
          <p className="font-serif text-2xl">Belum ada barang di kategori ini.</p>
          <button
            type="button"
            onClick={() => setFilter("semua")}
            className="mt-4 text-[12px] font-semibold underline underline-offset-4"
          >
            Lihat semua barang
          </button>
        </div>
      )}

      <div className="mt-10 flex justify-center sm:mt-12">
        <Link href="/jelajah" className="btn btn-outline">
          Jelajah {active.length} barang lainnya
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </section>
  );
}
