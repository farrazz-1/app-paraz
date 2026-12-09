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
  Filter,
  LockKeyhole,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DISPUTE_STATUS_META } from "@/lib/catalog";
import { cn, formatIDR, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { Countdown, EmptyState, StatusPill } from "@/components/ui";
import type { DisputeStatus } from "@/lib/types";

type Tab = "action" | "checker" | "done" | "all";

const TABS: { id: Tab; label: string }[] = [
  { id: "action", label: "Perlu tindakan" },
  { id: "checker", label: "Menunggu checker" },
  { id: "done", label: "Selesai" },
  { id: "all", label: "Semua" },
];

const OPEN: DisputeStatus[] = ["OPEN", "RETURN_REQUIRED"];
const DONE: DisputeStatus[] = ["RESOLVED_RELEASE", "RESOLVED_REFUND"];

const PRIORITY_TONE: Record<string, string> = {
  normal: "bg-cream text-muted",
  tinggi: "bg-butter text-[#8a6a24]",
  kritis: "bg-clay text-paper",
};

export default function DisputesPage() {
  const disputes = useAppStore((s) => s.disputes);
  const [tab, setTab] = useState<Tab>("action");
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("semua");

  const open = disputes.filter((d) => OPEN.includes(d.status));
  const pendingChecker = disputes.filter((d) => d.status === "PENDING_CHECKER");
  const done = disputes.filter((d) => DONE.includes(d.status));

  const filtered = useMemo(() => {
    const base =
      tab === "action" ? open : tab === "checker" ? pendingChecker : tab === "done" ? done : disputes;
    const q = query.trim().toLowerCase();
    return [...base]
      .filter((dispute) => {
        if (priority !== "semua" && dispute.priority !== priority) return false;
        if (!q) return true;
        return (
          dispute.code.toLowerCase().includes(q) ||
          dispute.title.toLowerCase().includes(q) ||
          dispute.buyerName.toLowerCase().includes(q) ||
          dispute.sellerName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(a.slaDueAt).getTime() - new Date(b.slaDueAt).getTime());
  }, [disputes, done, open, pendingChecker, priority, query, tab]);

  const frozenAmount = [...open, ...pendingChecker].reduce((sum, d) => sum + d.amount, 0);
  const critical = open.filter((d) => d.priority === "kritis").length;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        kicker="Pusat resolusi · maker-checker"
        title={
          <>
            Sengketa,
            <br />
            <span className="italic">ditangani tenang.</span>
          </>
        }
        description="Dengar kedua pihak, periksa bukti, lalu putuskan. Nominal besar wajib melewati checker sebelum escrow bergerak."
        action={
          <span className="flex items-center gap-1.5 rounded-full border border-line bg-paper/60 px-3 py-2 text-[8.5px] font-medium text-muted">
            <Scale size={11} /> Escrow beku <b className="text-ink">{formatIDR(frozenAmount)}</b>
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Investigasi terbuka", value: open.length, note: "perlu keputusan", icon: AlertTriangle, tone: "bg-butter text-[#8a6a24]" },
          { label: "Menunggu checker", value: pendingChecker.length, note: "keputusan ditahan", icon: Clock3, tone: "bg-clay-soft text-clay" },
          { label: "Prioritas kritis", value: critical, note: "SLA terdekat", icon: Sparkles, tone: "bg-clay-soft text-clay" },
          { label: "Selesai bulan ini", value: done.length, note: "release / refund", icon: Check, tone: "bg-olive-soft text-olive" },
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
        <div className="flex flex-col gap-3 border-b border-line/60 p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {TABS.map((item) => {
              const count =
                item.id === "action" ? open.length : item.id === "checker" ? pendingChecker.length : item.id === "done" ? done.length : disputes.length;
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
            <label className="relative w-full sm:max-w-52">
              <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kode, pembeli, penjual…"
                className="field h-8 rounded-full pl-8 text-[9.5px]"
              />
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="h-8 appearance-none rounded-full border border-line bg-paper px-3 text-[9px] font-medium outline-none"
              aria-label="Filter prioritas"
            >
              <option value="semua">Semua prioritas</option>
              <option value="kritis">Kritis</option>
              <option value="tinggi">Tinggi</option>
              <option value="normal">Normal</option>
            </select>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-muted"><Filter size={12} /></span>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="divide-y divide-line/60">
            {filtered.map((dispute) => {
              const meta = DISPUTE_STATUS_META[dispute.status];
              return (
                <Link
                  key={dispute.id}
                  href={`/admin/sengketa/${dispute.id}`}
                  className="group flex flex-col gap-3 px-4 py-4 transition hover:bg-cream/30 lg:flex-row lg:items-center"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image src={dispute.image} alt="" fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[7.5px] text-muted">{dispute.code}</span>
                      <span className={cn("rounded-full px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.06em]", PRIORITY_TONE[dispute.priority])}>
                        {dispute.priority}
                      </span>
                      <StatusPill label={meta.label} tone={meta.tone} dot={meta.dot} className="px-1.5 py-0.5 text-[7px]" />
                    </div>
                    <p className="mt-1 truncate text-[11px] font-semibold group-hover:underline">{dispute.title}</p>
                    <p className="mt-0.5 text-[8.5px] text-muted">
                      {dispute.buyerName} <span className="text-muted/60">vs</span> {dispute.sellerName} · {dispute.reason}
                    </p>
                    <p className="mt-1 text-[7.5px] text-muted/80">
                      Dibuka {relativeTime(dispute.openedAt)} · {dispute.evidence.length} bukti · {dispute.chat.length} pesan
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line/50 pt-2.5 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                    <div className="lg:text-right">
                      <p className="text-[11.5px] font-bold">{formatIDR(dispute.amount)}</p>
                      {dispute.status === "PENDING_CHECKER" ? (
                        <span className="mt-1 flex items-center gap-1 text-[7.5px] font-semibold text-clay lg:justify-end">
                          <LockKeyhole size={8} /> menunggu checker
                        </span>
                      ) : DONE.includes(dispute.status) ? (
                        <p className="mt-1 text-[7.5px] text-muted">selesai {relativeTime(dispute.resolvedAt ?? dispute.openedAt)}</p>
                      ) : (
                        <Countdown target={dispute.slaDueAt} compact className="mt-1 text-[8px] font-semibold text-clay" />
                      )}
                    </div>
                    <ChevronRight size={14} className="text-muted transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            className="m-4"
            icon={<ShieldCheck size={20} />}
            title="Antrean bersih."
            description="Tidak ada sengketa yang cocok dengan filter ini. Waktu yang baik untuk memeriksa kebijakan escrow."
          />
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-line/60 bg-cream/25 px-4 py-3 text-[8px] text-muted sm:flex-row sm:items-center">
          <span className="flex items-center gap-1.5"><ShieldCheck size={10} /> Setiap keputusan mengubah escrow dan tercatat permanen di audit log.</span>
          <span>Menampilkan {filtered.length} sengketa</span>
        </div>
      </div>

    </div>
  );
}
