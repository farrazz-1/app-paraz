"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Clock3,
  Download,
  LockKeyhole,
  Search,
  ShieldCheck,
  ScrollText,
  UserRound,
} from "lucide-react";
import { cn, formatDateTime, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { Avatar, EmptyState } from "@/components/ui";

type Tab = "all" | "risk" | "config" | "today";

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "risk", label: "Aksi sensitif" },
  { id: "config", label: "Perubahan konfigurasi" },
  { id: "today", label: "Hari ini" },
];

const ACTION_LABEL: Record<string, string> = {
  VIEW_KYC: "Melihat dokumen KYC",
  CLAIM_QUEUE: "Mengambil lease moderasi",
  APPROVE_PAYOUT: "Menyetujui payout",
  APPROVE_PAYOUT_CHECKER: "Checker menyetujui payout",
  SUBMIT_DISPUTE_DECISION: "Mengajukan keputusan sengketa",
  RESOLVE_DISPUTE: "Menyelesaikan sengketa",
  REJECT_DISPUTE_CHECKER: "Checker mengembalikan sengketa",
  APPROVE_DISPUTE_CHECKER: "Checker menyetujui sengketa",
  CHANGE_CONFIG: "Mengubah konfigurasi",
  REJECT_LISTING: "Menolak listing",
  APPROVE_LISTING: "Menyetujui listing",
  REQUEST_REVISION: "Meminta revisi listing",
  SUBMIT_LISTING: "Mengajukan listing",
  APPROVE_KYC: "Menyetujui KYC",
  REJECT_KYC: "Menolak KYC",
  OPEN_DISPUTE: "Membuka sengketa",
  COMPLETE_PAYOUT: "Menyelesaikan payout",
  FAIL_PAYOUT: "Menandai payout gagal",
  RECONCILE_LEDGER: "Rekonsiliasi ledger",
  BAN_USER: "Memblokir pengguna",
  SUSPEND_USER: "Menangguhkan pengguna",
  REACTIVATE_USER: "Mengaktifkan pengguna",
  REQUEST_PAYOUT: "Mengajukan pencairan",
};

const ACTOR_TONE: Record<string, string> = {
  "Citra Halim": "#b4512f",
  "Arif Santoso": "#5f6c51",
  "Bima Kurniawan": "#5c6b73",
  "Dewi Larasati": "#8a6a4f",
};

export default function AuditPage() {
  const auditLogs = useAppStore((s) => s.auditLogs);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const riskCount = auditLogs.filter((log) => log.risk).length;
  const configCount = auditLogs.filter((log) => log.action === "CHANGE_CONFIG").length;
  const todayCount = auditLogs.filter((log) => Date.now() - new Date(log.at).getTime() < 86_400_000).length;
  const actors = new Set(auditLogs.map((log) => log.actor)).size;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (tab === "risk" && !log.risk) return false;
      if (tab === "config" && log.action !== "CHANGE_CONFIG") return false;
      if (tab === "today" && Date.now() - new Date(log.at).getTime() >= 86_400_000) return false;
      if (!q) return true;
      return (
        log.actor.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.detail.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, query, tab]);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        kicker="Sistem · audit trail"
        title={
          <>
            Semua tindakan,
            <br />
            <span className="italic">tidak bisa dihapus.</span>
          </>
        }
        description="Audit log mencatat aktor, target, dan alasan setiap aksi sensitif. Tidak ada edit atau hapus — hanya penambahan."
        action={
          <button
            type="button"
            onClick={() => toast("Ekspor audit disiapkan", { description: "CSV 30 hari terakhir akan dikirim ke email staf.", tone: "info" })}
            className="btn btn-outline btn-sm h-9"
          >
            <Download size={12} /> Ekspor CSV
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Total entri", value: auditLogs.length, note: "tersimpan", icon: ScrollText, tone: "bg-cream text-muted" },
          { label: "Aksi sensitif", value: riskCount, note: "butuh perhatian", icon: ShieldCheck, tone: "bg-clay-soft text-clay" },
          { label: "Hari ini", value: todayCount, note: "24 jam terakhir", icon: Clock3, tone: "bg-butter text-[#8a6a24]" },
          { label: "Staf tercatat", value: actors, note: "aktor unik", icon: UserRound, tone: "bg-olive-soft text-olive" },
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

      <div className="flex items-start gap-2.5 rounded-[18px] border border-line/70 bg-paper px-4 py-3.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cream"><LockKeyhole size={14} className="text-muted" /></span>
        <div>
          <p className="text-[9.5px] font-bold">Immutable by design</p>
          <p className="mt-0.5 text-[8px] leading-relaxed text-muted">
            Log disimpan append-only dengan aktor, waktu, dan target. Koreksi dilakukan dengan entri baru, bukan menimpa riwayat.
            Akses dokumen KYC dan perubahan konfigurasi selalu ditandai sensitif.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[22px] border border-line/70 bg-paper">
        <div className="flex flex-col gap-3 border-b border-line/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {TABS.map((item) => {
              const count = item.id === "all" ? auditLogs.length : item.id === "risk" ? riskCount : item.id === "config" ? configCount : todayCount;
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
          <label className="relative w-full sm:max-w-56">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari aktor, aksi, target…"
              className="field h-8 rounded-full pl-8 text-[9.5px]"
            />
          </label>
        </div>

        {filtered.length > 0 ? (
          <div className="divide-y divide-line/50">
            {filtered.map((log) => (
              <div key={log.id} className={cn("flex flex-col gap-2.5 px-4 py-3.5 transition hover:bg-cream/25 sm:flex-row sm:items-start", log.risk && "bg-clay-soft/15")}>
                <div className="flex w-[150px] shrink-0 items-center gap-2">
                  <Avatar name={log.actor} tone={ACTOR_TONE[log.actor] ?? "#5f6c51"} size="xs" />
                  <div className="min-w-0">
                    <p className="truncate text-[8.5px] font-semibold">{log.actor}</p>
                    <p className="mt-0.5 text-[7px] text-muted">{relativeTime(log.at)}</p>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-cream px-1.5 py-0.5 font-mono text-[6.5px] text-muted">{log.action}</span>
                    {log.risk ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-clay px-1.5 py-0.5 text-[6.5px] font-bold text-paper">
                        <AlertTriangle size={7} /> sensitif
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[9.5px] font-semibold">{ACTION_LABEL[log.action] ?? log.action.replaceAll("_", " ").toLowerCase()}</p>
                  <p className="mt-0.5 text-[8px] text-muted">{log.target}</p>
                  <p className="mt-1 text-[8px] leading-relaxed text-muted/85">{log.detail}</p>
                </div>
                <div className="shrink-0 text-left sm:w-[120px] sm:text-right">
                  <p className="text-[7.5px] text-muted">{formatDateTime(log.at)}</p>
                  <p className="mt-0.5 font-mono text-[6.5px] text-muted/70">{log.id.slice(-8).toUpperCase()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState className="m-4" icon={<ScrollText size={20} />} title="Tidak ada entri." description="Coba kata kunci lain atau pilih tab yang berbeda." />
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-line/60 bg-cream/25 px-4 py-3 text-[8px] text-muted sm:flex-row sm:items-center">
          <span className="flex items-center gap-1.5"><ShieldCheck size={10} /> Retensi 2 tahun · akses dibatasi untuk Super Admin dan auditor.</span>
          <span>Menampilkan {filtered.length} entri</span>
        </div>
      </div>

    </div>
  );
}
