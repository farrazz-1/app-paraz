"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  Eye,
  Heart,
  Info,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PRODUCT_STATUS_META } from "@/lib/catalog";
import { cn, formatCompactIDR, formatDate, formatIDR, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { EmptyState, SectionHeading, StatusPill } from "@/components/ui";

type Tab = "semua" | "aktif" | "review" | "revisi" | "terjual";

const TABS: { id: Tab; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "aktif", label: "Aktif" },
  { id: "review", label: "Ditinjau" },
  { id: "revisi", label: "Perlu revisi" },
  { id: "terjual", label: "Terjual" },
];

const CHART = [38, 52, 44, 68, 59, 82, 74];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function SellerDashboard() {
  const products = useAppStore((s) => s.products);
  const wallet = useAppStore((s) => s.wallet);
  const user = useAppStore((s) => s.user);
  const [tab, setTab] = useState<Tab>("semua");

  const mine = useMemo(() => products.filter((p) => p.sellerId === "me"), [products]);
  const active = mine.filter((p) => p.status === "ACTIVE");
  const pending = mine.filter((p) => p.status === "PENDING_REVIEW");
  const revision = mine.filter((p) => p.status === "NEEDS_REVISION");
  const sold = mine.filter((p) => p.status === "SOLD");
  const totalViews = mine.reduce((sum, p) => sum + p.views, 0);
  const totalLikes = mine.reduce((sum, p) => sum + p.likes, 0);

  const filtered = mine.filter((p) => {
    if (tab === "aktif") return p.status === "ACTIVE" || p.status === "RESERVED";
    if (tab === "review") return p.status === "PENDING_REVIEW";
    if (tab === "revisi") return p.status === "NEEDS_REVISION" || p.status === "REJECTED";
    if (tab === "terjual") return p.status === "SOLD" || p.status === "ARCHIVED";
    return true;
  });

  return (
    <div className="container-x pb-24 pt-6 sm:pt-10">
      {/* Seller hero */}
      <section className="relative overflow-hidden rounded-[30px] bg-ink px-6 py-8 text-paper sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-butter/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.18em] text-paper/45">
              <Sparkles size={12} className="text-butter" /> Ruang penjual
            </p>
            <h1 className="display mt-4 text-[48px] leading-[0.94] sm:text-[66px]">
              Barangmu,
              <br />
              <span className="italic text-butter">siap berpindah.</span>
            </h1>
            <p className="mt-4 max-w-md text-[12px] leading-relaxed text-paper/55">
              Kelola listing, pantau performa, dan cairkan penghasilan. Setiap listing
              diperiksa manual sebelum tayang.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/jual/baru" className="btn btn-cream">
              <Plus size={15} /> Pasang listing
            </Link>
            <Link href="/dompet" className="btn border border-paper/20 px-5 text-paper hover:bg-paper/10">
              <Wallet size={14} /> Dompet
            </Link>
          </div>
        </div>

        <div className="relative mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-paper/10 sm:grid-cols-4">
          {[
            { label: "Listing aktif", value: active.length, icon: Package },
            { label: "Total dilihat", value: formatCompactIDR(totalViews).replace("Rp ", ""), icon: Eye },
            { label: "Disimpan", value: totalLikes, icon: Heart },
            { label: "Saldo siap tarik", value: formatCompactIDR(wallet.available), icon: TrendingUp },
          ].map((stat) => (
            <div key={stat.label} className="bg-ink-soft/90 px-4 py-4">
              <div className="flex items-center gap-1.5 text-paper/40">
                <stat.icon size={11} />
                <p className="text-[8px] font-bold uppercase tracking-[0.12em]">{stat.label}</p>
              </div>
              <p className="mt-2 text-[20px] font-bold tracking-[-0.04em]">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Identity strip */}
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-[20px] border border-olive/20 bg-olive-soft/45 px-4 py-3.5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-paper text-olive">
            <ShieldCheck size={14} />
          </span>
          <p className="text-[10.5px] leading-relaxed text-olive">
            Identitas <b>{user.name}</b> sudah terverifikasi. Pencairan bisa dikirim ke {user.bankMasked}.
          </p>
        </div>
        <Link href="/akun" className="text-[9.5px] font-semibold text-olive underline underline-offset-4">
          Kelola rekening
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_330px] lg:gap-8">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Listing kamu</p>
              <h2 className="mt-2 text-[27px] font-bold tracking-[-0.045em]">Dari lemari ke pembeli.</h2>
            </div>
            <Link href="/jual/baru" className="btn btn-ink btn-sm h-9">
              <Plus size={13} /> Listing baru
            </Link>
          </div>

          <div className="no-scrollbar mt-5 flex gap-1.5 overflow-x-auto border-b border-ink/10 pb-3">
            {TABS.map((item) => {
              const counts: Record<Tab, number> = {
                semua: mine.length,
                aktif: active.length,
                review: pending.length,
                revisi: revision.length,
                terjual: sold.length,
              };
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn("chip shrink-0", tab === item.id && "chip-active")}
                >
                  {item.label} <span className={cn("text-[8.5px]", tab === item.id ? "text-paper/50" : "text-muted")}>{counts[item.id]}</span>
                </button>
              );
            })}
          </div>

          {filtered.length > 0 ? (
            <div className="mt-4 space-y-2.5">
              {filtered.map((product) => {
                const status = PRODUCT_STATUS_META[product.status];
                return (
                  <article key={product.id} className="flex flex-col gap-3.5 rounded-[22px] border border-line/70 bg-paper/65 p-3.5 sm:flex-row sm:items-center">
                    <Link href={`/produk/${product.id}`} className="relative h-[100px] w-[100px] shrink-0 overflow-hidden rounded-2xl bg-sand sm:h-[88px] sm:w-[88px]">
                      <Image src={product.images[0]} alt={product.title} fill sizes="100px" className="object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill label={status.label} tone={status.tone} dot={status.dot} className="px-2 py-1 text-[8px]" />
                        <span className="text-[8.5px] text-muted">v{product.version}</span>
                      </div>
                      <Link href={`/produk/${product.id}`} className="mt-1.5 block truncate text-[12.5px] font-semibold hover:underline">
                        {product.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-muted">
                        <span className="flex items-center gap-1"><Eye size={10} /> {product.views}</span>
                        <span className="flex items-center gap-1"><Heart size={10} /> {product.likes}</span>
                        <span>Dibuat {formatDate(product.createdAt)}</span>
                      </div>
                      {product.status === "NEEDS_REVISION" && product.revisionNote ? (
                        <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-clay-soft/60 px-2.5 py-1.5 text-[8.5px] leading-relaxed text-clay">
                          <Info size={10} className="mt-0.5 shrink-0" /> {product.revisionNote}
                        </div>
                      ) : product.status === "PENDING_REVIEW" ? (
                        <p className="mt-2 text-[8.5px] leading-relaxed text-[#8a6a24]">
                          Antrean moderasi · estimasi review &lt; 30 menit
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line/60 pt-3 sm:block sm:border-t-0 sm:pt-0 sm:text-right">
                      <p className="text-[14px] font-bold">{formatIDR(product.price)}</p>
                      <div className="mt-1.5 flex gap-1.5 sm:justify-end">
                        {product.status === "NEEDS_REVISION" ? (
                          <Link href={`/jual/baru?dari=${product.id}`} className="btn btn-ink btn-sm h-8 text-[10px]">
                            Perbaiki
                          </Link>
                        ) : null}
                        <Link href={`/produk/${product.id}`} className="btn btn-outline btn-sm h-8 px-2.5">
                          <ArrowUpRight size={12} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              className="mt-4"
              icon={<Package size={22} />}
              title="Belum ada listing di tab ini."
              description="Barang yang kamu pasang akan muncul di sini beserta status moderasinya."
              action={
                <Link href="/jual/baru" className="btn btn-ink">
                  <Plus size={14} /> Pasang barang pertama
                </Link>
              }
            />
          )}

          <div className="mt-4 rounded-[22px] border border-line/60 bg-paper/40 p-4">
            <div className="flex items-start gap-2.5">
              <Sparkles size={15} className="mt-0.5 shrink-0 text-clay" />
              <div>
                <p className="text-[10.5px] font-semibold">Tips untuk listing yang cepat laku</p>
                <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
                  Gunakan 3–5 foto dengan cahaya alami, tulis minus dengan jujur, dan cantumkan
                  kelengkapan. Listing yang jujur punya peluang sengketa 40% lebih rendah.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Side rail */}
        <aside className="space-y-3.5">
          <div className="rounded-[24px] border border-line/70 bg-paper p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Dompet</p>
              <Link href="/dompet" className="text-[9px] font-semibold underline underline-offset-4">
                Buka
              </Link>
            </div>
            <p className="mt-3 text-[9px] uppercase tracking-[0.1em] text-muted">Siap ditarik</p>
            <p className="mt-1 text-[28px] font-bold tracking-[-0.05em]">{formatIDR(wallet.available)}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-cream/70 p-3">
                <p className="text-[8px] uppercase tracking-[0.1em] text-muted">Di escrow</p>
                <p className="mt-1 text-[12px] font-bold">{formatIDR(wallet.escrow)}</p>
              </div>
              <div className="rounded-xl bg-cream/70 p-3">
                <p className="text-[8px] uppercase tracking-[0.1em] text-muted">Ditahan</p>
                <p className="mt-1 text-[12px] font-bold">{formatIDR(wallet.hold)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-line/70 bg-paper/65 p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow flex items-center gap-1.5"><BarChart3 size={11} /> Performa 7 hari</p>
              <span className="flex items-center gap-0.5 text-[8.5px] font-semibold text-olive">
                <TrendingUp size={10} /> 12%
              </span>
            </div>
            <div className="mt-5 flex h-24 items-end gap-2">
              {CHART.map((value, index) => (
                <div key={DAYS[index]} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className={cn("w-full rounded-t-md", index === CHART.length - 2 ? "bg-ink" : "bg-sand")}
                      style={{ height: `${value}%` }}
                    />
                  </div>
                  <span className="text-[7.5px] text-muted">{DAYS[index]}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 border-t border-line/60 pt-3 text-[9px] text-muted">
              284 kunjungan listing · 31 penyimpanan baru
            </p>
          </div>

          <div className="rounded-[24px] border border-line/70 bg-paper/65 p-5">
            <p className="eyebrow">Aktivitas terakhir</p>
            <div className="mt-3 space-y-3">
              {wallet.transactions.slice(0, 3).map((tx) => (
                <div key={tx.id} className="flex items-start gap-2.5">
                  <span className={cn("mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full", tx.amount > 0 ? "bg-olive-soft text-olive" : "bg-cream text-muted")}>
                    {tx.amount > 0 ? <Check size={9} strokeWidth={3} /> : <ChevronRight size={9} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[9.5px] font-medium">{tx.title}</p>
                    <p className="mt-0.5 text-[8px] text-muted">{relativeTime(tx.at)}</p>
                  </div>
                  <p className={cn("shrink-0 text-[9px] font-bold", tx.amount > 0 ? "text-olive" : "text-ink")}>
                    {tx.amount > 0 ? "+" : ""}{formatIDR(tx.amount)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] bg-butter/55 p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8a6a24]">Standar pengiriman</p>
            <p className="mt-2 text-[19px] font-serif leading-tight">Kirim maksimal 2 × 24 jam setelah dibayar.</p>
            <p className="mt-2 text-[9px] leading-relaxed text-muted">
              Keterlambatan berulang dapat menurunkan prioritas listing. Kabari pembeli lewat chat jika
              butuh waktu tambahan.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
