"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock3,
  Eye,
  Filter,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { sellers } from "@/lib/data";
import { CATEGORY_NAME, CONDITION_META, PRODUCT_STATUS_META } from "@/lib/catalog";
import { cn, formatIDR, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { EmptyState, StatusPill } from "@/components/ui";
import type { ProductStatus } from "@/lib/types";

type Tab = "queue" | "revision" | "approved" | "all";

const TABS: { id: Tab; label: string }[] = [
  { id: "queue", label: "Antrean review" },
  { id: "revision", label: "Perlu revisi" },
  { id: "approved", label: "Disetujui" },
  { id: "all", label: "Semua listing" },
];

function slaInfo(createdAt: string) {
  const minutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60_000);
  const remaining = 30 - minutes;
  return {
    minutes,
    remaining,
    overdue: remaining < 0,
    label:
      remaining >= 0
        ? `${remaining} mnt tersisa`
        : `Lewat ${Math.abs(remaining)} mnt`,
  };
}

export default function ModerationListPage() {
  const products = useAppStore((s) => s.products);
  const claims = useAppStore((s) => s.claims);
  const claimListing = useAppStore((s) => s.claimListing);
  const [tab, setTab] = useState<Tab>("queue");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("semua");

  const pending = products.filter((p) => p.status === "PENDING_REVIEW");
  const revision = products.filter((p) => p.status === "NEEDS_REVISION" || p.status === "REJECTED");
  const approved = products.filter((p) => p.status === "ACTIVE");

  const filtered = useMemo(() => {
    const base =
      tab === "queue"
        ? pending
        : tab === "revision"
          ? revision
          : tab === "approved"
            ? approved
            : products;
    const q = query.trim().toLowerCase();
    return base.filter((product) => {
      if (category !== "semua" && product.category !== category) return false;
      if (!q) return true;
      return (
        product.title.toLowerCase().includes(q) ||
        product.id.toLowerCase().includes(q) ||
        (sellers.find((s) => s.id === product.sellerId)?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [approved, category, pending, products, query, revision, tab]);

  const avgAge = pending.length
    ? Math.round(pending.reduce((sum, p) => sum + (Date.now() - new Date(p.createdAt).getTime()) / 60_000, 0) / pending.length)
    : 0;
  const overdue = pending.filter((p) => slaInfo(p.createdAt).overdue).length;

  function claim(id: string) {
    claimListing(id);
    toast("Lease review diambil", { description: "Kamu punya 15 menit untuk menyelesaikan review ini.", tone: "success" });
  }

  return (
    <div className="space-y-4">
      <AdminPageHeader
        kicker="Antrean pre-moderation"
        title={
          <>
            Review sebelum
            <br />
            <span className="italic">tayang.</span>
          </>
        }
        description="Periksa foto, kondisi, minus, harga, dan indikasi kontak di luar platform. Setiap keputusan tercatat di audit log."
        action={
          <div className="flex gap-2">
            <span className="rounded-full border border-line bg-paper/60 px-3 py-2 text-[8.5px] font-medium text-muted">
              SLA <b className="text-ink">30 menit</b>
            </span>
            <span className="rounded-full border border-line bg-paper/60 px-3 py-2 text-[8.5px] font-medium text-muted">
              Shift <b className="text-ink">08.00–16.00</b>
            </span>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Dalam antrean", value: pending.length, note: "listing", icon: Sparkles, tone: "bg-butter text-[#8a6a24]" },
          { label: "Lewat SLA", value: overdue, note: "perlu didahulukan", icon: AlertTriangle, tone: "bg-clay-soft text-clay" },
          { label: "Rata-rata usia", value: `${avgAge} mnt`, note: "antrean saat ini", icon: Clock3, tone: "bg-cream text-muted" },
          { label: "Disetujui hari ini", value: approved.length, note: "total aktif", icon: Check, tone: "bg-olive-soft text-olive" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[18px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <span className={cn("grid h-7 w-7 place-items-center rounded-full", stat.tone)}><stat.icon size={12} /></span>
              <span className="text-[8px] text-muted">{stat.note}</span>
            </div>
            <p className="mt-3 text-[20px] font-bold tracking-[-0.04em]">{stat.value}</p>
            <p className="mt-0.5 text-[8.5px] text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-[22px] border border-line/70 bg-paper">
        <div className="flex flex-col gap-3 border-b border-line/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {TABS.map((item) => {
              const count =
                item.id === "queue" ? pending.length : item.id === "revision" ? revision.length : item.id === "approved" ? approved.length : products.length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[9px] font-semibold transition",
                    tab === item.id ? "bg-ink text-paper" : "text-muted hover:bg-cream hover:text-ink",
                  )}
                >
                  {item.label}
                  <span className={cn("rounded-full px-1.5 text-[7.5px]", tab === item.id ? "bg-paper/15" : "bg-cream")}>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label className="relative w-full sm:max-w-48">
              <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari judul / seller…"
                className="field h-8 rounded-full pl-8 text-[9.5px]"
              />
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-8 appearance-none rounded-full border border-line bg-paper px-3 text-[9px] font-medium outline-none"
              aria-label="Filter kategori"
            >
              <option value="semua">Semua kategori</option>
              {Object.entries(CATEGORY_NAME).map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
            <span className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted"><Filter size={12} /></span>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="divide-y divide-line/60">
            {filtered.map((product) => {
              const seller = sellers.find((s) => s.id === product.sellerId);
              const lease = claims[product.id];
              const sla = slaInfo(product.createdAt);
              const status = PRODUCT_STATUS_META[product.status];
              const condition = CONDITION_META[product.condition];
              return (
                <div key={product.id} className="group p-3.5 transition hover:bg-cream/25 sm:px-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-sand sm:h-[68px] sm:w-[68px]">
                        <Image src={product.images[0]} alt="" fill sizes="68px" className="object-cover" />
                        {product.images.length > 1 ? (
                          <span className="absolute bottom-1 right-1 rounded-full bg-ink/75 px-1 py-0.5 text-[6.5px] font-bold text-paper">+{product.images.length - 1}</span>
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[7.5px] text-muted">{product.id.toUpperCase()}</span>
                          <span className={cn("rounded-full px-1.5 py-0.5 text-[7px] font-bold", condition.tone)}>{condition.short}</span>
                          <span className="rounded-full bg-cream px-1.5 py-0.5 text-[7px] text-muted">v{product.version}</span>
                          <StatusPill label={status.label} tone={status.tone} dot={status.dot} className="px-1.5 py-0.5 text-[7px]" />
                        </div>
                        <Link href={`/admin/moderasi/${product.id}`} className="mt-1 block truncate text-[11px] font-semibold group-hover:underline">
                          {product.title}
                        </Link>
                        <p className="mt-0.5 truncate text-[8.5px] text-muted">
                          {seller?.name ?? "Penjual baru"} · {CATEGORY_NAME[product.category]} · {product.city} · {product.images.length} foto
                        </p>
                        {product.status === "PENDING_REVIEW" ? (
                          <p className={cn("mt-1 flex items-center gap-1 text-[7.5px] font-medium", sla.overdue ? "text-clay" : "text-[#8a6a24]")}>
                            <Clock3 size={9} /> {sla.label} · diajukan {relativeTime(product.createdAt)}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/50 pl-0 pt-2.5 sm:pl-[80px] lg:w-[300px] lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                      <div className="lg:text-right">
                        <p className="text-[11px] font-bold">{formatIDR(product.price)}</p>
                        <p className="mt-0.5 text-[8px] text-muted">{product.views} dilihat · {product.likes} disimpan</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {product.status === "PENDING_REVIEW" && !lease ? (
                          <button
                            type="button"
                            onClick={() => claim(product.id)}
                            className="rounded-full border border-line px-2.5 py-1.5 text-[8px] font-semibold text-muted transition hover:border-ink hover:text-ink"
                          >
                            Ambil
                          </button>
                        ) : lease ? (
                          <span className="rounded-full bg-butter px-2 py-1.5 text-[7.5px] font-bold text-[#8a6a24]">Lease aktif</span>
                        ) : null}
                        <Link
                          href={`/admin/moderasi/${product.id}`}
                          className="btn btn-ink btn-sm h-8 px-3 text-[8.5px]"
                        >
                          Review <ChevronRight size={10} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState className="m-4" title="Antrean bersih." description="Tidak ada listing yang cocok dengan filter ini. Waktu yang baik untuk memeriksa listing aktif." />
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-line/60 bg-cream/25 px-4 py-3 text-[8px] text-muted sm:flex-row sm:items-center">
          <span className="flex items-center gap-1.5"><ShieldCheck size={10} /> Setiap approve/reject tercatat dengan aktor & alasan.</span>
          <span>Menampilkan {filtered.length} listing</span>
        </div>
      </div>

    </div>
  );
}
