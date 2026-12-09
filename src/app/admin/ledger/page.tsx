"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Landmark,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
} from "lucide-react";
import { cn, formatDateTime, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { EmptyState } from "@/components/ui";

type Tab = "all" | "MATCHED" | "PENDING" | "FLAGGED";

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "MATCHED", label: "Cocok" },
  { id: "PENDING", label: "Menunggu" },
  { id: "FLAGGED", label: "Ditandai" },
];

const STATUS_META = {
  MATCHED: { label: "Cocok", tone: "bg-olive-soft text-olive", dot: "bg-olive" },
  PENDING: { label: "Menunggu", tone: "bg-butter text-[#8a6a24]", dot: "bg-[#b98527]" },
  FLAGGED: { label: "Ditandai", tone: "bg-clay-soft text-clay", dot: "bg-clay" },
} as const;

export default function LedgerPage() {
  const ledger = useAppStore((s) => s.ledger);
  const markLedgerMatched = useAppStore((s) => s.markLedgerMatched);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ledger.filter((entry) => {
      if (tab !== "all" && entry.status !== tab) return false;
      if (!q) return true;
      return (
        entry.ref.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.debit.toLowerCase().includes(q) ||
        entry.credit.toLowerCase().includes(q)
      );
    });
  }, [ledger, query, tab]);

  const matched = ledger.filter((l) => l.status === "MATCHED");
  const pending = ledger.filter((l) => l.status === "PENDING");
  const flagged = ledger.filter((l) => l.status === "FLAGGED");
  const sum = (list: typeof ledger) => list.reduce((total, entry) => total + entry.amount, 0);

  const accounts = useMemo(() => {
    const map = new Map<string, number>();
    ledger.forEach((entry) => {
      map.set(entry.debit, (map.get(entry.debit) ?? 0) + entry.amount);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
  }, [ledger]);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        kicker="Keuangan · buku besar"
        title={
          <>
            Setiap rupiah,
            <br />
            <span className="italic">punya jejak.</span>
          </>
        }
        description="Cocokkan mutasi gateway, escrow, dan disbursement. Entri yang tidak cocok harus diselesaikan sebelum tutup buku harian."
        action={
          <Link href="/admin/payout" className="btn btn-outline btn-sm h-9">
            Antrean payout <ArrowUpRight size={12} />
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Entri cocok", value: String(matched.length), amount: sum(matched), icon: Check, tone: "bg-olive-soft text-olive" },
          { label: "Menunggu", value: String(pending.length), amount: sum(pending), icon: Clock3, tone: "bg-butter text-[#8a6a24]" },
          { label: "Ditandai", value: String(flagged.length), amount: sum(flagged), icon: AlertTriangle, tone: "bg-clay-soft text-clay" },
          { label: "Total nilai buku", value: String(ledger.length), amount: sum(ledger), icon: Landmark, tone: "bg-cream text-muted" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[18px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <span className={cn("grid h-7 w-7 place-items-center rounded-full", stat.tone)}><stat.icon size={12} /></span>
              <span className="text-[8px] text-muted">{stat.value} entri</span>
            </div>
            <p className="mt-3 text-[17px] font-bold tracking-[-0.04em]">{formatIDR(stat.amount)}</p>
            <p className="mt-0.5 text-[8.5px] text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {accounts.map(([name, amount]) => (
          <div key={name} className="flex items-center gap-2.5 rounded-[16px] border border-line/60 bg-paper/55 px-3.5 py-3">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cream"><Scale size={11} className="text-muted" /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[8px] text-muted">Debit terbanyak</p>
              <p className="truncate text-[9.5px] font-semibold">{name}</p>
            </div>
            <p className="shrink-0 text-[9.5px] font-bold">{formatIDR(amount)}</p>
          </div>
        ))}
      </div>

      {flagged.length > 0 ? (
        <div className="flex flex-col justify-between gap-3 rounded-[18px] border border-clay/25 bg-clay-soft/35 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={15} className="mt-0.5 shrink-0 text-clay" />
            <div>
              <p className="text-[9.5px] font-bold text-clay">{flagged.length} entri perlu diselesaikan</p>
              <p className="mt-0.5 text-[8px] leading-relaxed text-ink/60">
                {flagged[0].description} · {formatIDR(flagged[0].amount)}. Cocokkan dengan mutasi gateway sebelum menutup buku.
              </p>
            </div>
          </div>
          <button type="button" onClick={() => setTab("FLAGGED")} className="btn btn-outline btn-sm h-8 shrink-0 text-[8px]">
            Lihat entri <ArrowRight size={10} />
          </button>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[22px] border border-line/70 bg-paper">
        <div className="flex flex-col gap-3 border-b border-line/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {TABS.map((item) => {
              const count =
                item.id === "all" ? ledger.length : item.id === "MATCHED" ? matched.length : item.id === "PENDING" ? pending.length : flagged.length;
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
            <label className="relative w-full sm:max-w-56">
              <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari referensi atau akun…"
                className="field h-8 rounded-full pl-8 text-[9.5px]"
              />
            </label>
            <button
              type="button"
              onClick={() => toast("Rekonsiliasi otomatis dijalankan", { description: "3 mutasi gateway diperiksa · tidak ada selisih baru.", tone: "info" })}
              className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-[8.5px] font-semibold text-muted transition hover:border-ink hover:text-ink"
            >
              <RefreshCw size={11} /> Sinkronkan
            </button>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-line/60 bg-cream/30 text-[7.5px] uppercase tracking-[0.1em] text-muted">
                  <th className="px-4 py-2.5 font-bold">Waktu</th>
                  <th className="px-4 py-2.5 font-bold">Referensi</th>
                  <th className="px-4 py-2.5 font-bold">Deskripsi</th>
                  <th className="px-4 py-2.5 font-bold">Debit</th>
                  <th className="px-4 py-2.5 font-bold">Kredit</th>
                  <th className="px-4 py-2.5 text-right font-bold">Nominal</th>
                  <th className="px-4 py-2.5 font-bold">Status</th>
                  <th className="px-4 py-2.5 text-right font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/50">
                {filtered.map((entry) => {
                  const meta = STATUS_META[entry.status];
                  return (
                    <tr key={entry.id} className="text-[8.5px] transition hover:bg-cream/25">
                      <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDateTime(entry.at)}</td>
                      <td className="px-4 py-3 font-mono text-[8px]">{entry.ref}</td>
                      <td className="max-w-[240px] px-4 py-3">
                        <p className="truncate font-medium">{entry.description}</p>
                      </td>
                      <td className="px-4 py-3 text-muted">{entry.debit}</td>
                      <td className="px-4 py-3 text-muted">{entry.credit}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-bold">{formatIDR(entry.amount)}</td>
                      <td className="px-4 py-3">
                        <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1 text-[7px] font-bold", meta.tone)}>
                          <span className={cn("h-1 w-1 rounded-full", meta.dot)} /> {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {entry.status === "MATCHED" ? (
                          <span className="inline-flex items-center gap-1 text-[7px] font-semibold text-olive"><Check size={9} /> cocok</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              markLedgerMatched(entry.id);
                              toast("Entri ditandai cocok", { description: `${entry.ref} · tercatat di audit log.`, tone: "success" });
                            }}
                            className="rounded-full border border-line px-2.5 py-1 text-[7.5px] font-semibold text-muted transition hover:border-ink hover:text-ink"
                          >
                            Tandai cocok
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState className="m-4" icon={<Landmark size={20} />} title="Tidak ada entri." description="Coba kata kunci lain atau pilih tab status yang berbeda." />
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-line/60 bg-cream/25 px-4 py-3 text-[8px] text-muted sm:flex-row sm:items-center">
          <span className="flex items-center gap-1.5"><ShieldCheck size={10} /> Buku besar immutable · koreksi dilakukan lewat entri balik, bukan edit.</span>
          <span>Menampilkan {filtered.length} dari {ledger.length} entri</span>
        </div>
      </div>

    </div>
  );
}
