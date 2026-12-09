"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Check,
  ChevronRight,
  Clock3,
  Landmark,
  LockKeyhole,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { PAYOUT_STATUS_META } from "@/lib/catalog";
import { cn, formatDateTime, formatIDR, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { Avatar, EmptyState, StatusPill } from "@/components/ui";
import type { Payout, PayoutStatus } from "@/lib/types";

type Tab = "action" | "maker" | "checker" | "completed" | "all";
type Action = "maker" | "checker" | "complete" | "fail";

const TABS: { id: Tab; label: string }[] = [
  { id: "action", label: "Perlu tindakan" },
  { id: "maker", label: "Menunggu maker" },
  { id: "checker", label: "Menunggu checker" },
  { id: "completed", label: "Selesai" },
  { id: "all", label: "Semua" },
];

const ACTION_COPY: Record<Action, { title: string; description: string; cta: string; tone: string }> = {
  maker: {
    title: "Setujui sebagai maker?",
    description: "Kamu memeriksa rekening dan asal dana. Nominal di atas ambang akan diteruskan ke checker.",
    cta: "Setujui payout",
    tone: "btn-ink",
  },
  checker: {
    title: "Setujui sebagai checker?",
    description: "Kamu adalah persetujuan kedua. Pastikan nominal, rekening, dan dasar maker sudah benar.",
    cta: "Setujui sebagai checker",
    tone: "btn-ink",
  },
  complete: {
    title: "Tandai transfer selesai?",
    description: "Dana dianggap sudah dikirim ke rekening penjual. Mutasi dompet akan diperbarui.",
    cta: "Tandai selesai",
    tone: "btn-ink",
  },
  fail: {
    title: "Tandai payout gagal?",
    description: "Dana dikembalikan ke saldo siap tarik penjual. Gunakan bila rekening bermasalah atau transfer ditolak bank.",
    cta: "Tandai gagal & kembalikan",
    tone: "btn-clay",
  },
};

const ACTIVE: PayoutStatus[] = ["PENDING_MAKER", "PENDING_CHECKER", "PROCESSING"];

function stageOf(payout: Payout) {
  const current =
    payout.status === "PENDING_MAKER" ? 0 : payout.status === "PENDING_CHECKER" ? 1 : payout.status === "PROCESSING" ? 2 : 3;
  return current;
}

export default function PayoutPage() {
  const payouts = useAppStore((s) => s.payouts);
  const settings = useAppStore((s) => s.settings);
  const decidePayout = useAppStore((s) => s.decidePayout);
  const [tab, setTab] = useState<Tab>("action");
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState<{ payout: Payout; action: Action } | null>(null);

  const pendingMaker = payouts.filter((p) => p.status === "PENDING_MAKER");
  const pendingChecker = payouts.filter((p) => p.status === "PENDING_CHECKER");
  const processing = payouts.filter((p) => p.status === "PROCESSING");
  const completed = payouts.filter((p) => p.status === "COMPLETED");

  const filtered = useMemo(() => {
    const base =
      tab === "action"
        ? payouts.filter((p) => ACTIVE.includes(p.status))
        : tab === "maker"
          ? pendingMaker
          : tab === "checker"
            ? pendingChecker
            : tab === "completed"
              ? completed
              : payouts;
    const q = query.trim().toLowerCase();
    return [...base]
      .filter((p) => !q || p.sellerName.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.bankMasked.toLowerCase().includes(q))
      .sort((a, b) => new Date(a.requestedAt).getTime() - new Date(b.requestedAt).getTime());
  }, [completed, payouts, pendingChecker, pendingMaker, query, tab]);

  const activeTotal = [...pendingMaker, ...pendingChecker, ...processing].reduce((sum, p) => sum + p.amount, 0);
  const makerTotal = pendingMaker.reduce((sum, p) => sum + p.amount, 0);
  const completedTotal = completed.reduce((sum, p) => sum + p.amount, 0);

  function runAction() {
    if (!target) return;
    const { payout, action } = target;
    decidePayout(payout.id, action);
    setTarget(null);
    if (action === "fail") {
      toast("Payout ditandai gagal", { description: "Dana dikembalikan ke saldo penjual.", tone: "info" });
      return;
    }
    if (action === "complete") {
      toast("Payout selesai", { description: `${formatIDR(payout.amount)} ditandai sudah ditransfer.`, tone: "success" });
      return;
    }
    if (action === "maker" && payout.amount > settings.payoutThreshold) {
      toast("Diajukan ke checker", { description: "Nominal melewati ambang, butuh persetujuan kedua.", tone: "info" });
      return;
    }
    toast(action === "checker" ? "Checker menyetujui payout" : "Maker menyetujui payout", {
      description: "Payout masuk tahap transfer.",
      tone: "success",
    });
  }

  return (
    <div className="space-y-4">
      <AdminPageHeader
        kicker="Keuangan · maker-checker"
        title={
          <>
            Dana keluar,
            <br />
            <span className="italic">dengan dua mata.</span>
          </>
        }
        description="Setiap pencairan diperiksa maker, lalu checker untuk nominal besar. Tidak ada satu orang yang bisa menggerakkan dana sendirian."
        action={
          <span className="flex items-center gap-1.5 rounded-full border border-line bg-paper/60 px-3 py-2 text-[8.5px] font-medium text-muted">
            <LockKeyhole size={11} /> Ambang checker <b className="text-ink">{formatIDR(settings.payoutThreshold)}</b>
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Menunggu maker", value: pendingMaker.length, amount: makerTotal, icon: Clock3, tone: "bg-butter text-[#8a6a24]" },
          { label: "Menunggu checker", value: pendingChecker.length, amount: pendingChecker.reduce((sum, p) => sum + p.amount, 0), icon: LockKeyhole, tone: "bg-clay-soft text-clay" },
          { label: "Sedang ditransfer", value: processing.length, amount: processing.reduce((sum, p) => sum + p.amount, 0), icon: Banknote, tone: "bg-[#e4e9ee] text-[#45616f]" },
          { label: "Selesai", value: completed.length, amount: completedTotal, icon: Check, tone: "bg-olive-soft text-olive" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[18px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <span className={cn("grid h-7 w-7 place-items-center rounded-full", stat.tone)}><stat.icon size={12} /></span>
              <span className="text-[8px] text-muted">{stat.value} payout</span>
            </div>
            <p className="mt-3 text-[17px] font-bold tracking-[-0.04em]">{formatIDR(stat.amount)}</p>
            <p className="mt-0.5 text-[8.5px] text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-[18px] border border-line/70 bg-paper p-3.5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cream"><ShieldCheck size={14} className="text-muted" /></span>
          <div>
            <p className="text-[9.5px] font-bold">Maker-checker aktif</p>
            <p className="mt-0.5 text-[8px] leading-relaxed text-muted">
              Kamu bertindak sebagai <b className="text-ink">Citra Halim (maker)</b>. Checker: <b className="text-ink">Arif Santoso</b>.
              Total dana dalam proses saat ini <b className="text-ink">{formatIDR(activeTotal)}</b>.
            </p>
          </div>
        </div>
        <Link href="/admin/ledger" className="inline-flex shrink-0 items-center gap-1 text-[8.5px] font-semibold underline underline-offset-2">
          Rekonsiliasi ledger <ArrowUpRight size={10} />
        </Link>
      </div>

      <div className="overflow-hidden rounded-[22px] border border-line/70 bg-paper">
        <div className="flex flex-col gap-3 border-b border-line/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {TABS.map((item) => {
              const count =
                item.id === "action"
                  ? pendingMaker.length + pendingChecker.length + processing.length
                  : item.id === "maker"
                    ? pendingMaker.length
                    : item.id === "checker"
                      ? pendingChecker.length
                      : item.id === "completed"
                        ? completed.length
                        : payouts.length;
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
          <label className="relative w-full sm:max-w-52">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari penjual, bank, ID…"
              className="field h-8 rounded-full pl-8 text-[9.5px]"
            />
          </label>
        </div>

        {filtered.length > 0 ? (
          <div className="divide-y divide-line/60">
            {filtered.map((payout) => {
              const meta = PAYOUT_STATUS_META[payout.status];
              const stage = stageOf(payout);
              return (
                <div key={payout.id} className="flex flex-col gap-3 px-4 py-4 transition hover:bg-cream/25 xl:flex-row xl:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <Avatar name={payout.sellerName} tone={payout.fromUser ? "#b4512f" : "#5f6c51"} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[11px] font-bold">{payout.sellerName}</p>
                        {payout.fromUser ? <span className="rounded-full bg-clay-soft px-1.5 py-0.5 text-[6.5px] font-bold text-clay">pengguna demo</span> : null}
                        <StatusPill label={meta.label} tone={meta.tone} dot={meta.dot} className="px-1.5 py-0.5 text-[7px]" />
                      </div>
                      <p className="mt-0.5 text-[8.5px] text-muted">
                        Diminta {relativeTime(payout.requestedAt)} · {payout.bankMasked}
                      </p>
                      {payout.risk ? (
                        <p className="mt-1 flex items-start gap-1.5 text-[7.5px] leading-relaxed text-[#8a6a24]">
                          <AlertTriangle size={9} className="mt-0.5 shrink-0" /> {payout.risk}
                        </p>
                      ) : null}

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {["Maker", "Checker", "Transfer"].map((label, index) => (
                          <span key={label} className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                "flex items-center gap-1 rounded-full px-2 py-0.5 text-[6.5px] font-bold",
                                stage > index
                                  ? "bg-olive-soft text-olive"
                                  : stage === index
                                    ? "bg-ink text-paper"
                                    : "bg-cream text-muted",
                              )}
                            >
                              {stage > index ? <Check size={7} strokeWidth={3} /> : null} {label}
                            </span>
                            {index < 2 ? <span className="h-px w-3 bg-line" /> : null}
                          </span>
                        ))}
                        {payout.maker ? <span className="ml-1 text-[7px] text-muted">maker {payout.maker}</span> : null}
                        {payout.checker ? <span className="text-[7px] text-muted">· checker {payout.checker}</span> : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-line/50 pt-2.5 xl:w-[340px] xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0">
                    <div className="xl:text-right">
                      <p className="text-[13px] font-bold tracking-[-0.02em]">{formatIDR(payout.amount)}</p>
                      {payout.amount > settings.payoutThreshold ? (
                        <p className="mt-0.5 flex items-center gap-0.5 text-[7px] font-semibold text-clay xl:justify-end">
                          <LockKeyhole size={8} /> di atas ambang
                        </p>
                      ) : (
                        <p className="mt-0.5 text-[7px] text-muted">di bawah ambang</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {payout.status === "PENDING_MAKER" ? (
                        <>
                          <button type="button" onClick={() => setTarget({ payout, action: "fail" })} className="rounded-full border border-line px-2.5 py-1.5 text-[8px] font-semibold text-muted transition hover:border-clay hover:text-clay">
                            Gagal
                          </button>
                          <button type="button" onClick={() => setTarget({ payout, action: "maker" })} className="btn btn-ink btn-sm h-8 px-2.5 text-[8px]">
                            Tinjau <ChevronRight size={10} />
                          </button>
                        </>
                      ) : payout.status === "PENDING_CHECKER" ? (
                        <>
                          <button type="button" onClick={() => setTarget({ payout, action: "fail" })} className="rounded-full border border-line px-2.5 py-1.5 text-[8px] font-semibold text-muted transition hover:border-clay hover:text-clay">
                            Gagal
                          </button>
                          <button type="button" onClick={() => setTarget({ payout, action: "checker" })} className="btn btn-ink btn-sm h-8 px-2.5 text-[8px]">
                            Checker <ChevronRight size={10} />
                          </button>
                        </>
                      ) : payout.status === "PROCESSING" ? (
                        <>
                          <button type="button" onClick={() => setTarget({ payout, action: "fail" })} className="rounded-full border border-line px-2.5 py-1.5 text-[8px] font-semibold text-muted transition hover:border-clay hover:text-clay">
                            Gagal
                          </button>
                          <button type="button" onClick={() => setTarget({ payout, action: "complete" })} className="btn btn-ink btn-sm h-8 px-2.5 text-[8px]">
                            Selesai <Check size={10} />
                          </button>
                        </>
                      ) : (
                        <span className="flex items-center gap-1 text-[7.5px] text-muted">
                          {payout.status === "COMPLETED" ? <><Check size={9} /> {formatDateTime(payout.completedAt ?? payout.requestedAt)}</> : <><X size={9} /> ditutup</>}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            className="m-4"
            icon={<Wallet size={20} />}
            title="Tidak ada payout di tab ini."
            description="Permintaan pencairan dari penjual dan pengguna demo akan muncul di antrean ini."
          />
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-line/60 bg-cream/25 px-4 py-3 text-[8px] text-muted sm:flex-row sm:items-center">
          <span className="flex items-center gap-1.5"><LockKeyhole size={10} /> Maker dan checker tidak boleh orang yang sama.</span>
          <span>Menampilkan {filtered.length} payout</span>
        </div>
      </div>

      {target ? (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[3px]" onClick={() => setTarget(null)} role="presentation">
          <div
            className="w-full max-w-md rounded-[24px] border border-line/70 bg-paper p-5 shadow-[0_30px_90px_-20px_rgba(20,18,14,0.5)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Payout {target.payout.id.toUpperCase()}</p>
                <p className="mt-1 text-[14px] font-bold">{ACTION_COPY[target.action].title}</p>
              </div>
              <button type="button" onClick={() => setTarget(null)} className="grid h-7 w-7 place-items-center rounded-full border border-line text-muted" aria-label="Tutup">
                <X size={12} />
              </button>
            </div>
            <p className="mt-1.5 text-[9px] leading-relaxed text-muted">{ACTION_COPY[target.action].description}</p>

            <div className="mt-3 rounded-xl bg-cream/60 p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10.5px] font-bold">{target.payout.sellerName}</p>
                  <p className="mt-0.5 text-[8px] text-muted">{target.payout.bankMasked} · diminta {relativeTime(target.payout.requestedAt)}</p>
                </div>
                <p className="text-[16px] font-bold tracking-[-0.03em]">{formatIDR(target.payout.amount)}</p>
              </div>
              <div className="mt-2.5 border-t border-line/60 pt-2.5">
                <div className="flex items-center justify-between text-[8px]">
                  <span className="text-muted">Status</span>
                  <span className="font-semibold">{PAYOUT_STATUS_META[target.payout.status].label}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[8px]">
                  <span className="text-muted">Butuh checker</span>
                  <span className="font-semibold">{target.payout.amount > settings.payoutThreshold ? "Ya" : "Tidak"}</span>
                </div>
                {target.payout.maker ? (
                  <div className="mt-1 flex items-center justify-between text-[8px]">
                    <span className="text-muted">Maker</span>
                    <span className="font-semibold">{target.payout.maker}</span>
                  </div>
                ) : null}
              </div>
            </div>

            {target.action === "fail" ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-clay-soft/45 px-3 py-2.5 text-[8px] leading-relaxed text-clay">
                <AlertTriangle size={11} className="mt-0.5 shrink-0" />
                Dana akan dikembalikan ke saldo siap tarik penjual dan mutasi payout ditandai ditahan.
              </div>
            ) : null}

            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setTarget(null)} className="btn btn-outline btn-sm h-8">Batal</button>
              <button type="button" onClick={runAction} className={cn("btn btn-sm h-8", ACTION_COPY[target.action].tone)}>
                {ACTION_COPY[target.action].cta} <ArrowRight size={11} />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
