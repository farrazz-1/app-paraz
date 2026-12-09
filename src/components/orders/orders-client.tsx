"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock3,
  Package,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { sellers } from "@/lib/data";
import { ORDER_STATUS_META } from "@/lib/catalog";
import { cn, formatDate, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { Avatar, Countdown, EmptyState, StatusPill } from "@/components/ui";
import type { Order } from "@/lib/types";

type Tab = "semua" | "aktif" | "selesai" | "sengketa";

const TABS: { id: Tab; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "aktif", label: "Berjalan" },
  { id: "selesai", label: "Selesai" },
  { id: "sengketa", label: "Sengketa" },
];

const ACTIVE_STATUSES: Order["status"][] = [
  "WAITING_PAYMENT",
  "PAID_IN_ESCROW",
  "SHIPPED",
  "DELIVERED",
];

function progressFor(order: Order) {
  if (order.status === "WAITING_PAYMENT") return { value: 12, label: "Menunggu pembayaran" };
  if (order.status === "PAID_IN_ESCROW") return { value: 30, label: "Sedang disiapkan penjual" };
  if (order.status === "SHIPPED") return { value: 65, label: "Paket dalam perjalanan" };
  if (order.status === "DELIVERED") return { value: 88, label: "Paket tiba · cek barangmu" };
  if (order.status === "DISPUTED") return { value: 72, label: "Sengketa sedang ditinjau" };
  if (order.status === "RETURN_REQUIRED") return { value: 80, label: "Menunggu retur barang" };
  if (order.status === "REFUNDED") return { value: 100, label: "Dana telah dikembalikan" };
  return { value: 100, label: "Pesanan selesai" };
}

export function OrdersClient() {
  const orders = useAppStore((s) => s.orders);
  const [tab, setTab] = useState<Tab>("semua");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (tab === "aktif" && !ACTIVE_STATUSES.includes(order.status)) return false;
      if (tab === "selesai" && !["COMPLETED", "REFUNDED", "CANCELLED"].includes(order.status)) return false;
      if (tab === "sengketa" && !["DISPUTED", "RETURN_REQUIRED", "RETURN_IN_TRANSIT"].includes(order.status)) return false;
      if (!q) return true;
      return (
        order.code.toLowerCase().includes(q) ||
        order.items.some((item) => item.title.toLowerCase().includes(q))
      );
    });
  }, [orders, query, tab]);

  const activeCount = orders.filter((order) => ACTIVE_STATUSES.includes(order.status)).length;
  const escrowTotal = orders
    .filter((order) => order.escrowStatus === "HELD" || order.escrowStatus === "FROZEN")
    .reduce((sum, order) => sum + order.total, 0);
  const completedTotal = orders
    .filter((order) => order.status === "COMPLETED")
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="container-x pb-24 pt-6 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-7">
        <div>
          <p className="eyebrow flex items-center gap-1.5">
            <ShieldCheck size={11} className="text-olive" /> Semua transaksi dilindungi escrow
          </p>
          <h1 className="display mt-3 text-[46px] sm:text-[62px]">Pesananmu.</h1>
        </div>
        <div className="flex items-center gap-4 text-[10px] text-muted">
          <span>
            <b className="text-ink">{activeCount}</b> berjalan
          </span>
          <span className="h-3 w-px bg-line" />
          <span>
            <b className="text-ink">{formatIDR(escrowTotal)}</b> di escrow
          </span>
        </div>
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
        {[
          { label: "Pesanan berjalan", value: String(activeCount), note: "termasuk yang menunggu dikirim", icon: Package },
          { label: "Dana di escrow", value: formatIDR(escrowTotal), note: "aman sampai kamu konfirmasi", icon: ShieldCheck },
          { label: "Total belanja selesai", value: formatIDR(completedTotal), note: "transaksi yang sudah tuntas", icon: Check },
        ].map((stat) => (
          <div key={stat.label} className="flex items-center gap-3.5 rounded-[22px] border border-line/60 bg-paper/50 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream">
              <stat.icon size={16} className="text-muted" strokeWidth={1.6} />
            </span>
            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-[0.1em] text-muted">{stat.label}</p>
              <p className="mt-0.5 truncate text-[16px] font-bold tracking-[-0.03em]">{stat.value}</p>
              <p className="mt-0.5 text-[8.5px] text-muted">{stat.note}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-7 flex flex-col gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {TABS.map((item) => {
            const count =
              item.id === "semua"
                ? orders.length
                : item.id === "aktif"
                  ? activeCount
                  : item.id === "selesai"
                    ? orders.filter((o) => ["COMPLETED", "REFUNDED", "CANCELLED"].includes(o.status)).length
                    : orders.filter((o) => ["DISPUTED", "RETURN_REQUIRED", "RETURN_IN_TRANSIT"].includes(o.status)).length;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn("chip shrink-0", tab === item.id && "chip-active")}
              >
                {item.label}
                <span className={cn("text-[8.5px]", tab === item.id ? "text-paper/50" : "text-muted/70")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <label className="relative block sm:w-60">
          <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode atau barang…"
            className="field h-9 rounded-full pl-9 text-[11px]"
            aria-label="Cari pesanan"
          />
        </label>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-5 space-y-3.5">
          {filtered.map((order) => {
            const seller = sellers.find((s) => s.id === order.sellerId);
            const meta = ORDER_STATUS_META[order.status];
            const progress = progressFor(order);
            const isActive = ACTIVE_STATUSES.includes(order.status);
            return (
              <article
                key={order.id}
                className="group overflow-hidden rounded-[26px] border border-line/70 bg-paper/70 transition hover:border-ink/25"
              >
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={seller?.name ?? "Penjual"} tone={seller?.tone} size="xs" />
                    <div>
                      <p className="text-[10.5px] font-bold">{seller?.name ?? "Penjual"}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[8.5px] text-muted">
                        <span className="font-mono">{order.code}</span>
                        <span className="h-2 w-px bg-line" />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>
                  <StatusPill label={meta.label} tone={meta.tone} dot={meta.dot} />
                </header>

                <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                  <Link href={`/pesanan/${order.id}`} className="flex min-w-0 flex-1 gap-3.5">
                    <div className="relative h-[74px] w-[66px] shrink-0 overflow-hidden rounded-2xl bg-sand">
                      {order.items[0] ? (
                        <Image src={order.items[0].image} alt="" fill sizes="66px" className="object-cover" />
                      ) : null}
                      {order.items.length > 1 ? (
                        <span className="absolute bottom-1 right-1 rounded-full bg-ink/75 px-1.5 py-0.5 text-[7px] font-bold text-paper">
                          +{order.items.length - 1}
                        </span>
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold">{order.items[0]?.title}</p>
                      <p className="mt-1 text-[9.5px] text-muted">
                        {order.items.length} barang · {order.courier}
                      </p>
                      <p className="mt-2 flex items-center gap-1.5 text-[9.5px] font-medium text-ink/70">
                        <span className="h-1.5 w-1.5 rounded-full bg-olive" />
                        {progress.label}
                      </p>
                      {isActive ? (
                        <div className="mt-2 h-1 w-full max-w-[180px] overflow-hidden rounded-full bg-line/50">
                          <div className="h-full rounded-full bg-olive transition-all" style={{ width: `${progress.value}%` }} />
                        </div>
                      ) : null}
                    </div>
                  </Link>

                  <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line/50 pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                    <div className="sm:text-right">
                      <p className="text-[8.5px] text-muted">Total</p>
                      <p className="mt-0.5 text-[15px] font-bold tracking-[-0.03em]">{formatIDR(order.total)}</p>
                      {order.status === "DELIVERED" && order.autoCompleteAt ? (
                        <Countdown target={order.autoCompleteAt} compact className="mt-1 text-[8.5px] text-[#8a6a24]" />
                      ) : null}
                    </div>
                    <Link href={`/pesanan/${order.id}`} className="btn btn-outline btn-sm h-9">
                      Detail <ChevronRight size={12} />
                    </Link>
                  </div>
                </div>

                {order.status === "DELIVERED" ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-olive/20 bg-olive-soft/40 px-4 py-3 sm:px-5">
                    <p className="flex items-center gap-1.5 text-[9.5px] font-medium text-olive">
                      <Truck size={12} /> Paket sudah tiba. Konfirmasi atau ajukan komplain sebelum auto-selesai.
                    </p>
                    <Link href={`/pesanan/${order.id}`} className="text-[9.5px] font-bold underline underline-offset-4">
                      Cek pesanan <ArrowRight size={11} />
                    </Link>
                  </div>
                ) : order.status === "PAID_IN_ESCROW" ? (
                  <div className="flex items-center gap-1.5 border-t border-line/60 bg-cream/40 px-4 py-2.5 text-[8.5px] text-muted sm:px-5">
                    <Clock3 size={11} /> Dana ditahan · penjual punya waktu 2 × 24 jam untuk mengirim
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          className="mt-6"
          icon={<Package size={22} />}
          title={query ? "Pesanan tidak ditemukan." : "Belum ada pesanan di tab ini."}
          description={
            query
              ? "Coba kata kunci lain atau lihat semua pesanan."
              : "Transaksi yang kamu lakukan akan tercatat di sini, lengkap dengan status escrow."
          }
          action={
            <Link href={tab === "semua" ? "/jelajah" : "#"} onClick={() => setTab("semua")} className="btn btn-ink">
              {tab === "semua" ? "Mulai jelajah" : "Lihat semua pesanan"} <ArrowUpRight size={14} />
            </Link>
          }
        />
      )}

      <div className="mt-8 flex flex-col justify-between gap-3 rounded-[22px] border border-line/60 bg-paper/40 px-5 py-4 sm:flex-row sm:items-center">
        <p className="text-[10.5px] leading-relaxed text-muted">
          Butuh bantuan dengan pesanan tertentu? Tim CS kami siap membantu setiap hari, 08.00–21.00 WIB.
        </p>
        <Link href="/chat" className="text-[10px] font-semibold underline underline-offset-4">
          Hubungi dukungan
        </Link>
      </div>
    </div>
  );
}
