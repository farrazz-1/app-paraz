"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Search, ShieldCheck, X } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatIDR, cn } from "@/lib/format";
import { CATEGORY_NAME } from "@/lib/catalog";
import { categories } from "@/lib/data";
import { Modal } from "./ui";

const POPULAR = ["kamera analog", "kursi kayu", "jaket kulit", "buku desain", "sepeda"];

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const products = useAppStore((s) => s.products);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => p.status === "ACTIVE")
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          CATEGORY_NAME[p.category].toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [products, query]);

  function go(value: string) {
    const q = value.trim();
    router.push(q ? `/jelajah?q=${encodeURIComponent(q)}` : "/jelajah");
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} size="lg" align="center">
      <form
        className="flex items-center gap-3 border-b border-line pb-4 pr-8"
        onSubmit={(e) => {
          e.preventDefault();
          go(query);
        }}
      >
        <Search size={19} className="shrink-0 text-muted" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari kamera, kursi, jaket kulit…"
          className="h-10 w-full min-w-0 bg-transparent text-base font-medium outline-none placeholder:text-muted/60 md:text-lg"
          aria-label="Cari barang"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="rounded-full p-1 text-muted transition hover:bg-cream"
            aria-label="Hapus pencarian"
          >
            <X size={15} />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-md border border-line bg-cream px-2 py-1 text-[10px] font-semibold text-muted md:block">
            ESC
          </kbd>
        )}
      </form>

      {!query ? (
        <div className="pt-5">
          <p className="eyebrow mb-3">Pencarian populer</p>
          <div className="flex flex-wrap gap-2">
            {POPULAR.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => go(item)}
                className="chip bg-cream text-[11px] hover:bg-sand"
              >
                {item}
                <ArrowUpRight size={12} className="text-muted" />
              </button>
            ))}
          </div>

          <p className="eyebrow mb-3 mt-7">Jelajahi kategori</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  router.push(`/jelajah?kategori=${cat.id}`);
                  onClose();
                }}
                className="group flex items-center gap-3 rounded-2xl border border-line/70 bg-cream/60 p-2.5 text-left transition hover:border-ink/30 hover:bg-cream"
              >
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-sand">
                  <Image src={cat.image} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <span>
                  <span className="block text-[12px] font-semibold">{cat.name}</span>
                  <span className="block text-[10px] text-muted">{cat.short}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-2xl bg-olive-soft/60 px-4 py-3 text-[11px] text-olive">
            <ShieldCheck size={15} className="shrink-0" />
            Setiap transaksi dilindungi escrow Sirkula. Dana baru diteruskan setelah barang tiba.
          </div>
        </div>
      ) : (
        <div className="pt-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="eyebrow">Hasil pencarian</p>
            <p className="text-[11px] text-muted">{results.length} barang ditemukan</p>
          </div>
          {results.length > 0 ? (
            <div className="space-y-1.5">
              {results.map((product) => (
                <Link
                  key={product.id}
                  href={`/produk/${product.id}`}
                  onClick={onClose}
                  className="flex items-center gap-3.5 rounded-2xl p-2 transition hover:bg-cream"
                >
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image
                      src={product.images[0]}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{product.title}</span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {CATEGORY_NAME[product.category]} · {product.city}
                    </span>
                  </span>
                  <span className="shrink-0 text-[12px] font-bold">{formatIDR(product.price)}</span>
                </Link>
              ))}
              <button
                type="button"
                onClick={() => go(query)}
                className="mt-2 flex w-full items-center justify-between rounded-2xl border border-line/70 px-4 py-3 text-[12px] font-semibold transition hover:bg-cream"
              >
                Lihat semua hasil untuk “{query}”
                <ArrowUpRight size={15} />
              </button>
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="font-serif text-2xl">Belum ada yang cocok.</p>
              <p className="mx-auto mt-2 max-w-xs text-[12px] leading-relaxed text-muted">
                Coba kata kunci yang lebih singkat, atau jelajahi kategori pilihan kami.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {POPULAR.slice(0, 3).map((item) => (
                  <button key={item} type="button" onClick={() => setQuery(item)} className="chip text-[11px]">
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 flex items-center justify-between border-t border-line/60 pt-3 text-[10px] text-muted">
        <span className="flex items-center gap-1.5">
          <ShieldCheck size={12} /> Transaksi aman via escrow
        </span>
        <button type="button" onClick={() => go("")} className="font-semibold text-ink hover:underline">
          Jelajah semua →
        </button>
      </div>
    </Modal>
  );
}

export function HeaderSearchButton({ onClick, compact = false }: { onClick: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex items-center gap-2 rounded-full border border-line/80 bg-paper/60 text-muted transition hover:border-ink/35 hover:bg-paper",
        compact ? "h-10 w-10 justify-center" : "h-10 w-[220px] justify-start px-4",
      )}
      aria-label="Cari barang"
    >
      <Search size={16} className="shrink-0 transition group-hover:text-ink" />
      {!compact ? (
        <>
          <span className="flex-1 text-left text-[12px]">Cari barang bekas…</span>
          <kbd className="rounded border border-line/80 bg-cream px-1.5 py-0.5 text-[9px] font-semibold">
            ⌘K
          </kbd>
        </>
      ) : null}
    </button>
  );
}
