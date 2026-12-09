"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowDownUp, Check, Flame, Search, SlidersHorizontal, X } from "lucide-react";
import { categories } from "@/lib/data";
import { CATEGORY_NAME, CONDITION_META } from "@/lib/catalog";
import { cn } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import type { CategoryId, ConditionId } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { EmptyState, Modal } from "@/components/ui";

type Sort = "terbaru" | "termurah" | "termahal";
type PriceBand = "semua" | "under500" | "500to1" | "1to3" | "3to7" | "above7";

const PRICE_BANDS: { id: PriceBand; label: string }[] = [
  { id: "semua", label: "Semua harga" },
  { id: "under500", label: "< Rp 500 rb" },
  { id: "500to1", label: "Rp 500 rb – 1 jt" },
  { id: "1to3", label: "Rp 1 – 3 jt" },
  { id: "3to7", label: "Rp 3 – 7 jt" },
  { id: "above7", label: "> Rp 7 jt" },
];

const sortLabels: Record<Sort, string> = {
  terbaru: "Terbaru",
  termurah: "Termurah",
  termahal: "Termahal",
};

export function CatalogClient() {
  const router = useRouter();
  const params = useSearchParams();
  const products = useAppStore((s) => s.products);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "semua">("semua");
  const [city, setCity] = useState("semua");
  const [condition, setCondition] = useState<ConditionId | "semua">("semua");
  const [band, setBand] = useState<PriceBand>("semua");
  const [negotiableOnly, setNegotiableOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("terbaru");
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    const q = params.get("q") ?? "";
    const cat = params.get("kategori");
    setQuery(q);
    if (cat && categories.some((c) => c.id === cat)) {
      setCategory(cat as CategoryId);
    }
  }, [params]);

  const active = products.filter((p) => p.status === "ACTIVE");
  const cities = Array.from(new Set(active.map((p) => p.city))).sort();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const byPrice = (price: number) => {
      if (band === "under500") return price < 500_000;
      if (band === "500to1") return price >= 500_000 && price < 1_000_000;
      if (band === "1to3") return price >= 1_000_000 && price < 3_000_000;
      if (band === "3to7") return price >= 3_000_000 && price < 7_000_000;
      if (band === "above7") return price >= 7_000_000;
      return true;
    };

    return active
      .filter((p) => {
        if (category !== "semua" && p.category !== category) return false;
        if (city !== "semua" && p.city !== city) return false;
        if (condition !== "semua" && p.condition !== condition) return false;
        if (negotiableOnly && !p.negotiable) return false;
        if (!byPrice(p.price)) return false;
        if (
          q &&
          !p.title.toLowerCase().includes(q) &&
          !p.description.toLowerCase().includes(q) &&
          !CATEGORY_NAME[p.category].toLowerCase().includes(q) &&
          !p.city.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sort === "termurah") return a.price - b.price;
        if (sort === "termahal") return b.price - a.price;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [active, band, category, city, condition, negotiableOnly, query, sort]);

  const activeFilterCount =
    (category !== "semua" ? 1 : 0) +
    (city !== "semua" ? 1 : 0) +
    (condition !== "semua" ? 1 : 0) +
    (band !== "semua" ? 1 : 0) +
    (negotiableOnly ? 1 : 0);

  function resetAll() {
    setCategory("semua");
    setCity("semua");
    setCondition("semua");
    setBand("semua");
    setNegotiableOnly(false);
    setQuery("");
    setFilterOpen(false);
    router.replace("/jelajah");
  }

  return (
    <div className="container-x pb-10 pt-8 sm:pt-12">
      {/* Header */}
      <div className="flex flex-col gap-6 border-b border-ink/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <Flame size={12} className="text-clay" /> {active.length} barang hidup, siap pindah tangan
          </p>
          <h1 className="display mt-3 text-[44px] sm:text-[62px]">
            Temukan yang masih
            <br />
            <span className="italic">layak dicintai.</span>
          </h1>
        </div>
        <div className="w-full max-w-sm">
          <label className="relative block">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari di semua kategori…"
              className="field h-12 rounded-full pl-10 pr-10"
              aria-label="Cari barang"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  router.replace("/jelajah");
                }}
                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-cream text-muted"
                aria-label="Hapus pencarian"
              >
                <X size={12} />
              </button>
            ) : null}
          </label>
          <p className="mt-2 text-[10px] text-muted">
            {filtered.length} hasil{query ? ` untuk “${query}”` : ""} · harga sudah termasuk kondisi aktual
          </p>
        </div>
      </div>

      {/* Categories */}
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-5 sm:mx-0 sm:flex-wrap sm:px-0">
        <button
          type="button"
          onClick={() => setCategory("semua")}
          className={cn("chip", category === "semua" && "chip-active")}
        >
          Semua
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={cn("chip", category === c.id && "chip-active")}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-y border-ink/10 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-muted">
            <span className="font-semibold text-ink">{filtered.length}</span> barang
          </span>
          {activeFilterCount > 0 ? (
            <span className="rounded-full bg-ink px-2 py-0.5 text-[9px] font-bold text-paper">
              {activeFilterCount} filter
            </span>
          ) : null}
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                router.replace("/jelajah");
              }}
              className="flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[10px] font-medium"
            >
              “{query}” <X size={10} />
            </button>
          ) : null}
          {category !== "semua" ? (
            <button
              type="button"
              onClick={() => setCategory("semua")}
              className="flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[10px] font-medium"
            >
              {CATEGORY_NAME[category]} <X size={10} />
            </button>
          ) : null}
          {negotiableOnly ? (
            <button
              type="button"
              onClick={() => setNegotiableOnly(false)}
              className="flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[10px] font-medium"
            >
              Bisa nego <X size={10} />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="btn btn-outline btn-sm"
          >
            <SlidersHorizontal size={14} />
            Filter
            {activeFilterCount > 0 ? (
              <span className="grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[8px] text-paper">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
          <label className="relative">
            <ArrowDownUp size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-[38px] appearance-none rounded-full border border-line bg-paper pl-8 pr-8 text-[11px] font-semibold outline-none focus:border-ink"
              aria-label="Urutkan"
            >
              {Object.entries(sortLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-muted">▾</span>
          </label>
        </div>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
          {filtered.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 4} />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-8"
          title="Belum ada yang pas."
          description="Coba longgarkan filter, atau biarkan kurator kami yang mencarikan. Barang baru masuk setiap hari."
          action={
            <button type="button" onClick={resetAll} className="btn btn-ink">
              Reset semua filter
            </button>
          }
        />
      )}

      <div className="mt-14 rounded-[26px] border border-line/70 bg-paper/60 px-5 py-4 sm:flex sm:items-center sm:justify-between">
        <p className="text-[11.5px] leading-relaxed text-muted">
          Tidak menemukan yang dicari? Simpan pencarian dan kami kabari saat barangnya masuk.
        </p>
        <Link href="/akun" className="mt-3 inline-flex text-[11px] font-semibold underline underline-offset-4 sm:mt-0">
          Aktifkan notifikasi
        </Link>
      </div>

      {/* Filter modal */}
      <Modal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Saring barang"
        description="Pilih yang paling penting untukmu."
        align="sheet"
        size="md"
        footer={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setCity("semua");
                setCondition("semua");
                setBand("semua");
                setNegotiableOnly(false);
              }}
              className="btn btn-outline flex-1"
            >
              Reset
            </button>
            <button type="button" onClick={() => setFilterOpen(false)} className="btn btn-ink flex-[1.4]">
              Tampilkan {filtered.length} barang
            </button>
          </div>
        }
      >
        <div className="space-y-6 pb-2">
          <div>
            <p className="label">Kota</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCity("semua")}
                className={cn("chip", city === "semua" && "chip-active")}
              >
                Semua kota
              </button>
              {cities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCity(c)}
                  className={cn("chip", city === c && "chip-active")}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="label">Kondisi</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCondition("semua")}
                className={cn(
                  "rounded-2xl border px-3 py-2.5 text-left text-[11px] font-semibold transition",
                  condition === "semua" ? "border-ink bg-ink text-paper" : "border-line bg-paper hover:border-ink/40",
                )}
              >
                Semua kondisi
              </button>
              {(Object.keys(CONDITION_META) as ConditionId[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCondition(key)}
                  className={cn(
                    "rounded-2xl border px-3 py-2.5 text-left transition",
                    condition === key ? "border-ink bg-ink text-paper" : "border-line bg-paper hover:border-ink/40",
                  )}
                >
                  <span className="block text-[11px] font-semibold">{CONDITION_META[key].label}</span>
                  <span className={cn("mt-0.5 block text-[9px]", condition === key ? "text-paper/60" : "text-muted")}>
                    {CONDITION_META[key].description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="label">Rentang harga</p>
            <div className="flex flex-wrap gap-2">
              {PRICE_BANDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBand(item.id)}
                  className={cn("chip", band === item.id && "chip-active")}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNegotiableOnly((v) => !v)}
            className="flex w-full items-center justify-between rounded-2xl border border-line bg-paper px-4 py-3.5 text-left"
          >
            <span>
              <span className="block text-[12px] font-semibold">Hanya yang bisa nego</span>
              <span className="mt-0.5 block text-[10px] text-muted">Masih terbuka untuk tawar-menawar</span>
            </span>
            <span
              className={cn(
                "grid h-6 w-6 place-items-center rounded-full border transition",
                negotiableOnly ? "border-olive bg-olive text-paper" : "border-line text-transparent",
              )}
            >
              <Check size={12} strokeWidth={3} />
            </span>
          </button>
        </div>
      </Modal>
    </div>
  );
}
