"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  FileImage,
  LockKeyhole,
  MessageCircle,
  RotateCcw,
  Scale,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { DISPUTE_STATUS_META } from "@/lib/catalog";
import { cn, formatDateTime, formatIDR, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { Countdown, Modal, StatusPill } from "@/components/ui";

type Decision = "RELEASE" | "REFUND" | "RETURN_REQUIRED";

const DECISIONS: { id: Decision; label: string; body: string; tone: string }[] = [
  { id: "RELEASE", label: "Lepas dana ke penjual", body: "Barang terbukti sesuai. Escrow diteruskan dan pesanan selesai.", tone: "olive" },
  { id: "REFUND", label: "Refund ke pembeli", body: "Masalah terbukti. Dana kembali ke saldo pembeli, pesanan ditutup.", tone: "ink" },
  { id: "RETURN_REQUIRED", label: "Wajibkan retur barang", body: "Pembeli mengirim balik barang; refund diproses setelah diterima.", tone: "butter" },
];

const PRIORITY_TONE: Record<string, string> = {
  normal: "bg-cream text-muted",
  tinggi: "bg-butter text-[#8a6a24]",
  kritis: "bg-clay text-paper",
};

export function DisputeDetail({ id }: { id: string }) {
  const disputes = useAppStore((s) => s.disputes);
  const orders = useAppStore((s) => s.orders);
  const settings = useAppStore((s) => s.settings);
  const submitDisputeDecision = useAppStore((s) => s.submitDisputeDecision);
  const checkDispute = useAppStore((s) => s.checkDispute);

  const dispute = disputes.find((d) => d.id === id);
  const order = orders.find((o) => o.id === dispute?.orderId);
  const [decision, setDecision] = useState<Decision>("REFUND");
  const [note, setNote] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [checkerOpen, setCheckerOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);

  if (!dispute) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-[24px] border border-line/70 bg-paper px-6 text-center">
        <Scale size={22} className="text-muted" />
        <h2 className="display mt-3 text-[34px]">Sengketa tidak ditemukan.</h2>
        <p className="mt-2 text-[10.5px] text-muted">Data demo mungkin sudah direset.</p>
        <Link href="/admin/sengketa" className="btn btn-ink btn-sm mt-4 h-9">Buka daftar sengketa</Link>
      </div>
    );
  }

  const meta = DISPUTE_STATUS_META[dispute.status];
  const isResolved = ["RESOLVED_RELEASE", "RESOLVED_REFUND"].includes(dispute.status);
  const awaitingChecker = dispute.status === "PENDING_CHECKER";
  const canInvestigate = dispute.status === "OPEN";

  function submitMaker() {
    if (!dispute) return;
    if (note.trim().length < 10) {
      toast("Tulis dasar keputusan minimal 10 karakter", { tone: "error" });
      return;
    }
    submitDisputeDecision(dispute.id, decision, note.trim());
    setConfirmOpen(false);
    toast(
      dispute.checkerRequired ? "Keputusan diajukan ke checker" : "Sengketa diselesaikan",
      {
        description: dispute.checkerRequired
          ? "Escrow tetap beku sampai checker menyetujui keputusanmu."
          : "Escrow dan status pesanan sudah diperbarui.",
        tone: "success",
      },
    );
  }

  function submitChecker(approve: boolean) {
    if (!dispute) return;
    checkDispute(dispute.id, approve);
    setCheckerOpen(false);
    toast(approve ? "Keputusan checker disetujui" : "Dikembalikan ke maker", {
      description: approve
        ? "Escrow dan status pesanan mengikuti keputusan maker."
        : "Maker perlu melakukan investigasi ulang sebelum mengajukan lagi.",
      tone: approve ? "success" : "info",
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[9px] text-muted">
          <Link href="/admin/sengketa" className="transition hover:text-ink">Sengketa</Link>
          <ChevronRight size={10} />
          <span className="font-mono text-ink">{dispute.code}</span>
        </div>
        <Link href="/admin/sengketa" className="inline-flex items-center gap-1.5 text-[9px] font-semibold text-muted hover:text-ink">
          <ArrowLeft size={11} /> Kembali ke daftar
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand sm:h-16 sm:w-16">
            <Image src={dispute.image} alt="" fill sizes="64px" className="object-cover" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-cream px-2 py-0.5 font-mono text-[7.5px] text-muted">{dispute.orderCode}</span>
              <span className={cn("rounded-full px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.06em]", PRIORITY_TONE[dispute.priority])}>
                prioritas {dispute.priority}
              </span>
              <StatusPill label={meta.label} tone={meta.tone} dot={meta.dot} className="px-2 py-0.5 text-[7.5px]" />
            </div>
            <h2 className="mt-1.5 text-[17px] font-bold leading-tight tracking-[-0.03em] sm:text-[20px]">{dispute.title}</h2>
            <p className="mt-1 text-[8.5px] text-muted">
              {dispute.buyerName} <span className="text-muted/60">vs</span> {dispute.sellerName} · dibuka {relativeTime(dispute.openedAt)}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="rounded-xl bg-cream/70 px-3 py-2 text-right">
            <p className="text-[7px] uppercase tracking-[0.1em] text-muted">Nilai sengketa</p>
            <p className="mt-0.5 text-[14px] font-bold tracking-[-0.03em]">{formatIDR(dispute.amount)}</p>
          </div>
          {!isResolved ? (
            <div className="rounded-xl border border-clay/20 bg-clay-soft/45 px-3 py-2 text-right">
              <p className="text-[7px] uppercase tracking-[0.1em] text-clay">SLA tersisa</p>
              <Countdown target={dispute.slaDueAt} compact className="mt-0.5 text-[9px] font-bold text-clay" />
            </div>
          ) : (
            <div className="rounded-xl bg-olive-soft px-3 py-2 text-right">
              <p className="text-[7px] uppercase tracking-[0.1em] text-olive">Selesai</p>
              <p className="mt-0.5 text-[9px] font-bold text-olive">{relativeTime(dispute.resolvedAt ?? dispute.openedAt)}</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_350px]">
        <div className="space-y-4">
          <section className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Alasan komplain</p>
            <p className="mt-2 text-[13px] font-bold tracking-[-0.02em]">{dispute.reason}</p>
            <p className="mt-2 text-[10px] leading-[1.85] text-ink/70">{dispute.description}</p>
            <div className="mt-4 grid gap-2 border-t border-line/60 pt-3 sm:grid-cols-3">
              <div>
                <p className="text-[7px] uppercase tracking-[0.1em] text-muted">Pembeli</p>
                <p className="mt-0.5 text-[9.5px] font-semibold">{dispute.buyerName}</p>
              </div>
              <div>
                <p className="text-[7px] uppercase tracking-[0.1em] text-muted">Penjual</p>
                <p className="mt-0.5 text-[9.5px] font-semibold">{dispute.sellerName}</p>
              </div>
              <div>
                <p className="text-[7px] uppercase tracking-[0.1em] text-muted">Order</p>
                {order ? (
                  <Link href={`/pesanan/${order.id}`} className="mt-0.5 flex items-center gap-1 text-[9.5px] font-semibold underline underline-offset-2">
                    Lihat pesanan <ArrowUpRight size={9} />
                  </Link>
                ) : (
                  <p className="mt-0.5 font-mono text-[9px] text-muted">{dispute.orderCode}</p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Bukti dari pembeli</p>
              <span className="text-[8px] text-muted">{dispute.evidence.length} lampiran</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {dispute.evidence.map((item) => (
                <div key={item.id} className="overflow-hidden rounded-xl border border-line/70 bg-cream/40">
                  <div className="relative aspect-[4/3] bg-sand">
                    {item.image ? (
                      <Image src={item.image} alt={item.label} fill sizes="220px" className="object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center text-muted"><FileImage size={20} /></div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="text-[8px] font-semibold leading-snug">{item.label}</p>
                    {item.note ? <p className="mt-0.5 text-[7px] leading-relaxed text-muted">{item.note}</p> : null}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-butter/40 px-3 py-2.5 text-[8px] leading-relaxed text-[#8a6a24]">
              <AlertTriangle size={11} className="mt-0.5 shrink-0" />
              Bukti hanya dapat dilihat staf berwenang. Akses dokumen tercatat di audit log.
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Transkrip percakapan</p>
              <Link href="/chat" className="flex items-center gap-1 text-[8px] font-semibold underline underline-offset-2">
                <MessageCircle size={10} /> Buka chat
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {dispute.chat.map((message, index) => (
                <div
                  key={`${message.at}-${index}`}
                  className={cn(
                    "flex",
                    message.from === "seller" ? "justify-start" : "justify-end",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[82%] rounded-2xl px-3 py-2.5",
                      message.from === "seller"
                        ? "rounded-bl-md border border-line/70 bg-cream/55"
                        : "rounded-br-md bg-ink text-paper",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className={cn("text-[7.5px] font-bold", message.from === "seller" ? "text-muted" : "text-paper/55")}>
                        {message.from === "seller" ? dispute.sellerName : dispute.buyerName}
                      </span>
                      <span className={cn("text-[7px]", message.from === "seller" ? "text-muted/70" : "text-paper/35")}>
                        {formatDateTime(message.at)}
                      </span>
                    </div>
                    <p className="mt-1 text-[9.5px] leading-relaxed">{message.text}</p>
                  </div>
                </div>
              ))}
              {dispute.chat.length === 0 ? <p className="text-[9px] text-muted">Belum ada percakapan terkait pesanan ini.</p> : null}
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Kronologi & keputusan</p>
            <ol className="mt-3">
              {dispute.tracking.map((step, index) => (
                <li key={`${step.label}-${index}`} className="relative flex gap-3 pb-4 last:pb-0">
                  {index < dispute.tracking.length - 1 ? (
                    <span className="absolute left-[7px] top-4 h-[calc(100%-8px)] w-px bg-line" />
                  ) : null}
                  <span className={cn(
                    "relative z-10 mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                    step.done ? "border-olive bg-olive text-paper" : "border-line bg-paper text-muted",
                  )}>
                    {step.done ? <Check size={8} strokeWidth={3} /> : <span className="h-1 w-1 rounded-full bg-current" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className={cn("text-[9.5px] font-semibold", !step.done && "text-muted")}>{step.label}</p>
                      <p className="text-[7.5px] text-muted">{step.at === "Sekarang" ? step.at : formatDateTime(step.at)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            {dispute.makerDecision || dispute.resolvedAt ? (
              <div className="mt-3 rounded-xl border border-line/60 bg-cream/45 p-3 text-[8.5px] leading-relaxed">
                {dispute.maker ? <p><span className="text-muted">Maker:</span> {dispute.maker} · <b>{dispute.makerDecision?.replaceAll("_", " ")}</b></p> : null}
                {dispute.makerNote ? <p className="mt-1 text-muted">“{dispute.makerNote}”</p> : null}
                {dispute.checker ? <p className="mt-1"><span className="text-muted">Checker:</span> {dispute.checker}</p> : null}
                {dispute.resolvedAt ? <p className="mt-1.5 flex items-center gap-1.5 font-semibold text-olive"><Check size={10} /> Selesai {formatDateTime(dispute.resolvedAt)}</p> : null}
              </div>
            ) : null}
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-[84px] xl:self-start">
          <section className="rounded-[22px] bg-ink p-4 text-paper">
            <div className="flex items-center justify-between">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-paper/40">Escrow</p>
              <ShieldCheck size={14} className="text-butter" />
            </div>
            <p className="mt-2 text-[24px] font-bold tracking-[-0.05em]">{formatIDR(dispute.amount)}</p>
            <p className="mt-1 text-[8.5px] leading-relaxed text-paper/45">
              {isResolved ? "Dana sudah dipindahkan sesuai keputusan final." : "Dana dibekukan. Penjual tidak bisa mencairkan sampai sengketa selesai."}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-paper/15 pt-3 text-[8px]">
              <span className="text-paper/40">Status</span>
              <span className="font-semibold">{order?.escrowStatus ?? (isResolved ? "SELESAI" : "FROZEN")}</span>
            </div>
          </section>

          {canInvestigate ? (
            <section className="rounded-[22px] border border-line/70 bg-paper p-4">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Keputusan maker</p>
              <div className="mt-3 space-y-1.5">
                {DECISIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setDecision(option.id)}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition",
                      decision === option.id ? "border-ink bg-cream/60" : "border-line/70 hover:border-ink/25",
                    )}
                  >
                    <span className={cn(
                      "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                      decision === option.id ? "border-ink bg-ink text-paper" : "border-line text-transparent",
                    )}>
                      <Check size={9} strokeWidth={3} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[9.5px] font-semibold">{option.label}</span>
                      <span className="mt-0.5 block text-[7.5px] leading-relaxed text-muted">{option.body}</span>
                    </span>
                  </button>
                ))}
              </div>

              <label className="mt-3 block text-[7.5px] font-bold uppercase tracking-[0.1em] text-muted">
                Dasar keputusan
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: layar terbukti bergaris pada video unboxing; penjual tidak dapat membuktikan kondisi sebelum kirim."
                className="field-area mt-1.5 min-h-[84px] text-[9px]"
              />

              {dispute.checkerRequired ? (
                <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-butter/45 px-3 py-2.5 text-[7.5px] leading-relaxed text-[#8a6a24]">
                  <LockKeyhole size={11} className="mt-0.5 shrink-0" />
                  Nilai di atas {formatIDR(settings.disputeThreshold)}. Keputusan akan ditahan untuk checker.
                </div>
              ) : (
                <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-olive-soft/50 px-3 py-2.5 text-[7.5px] leading-relaxed text-olive">
                  <Check size={11} className="mt-0.5 shrink-0" />
                  Nilai di bawah ambang. Keputusanmu langsung menyelesaikan sengketa.
                </div>
              )}

              <button type="button" onClick={() => setConfirmOpen(true)} className="btn btn-ink mt-3 h-9 w-full text-[9.5px]">
                {dispute.checkerRequired ? "Ajukan ke checker" : "Putuskan sengketa"} <ArrowRight size={12} />
              </button>
            </section>
          ) : null}

          {awaitingChecker ? (
            <section className="rounded-[22px] border border-clay/25 bg-clay-soft/35 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-clay">Checker</p>
                <span className="rounded-full bg-paper px-2 py-0.5 text-[7px] font-bold text-clay">Arif Santoso</span>
              </div>
              <div className="mt-3 rounded-xl bg-paper/70 p-3">
                <p className="text-[8px] uppercase tracking-[0.1em] text-muted">Keputusan maker</p>
                <p className="mt-1 text-[11px] font-bold">{dispute.makerDecision?.replaceAll("_", " ")}</p>
                {dispute.makerNote ? <p className="mt-1 text-[8px] leading-relaxed text-muted">“{dispute.makerNote}”</p> : null}
                <p className="mt-2 text-[7.5px] text-muted">Diajukan oleh {dispute.maker ?? "Citra Halim"} · wajib persetujuan kedua.</p>
              </div>
              <p className="mt-3 text-[8px] leading-relaxed text-ink/60">
                Periksa kembali bukti dan dasar keputusan. Checker tidak boleh sama dengan maker.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setReturnOpen(true)} className="btn btn-outline btn-sm h-8 text-[8px]">
                  <X size={11} /> Kembalikan
                </button>
                <button type="button" onClick={() => setCheckerOpen(true)} className="btn btn-ink btn-sm h-8 text-[8px]">
                  <Check size={11} /> Setujui
                </button>
              </div>
            </section>
          ) : null}

          {isResolved ? (
            <section className="rounded-[22px] border border-olive/25 bg-olive-soft/45 p-4">
              <div className="flex items-center gap-2 text-olive">
                <Check size={14} />
                <p className="text-[10px] font-bold">Sengketa selesai</p>
              </div>
              <p className="mt-1.5 text-[8.5px] leading-relaxed text-olive/80">
                {dispute.status === "RESOLVED_RELEASE"
                  ? "Dana diteruskan ke penjual dan pesanan ditandai selesai."
                  : "Dana dikembalikan ke pembeli dan pesanan ditandai refund."}
              </p>
              <p className="mt-2 text-[7.5px] text-olive/60">Resolusi {relativeTime(dispute.resolvedAt ?? dispute.openedAt)}</p>
            </section>
          ) : null}

          {dispute.status === "RETURN_REQUIRED" ? (
            <section className="rounded-[22px] border border-butter/70 bg-butter/40 p-4">
              <div className="flex items-center gap-2 text-[#8a6a24]">
                <RotateCcw size={14} />
                <p className="text-[10px] font-bold">Menunggu retur</p>
              </div>
              <p className="mt-1.5 text-[8.5px] leading-relaxed text-ink/60">
                Pembeli diminta mengirim barang kembali. Refund diproses setelah penjual menerima retur.
              </p>
            </section>
          ) : null}

          <section className="rounded-[22px] border border-line/60 bg-paper/45 p-4">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Panduan singkat</p>
            <div className="mt-2.5 space-y-2.5">
              {[
                { icon: Scale, text: "Bandingkan deskripsi listing, foto, dan bukti unboxing." },
                { icon: UserRound, text: "Dengar kedua sisi. Cek riwayat sengketa pembeli & penjual." },
                { icon: LockKeyhole, text: "Jangan pernah meminta transfer di luar platform." },
              ].map((item) => (
                <div key={item.text} className="flex items-start gap-2">
                  <item.icon size={11} className="mt-0.5 shrink-0 text-muted" />
                  <p className="text-[8px] leading-relaxed text-muted">{item.text}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={dispute.checkerRequired ? "Ajukan keputusan ke checker?" : "Putuskan sengketa sekarang?"}
        description={
          dispute.checkerRequired
            ? "Escrow tetap beku sampai checker menyetujui. Kamu tidak bisa mengubah keputusan setelah diajukan."
            : "Keputusan ini langsung menggerakkan escrow dan menutup sengketa. Tindakan tercatat di audit log."
        }
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setConfirmOpen(false)} className="btn btn-outline btn-sm h-8">Batal</button>
            <button type="button" onClick={submitMaker} className="btn btn-ink btn-sm h-8">
              {dispute.checkerRequired ? "Ya, ajukan" : "Ya, putuskan"}
            </button>
          </div>
        }
      >
        <div className="rounded-xl bg-cream/60 p-3.5">
          <p className="text-[8px] uppercase tracking-[0.1em] text-muted">Keputusan</p>
          <p className="mt-1 text-[12px] font-bold">{DECISIONS.find((d) => d.id === decision)?.label}</p>
          <div className="mt-2 flex items-center justify-between text-[9.5px]">
            <span className="text-muted">Nilai escrow</span>
            <span className="font-bold">{formatIDR(dispute.amount)}</span>
          </div>
          <p className="mt-2 border-t border-line/60 pt-2 text-[8.5px] leading-relaxed text-muted">{note || "Belum ada catatan."}</p>
        </div>
      </Modal>

      <Modal
        open={checkerOpen}
        onClose={() => setCheckerOpen(false)}
        title="Setujui keputusan maker?"
        description="Sebagai checker, kamu menyetujui hasil investigasi dan mengizinkan escrow bergerak."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCheckerOpen(false)} className="btn btn-outline btn-sm h-8">Batal</button>
            <button type="button" onClick={() => submitChecker(true)} className="btn btn-ink btn-sm h-8">
              <Check size={12} /> Setujui & selesaikan
            </button>
          </div>
        }
      >
        <div className="rounded-xl bg-cream/60 p-3.5 text-[9.5px]">
          <p className="flex items-center justify-between"><span className="text-muted">Maker</span><span className="font-semibold">{dispute.maker ?? "Citra Halim"}</span></p>
          <p className="mt-1.5 flex items-center justify-between"><span className="text-muted">Keputusan</span><span className="font-semibold">{dispute.makerDecision?.replaceAll("_", " ")}</span></p>
          <p className="mt-1.5 flex items-center justify-between"><span className="text-muted">Nilai</span><span className="font-bold">{formatIDR(dispute.amount)}</span></p>
        </div>
        <div className="mt-3 flex items-center gap-2 text-[8px] text-muted">
          <ShieldCheck size={11} /> Checker: Arif Santoso · maker-checker aktif
        </div>
      </Modal>

      <Modal
        open={returnOpen}
        onClose={() => setReturnOpen(false)}
        title="Kembalikan ke maker?"
        description="Sengketa kembali berstatus investigasi. Maker perlu memeriksa ulang dan mengajukan keputusan baru."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReturnOpen(false)} className="btn btn-outline btn-sm h-8">Batal</button>
            <button type="button" onClick={() => submitChecker(false)} className="btn btn-clay btn-sm h-8">
              <X size={12} /> Kembalikan
            </button>
          </div>
        }
      >
        <div className="rounded-xl bg-clay-soft/45 p-3.5 text-[9px] leading-relaxed text-clay">
          Keputusan maker akan dihapus dari antrean checker. Escrow tetap beku sampai keputusan baru disetujui.
        </div>
      </Modal>
    </div>
  );
}
