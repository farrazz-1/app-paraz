"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Clock3,
  FileCheck2,
  Fingerprint,
  Landmark,
  ScanFace,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn, formatDateTime, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { Avatar, EmptyState, Modal } from "@/components/ui";
import type { KycSubmission } from "@/lib/types";

type Tab = "pending" | "approved" | "rejected" | "all";
type Decision = "approve" | "reject";

const TABS: { id: Tab; label: string }[] = [
  { id: "pending", label: "Menunggu" },
  { id: "approved", label: "Disetujui" },
  { id: "rejected", label: "Ditolak" },
  { id: "all", label: "Semua" },
];

const STATUS_META: Record<KycSubmission["status"], { label: string; tone: string }> = {
  PENDING: { label: "Menunggu review", tone: "bg-butter text-[#8a6a24]" },
  APPROVED: { label: "Terverifikasi", tone: "bg-olive-soft text-olive" },
  REJECTED: { label: "Ditolak", tone: "bg-clay-soft text-clay" },
};

const RISK_META: Record<KycSubmission["risk"], { label: string; tone: string }> = {
  rendah: { label: "Risiko rendah", tone: "bg-olive-soft text-olive" },
  sedang: { label: "Perlu klarifikasi", tone: "bg-butter text-[#8a6a24]" },
  tinggi: { label: "Risiko tinggi", tone: "bg-clay-soft text-clay" },
};

const CHECKS = [
  { id: "ktp", label: "Foto KTP jelas & tidak terpotong" },
  { id: "selfie", label: "Selfie memegang KTP cocok dengan wajah" },
  { id: "name", label: "Nama KTP sama dengan nama rekening" },
  { id: "nik", label: "NIK valid & belum dipakai akun lain" },
  { id: "bank", label: "Rekening aktif atas nama sendiri" },
];

export default function KycPage() {
  const kycSubmissions = useAppStore((s) => s.kycSubmissions);
  const decideKyc = useAppStore((s) => s.decideKyc);
  const [tab, setTab] = useState<Tab>("pending");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decision, setDecision] = useState<Decision>("approve");
  const [note, setNote] = useState("");
  const [checked, setChecked] = useState<string[]>([]);

  const pending = kycSubmissions.filter((k) => k.status === "PENDING");
  const approved = kycSubmissions.filter((k) => k.status === "APPROVED");
  const rejected = kycSubmissions.filter((k) => k.status === "REJECTED");
  const selected = kycSubmissions.find((k) => k.id === selectedId);

  const filtered = useMemo(() => {
    const base =
      tab === "pending" ? pending : tab === "approved" ? approved : tab === "rejected" ? rejected : kycSubmissions;
    const q = query.trim().toLowerCase();
    return base.filter(
      (item) =>
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.nikMasked.includes(q),
    );
  }, [approved, kycSubmissions, pending, query, rejected, tab]);

  const highRisk = pending.filter((k) => k.risk === "tinggi").length;

  function openReview(item: KycSubmission) {
    setSelectedId(item.id);
    setDecision("approve");
    setNote("");
    setChecked([]);
  }

  function submit() {
    if (!selected) return;
    if (decision === "approve" && checked.length < CHECKS.length) {
      toast("Selesaikan semua pemeriksaan sebelum menyetujui", { tone: "error" });
      return;
    }
    if (decision === "reject" && note.trim().length < 8) {
      toast("Tulis alasan penolakan minimal 8 karakter", { tone: "error" });
      return;
    }
    decideKyc(selected.id, decision, note.trim() || (decision === "approve" ? "Seluruh dokumen cocok" : undefined));
    toast(decision === "approve" ? "KYC disetujui" : "KYC ditolak", {
      description: decision === "approve" ? `${selected.name} kini bisa menjual & mencairkan dana.` : "Alasan dikirim ke pemohon lewat pesan.",
      tone: decision === "approve" ? "success" : "info",
    });
    setSelectedId(null);
  }

  return (
    <div className="space-y-4">
      <AdminPageHeader
        kicker="Kepercayaan & kepatuhan"
        title={
          <>
            Identitas,
            <br />
            <span className="italic">diperiksa manusia.</span>
          </>
        }
        description="Cocokkan KTP, selfie, dan rekening sebelum mengizinkan penjualan atau pencairan. Nama rekening wajib sama dengan identitas."
        action={
          <span className="flex items-center gap-1.5 rounded-full border border-line bg-paper/60 px-3 py-2 text-[8.5px] font-medium text-muted">
            <ShieldCheck size={11} /> KYC wajib untuk payout
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Menunggu review", value: pending.length, note: "SLA 1 × 24 jam", icon: Clock3, tone: "bg-butter text-[#8a6a24]" },
          { label: "Risiko tinggi", value: highRisk, note: "perlu dokumen ulang", icon: AlertTriangle, tone: "bg-clay-soft text-clay" },
          { label: "Terverifikasi", value: approved.length, note: "bisa transaksi", icon: BadgeCheck, tone: "bg-olive-soft text-olive" },
          { label: "Ditolak", value: rejected.length, note: "total tercatat", icon: X, tone: "bg-cream text-muted" },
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
                item.id === "pending" ? pending.length : item.id === "approved" ? approved.length : item.id === "rejected" ? rejected.length : kycSubmissions.length;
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
              placeholder="Cari nama, kota, atau NIK…"
              className="field h-8 rounded-full pl-8 text-[9.5px]"
            />
          </label>
        </div>

        {filtered.length > 0 ? (
          <div className="divide-y divide-line/60">
            {filtered.map((item) => {
              const status = STATUS_META[item.status];
              const risk = RISK_META[item.risk];
              return (
                <div key={item.id} className="flex flex-col gap-3 px-4 py-4 transition hover:bg-cream/25 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <Avatar name={item.name} tone={item.risk === "tinggi" ? "#9a4a33" : item.risk === "sedang" ? "#8a6a24" : "#5f6c51"} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[11px] font-bold">{item.name}</p>
                        <span className={cn("rounded-full px-1.5 py-0.5 text-[7px] font-bold", status.tone)}>{status.label}</span>
                        <span className={cn("rounded-full px-1.5 py-0.5 text-[7px] font-bold", risk.tone)}>{risk.label}</span>
                      </div>
                      <p className="mt-0.5 text-[8.5px] text-muted">{item.city} · diajukan {relativeTime(item.submittedAt)}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[8px] text-muted">
                        <span className="flex items-center gap-1 font-mono"><Fingerprint size={9} /> {item.nikMasked}</span>
                        <span className="flex items-center gap-1"><Landmark size={9} /> {item.bankMasked}</span>
                        <span className={cn(item.accountName !== item.name && "font-semibold text-clay")}>a.n. {item.accountName}</span>
                      </div>
                      {item.note ? (
                        <p className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-clay-soft/45 px-2.5 py-1.5 text-[7.5px] leading-relaxed text-clay">
                          <AlertTriangle size={9} className="mt-0.5 shrink-0" /> {item.note}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line/50 pt-2.5 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                    <span className="text-[8px] text-muted">{formatDateTime(item.submittedAt)}</span>
                    {item.status === "PENDING" ? (
                      <button type="button" onClick={() => openReview(item)} className="btn btn-ink btn-sm h-8 px-3 text-[8.5px]">
                        Review <ChevronRight size={10} />
                      </button>
                    ) : (
                      <button type="button" onClick={() => openReview(item)} className="btn btn-outline btn-sm h-8 px-3 text-[8.5px]">
                        Lihat <ArrowUpRight size={10} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            className="m-4"
            icon={<BadgeCheck size={20} />}
            title="Tidak ada pengajuan."
            description="Antrean KYC di tab ini sedang kosong. Pemohon baru akan muncul otomatis di sini."
          />
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-line/60 bg-cream/25 px-4 py-3 text-[8px] text-muted sm:flex-row sm:items-center">
          <span className="flex items-center gap-1.5"><ShieldCheck size={10} /> NIK lengkap tetap tersembunyi; akses dokumen butuh alasan & tercatat.</span>
          <span>Menampilkan {filtered.length} pengajuan</span>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title="Review verifikasi identitas"
        description="Periksa setiap poin. Keputusan mengubah kemampuan pengguna untuk menjual dan mencairkan dana."
        size="lg"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[7.5px] text-muted"><ShieldCheck size={10} /> Tercatat di audit log</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => setSelectedId(null)} className="btn btn-outline btn-sm h-8">Tutup</button>
              <button
                type="button"
                onClick={submit}
                className={cn("btn btn-sm h-8", decision === "approve" ? "btn-ink" : "btn-clay")}
                disabled={selected?.status !== "PENDING"}
              >
                {decision === "approve" ? <><Check size={12} /> Setujui KYC</> : <><X size={12} /> Tolak pengajuan</>}
              </button>
            </div>
          </div>
        }
      >
        {selected ? (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cream/60 p-3.5">
              <div className="flex items-center gap-2.5">
                <Avatar name={selected.name} tone={selected.risk === "tinggi" ? "#9a4a33" : "#5f6c51"} size="md" />
                <div>
                  <p className="text-[11.5px] font-bold">{selected.name}</p>
                  <p className="mt-0.5 text-[8.5px] text-muted">{selected.city} · diajukan {relativeTime(selected.submittedAt)}</p>
                </div>
              </div>
              <span className={cn("rounded-full px-2 py-1 text-[7.5px] font-bold", RISK_META[selected.risk].tone)}>{RISK_META[selected.risk].label}</span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-line/70 p-3">
                <p className="flex items-center gap-1.5 text-[7.5px] uppercase tracking-[0.1em] text-muted"><Fingerprint size={10} /> NIK</p>
                <p className="mt-1 font-mono text-[10.5px] font-semibold">{selected.nikMasked}</p>
              </div>
              <div className="rounded-xl border border-line/70 p-3">
                <p className="flex items-center gap-1.5 text-[7.5px] uppercase tracking-[0.1em] text-muted"><Landmark size={10} /> Rekening</p>
                <p className="mt-1 text-[10.5px] font-semibold">{selected.bankMasked}</p>
                <p className={cn("mt-0.5 text-[8px]", selected.accountName !== selected.name ? "font-semibold text-clay" : "text-muted")}>
                  a.n. {selected.accountName}
                </p>
              </div>
            </div>

            {selected.accountName !== selected.name ? (
              <div className="flex items-start gap-2 rounded-xl bg-clay-soft/50 px-3 py-2.5 text-[8px] leading-relaxed text-clay">
                <AlertTriangle size={11} className="mt-0.5 shrink-0" />
                Nama rekening berbeda dari nama KTP. Minta klarifikasi sebelum menyetujui — ini indikasi risiko sedang.
              </div>
            ) : null}

            {selected.status === "PENDING" ? (
              <>
                <div>
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">Checklist verifikasi</p>
                  <div className="mt-2 space-y-1.5">
                    {CHECKS.map((check) => {
                      const on = checked.includes(check.id);
                      return (
                        <button
                          key={check.id}
                          type="button"
                          onClick={() =>
                            setChecked((current) => (on ? current.filter((id) => id !== check.id) : [...current, check.id]))
                          }
                          className={cn(
                            "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition",
                            on ? "border-olive/40 bg-olive-soft/45" : "border-line/70 hover:border-ink/25",
                          )}
                        >
                          <span className={cn("grid h-4 w-4 shrink-0 place-items-center rounded-full border", on ? "border-olive bg-olive text-paper" : "border-line text-transparent")}>
                            <Check size={9} strokeWidth={3} />
                          </span>
                          <span className="text-[9px] font-medium">{check.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">Keputusan</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDecision("approve")}
                      className={cn("rounded-xl border p-2.5 text-left transition", decision === "approve" ? "border-ink bg-cream/60" : "border-line/70")}
                    >
                      <p className="text-[9.5px] font-bold">Setujui</p>
                      <p className="mt-0.5 text-[7.5px] text-muted">Identitas cocok & rekening aman.</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDecision("reject")}
                      className={cn("rounded-xl border p-2.5 text-left transition", decision === "reject" ? "border-clay bg-clay-soft/35" : "border-line/70")}
                    >
                      <p className="text-[9.5px] font-bold">Tolak</p>
                      <p className="mt-0.5 text-[7.5px] text-muted">Dokumen tidak valid / tidak cocok.</p>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">
                    Catatan {decision === "reject" ? "(wajib)" : "(opsional)"}
                  </label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={decision === "reject" ? "Contoh: selfie buram, minta unggah ulang dengan pencahayaan cukup." : "Contoh: dokumen cocok, rekening atas nama sendiri."}
                    className="field-area mt-1.5 min-h-[72px] text-[9px]"
                  />
                </div>
              </>
            ) : (
              <div className={cn("rounded-xl p-3.5 text-[9px] leading-relaxed", selected.status === "APPROVED" ? "bg-olive-soft/50 text-olive" : "bg-clay-soft/45 text-clay")}>
                <p className="font-bold">{selected.status === "APPROVED" ? "Pengajuan telah disetujui" : "Pengajuan telah ditolak"}</p>
                <p className="mt-1">{selected.note ?? "Tidak ada catatan tambahan."}</p>
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
