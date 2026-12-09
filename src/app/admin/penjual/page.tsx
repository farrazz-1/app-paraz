"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Check,
  ChevronRight,
  Clock3,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";
import { cn, formatDateTime, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { Avatar, EmptyState, Modal } from "@/components/ui";
import type { SellerApplication } from "@/lib/types";

type Tab = "pending" | "approved" | "rejected" | "all";

const TABS: { id: Tab; label: string }[] = [
  { id: "pending", label: "Menunggu" },
  { id: "approved", label: "Disetujui" },
  { id: "rejected", label: "Ditolak" },
  { id: "all", label: "Semua" },
];

const STATUS_META: Record<SellerApplication["status"], { label: string; tone: string }> = {
  PENDING: { label: "Menunggu review", tone: "bg-butter text-[#8a6a24]" },
  APPROVED: { label: "Boleh berjualan", tone: "bg-olive-soft text-olive" },
  REJECTED: { label: "Ditolak", tone: "bg-clay-soft text-clay" },
};

export default function SellerPermissionPage() {
  const applications = useAppStore((s) => s.sellerApplications);
  const decideSellerApplication = useAppStore((s) => s.decideSellerApplication);
  const [tab, setTab] = useState<Tab>("pending");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const pending = applications.filter((a) => a.status === "PENDING");
  const approved = applications.filter((a) => a.status === "APPROVED");
  const rejected = applications.filter((a) => a.status === "REJECTED");
  const selected = applications.find((a) => a.id === selectedId);

  const filtered = useMemo(() => {
    const base =
      tab === "pending" ? pending : tab === "approved" ? approved : tab === "rejected" ? rejected : applications;
    const q = query.trim().toLowerCase();
    return base.filter(
      (item) =>
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q),
    );
  }, [applications, approved, pending, query, rejected, tab]);

  function open(item: SellerApplication) {
    setSelectedId(item.id);
    setNote("");
  }

  function decide(decision: "approve" | "reject") {
    if (!selected) return;
    if (decision === "reject" && note.trim().length < 8) {
      toast("Tulis alasan penolakan minimal 8 karakter", { tone: "error" });
      return;
    }
    decideSellerApplication(selected.id, decision, note.trim());
    toast(decision === "approve" ? "Izin berjualan disetujui" : "Pengajuan izin ditolak", {
      description:
        decision === "approve"
          ? `${selected.name} kini bisa memasang listing dari web.`
          : "Alasan akan tampil di halaman penjual.",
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
            Izin berjualan,
            <br />
            <span className="italic">diputuskan manusia.</span>
          </>
        }
        description="Pengajuan dari halaman penjual di web masuk ke antrean ini. Setujui untuk membuka ruang penjualan, atau tolak dengan alasan yang jelas."
        action={
          <span className="flex items-center gap-1.5 rounded-full border border-line bg-paper/60 px-3 py-2 text-[8.5px] font-medium text-muted">
            <ShieldCheck size={11} /> Web ↔ Ops tersambung satu store
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Menunggu", value: pending.length, note: "SLA 1 × 24 jam", icon: Clock3, tone: "bg-butter text-[#8a6a24]" },
          { label: "Boleh berjualan", value: approved.length, note: "aktif di web", icon: BadgeCheck, tone: "bg-olive-soft text-olive" },
          { label: "Ditolak", value: rejected.length, note: "total tercatat", icon: X, tone: "bg-cream text-muted" },
          { label: "Total pengajuan", value: applications.length, note: "semua status", icon: Store, tone: "bg-cream text-ink" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[18px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <span className={cn("grid h-7 w-7 place-items-center rounded-full", stat.tone)}>
                <stat.icon size={12} />
              </span>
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
                item.id === "pending"
                  ? pending.length
                  : item.id === "approved"
                    ? approved.length
                    : item.id === "rejected"
                      ? rejected.length
                      : applications.length;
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
                  <span className={cn("rounded-full px-1.5 text-[7.5px]", tab === item.id ? "bg-paper/15" : "bg-cream")}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <label className="relative w-full sm:max-w-56">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, email, atau kota…"
              className="field h-8 rounded-full pl-8 text-[9.5px]"
            />
          </label>
        </div>

        {filtered.length > 0 ? (
          <div className="divide-y divide-line/60">
            {filtered.map((item) => {
              const status = STATUS_META[item.status];
              return (
                <div key={item.id} className="flex flex-col gap-3 px-4 py-4 transition hover:bg-cream/25 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <Avatar name={item.name} tone={item.status === "REJECTED" ? "#9a4a33" : "#5f6c51"} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[11px] font-bold">{item.name}</p>
                        <span className={cn("rounded-full px-1.5 py-0.5 text-[7px] font-bold", status.tone)}>{status.label}</span>
                      </div>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[8.5px] text-muted">
                        <span className="flex items-center gap-1"><Mail size={9} /> {item.email}</span>
                        <span className="flex items-center gap-1"><MapPin size={9} /> {item.city}</span>
                        <span>· diajukan {relativeTime(item.submittedAt)}</span>
                      </p>
                      {item.note ? (
                        <p className="mt-1.5 line-clamp-2 text-[8.5px] leading-relaxed text-ink/60">“{item.note}”</p>
                      ) : null}
                      {item.decisionNote ? (
                        <p className={cn("mt-1.5 rounded-lg px-2.5 py-1.5 text-[7.5px] leading-relaxed", item.status === "REJECTED" ? "bg-clay-soft/45 text-clay" : "bg-olive-soft/45 text-olive")}>
                          {item.decisionNote}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line/50 pt-2.5 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                    <span className="text-[8px] text-muted">{formatDateTime(item.submittedAt)}</span>
                    {item.status === "PENDING" ? (
                      <button type="button" onClick={() => open(item)} className="btn btn-ink btn-sm h-8 px-3 text-[8.5px]">
                        Review <ChevronRight size={10} />
                      </button>
                    ) : (
                      <button type="button" onClick={() => open(item)} className="btn btn-outline btn-sm h-8 px-3 text-[8.5px]">
                        Lihat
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
            icon={<Store size={20} />}
            title="Antrean kosong."
            description="Pengajuan izin berjualan baru dari web akan muncul otomatis di sini."
          />
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-line/60 bg-cream/25 px-4 py-3 text-[8px] text-muted sm:flex-row sm:items-center">
          <span className="flex items-center gap-1.5"><ShieldCheck size={10} /> Keputusan tercatat di audit log & langsung tampil di web penjual.</span>
          <span>Menampilkan {filtered.length} pengajuan</span>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title="Review izin berjualan"
        description="Setujui hanya jika data penjual wajar. Keputusan membuka akses memasang listing di web."
        size="md"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[7.5px] text-muted"><ShieldCheck size={10} /> Tercatat di audit log</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => setSelectedId(null)} className="btn btn-outline btn-sm h-8">Tutup</button>
              <button
                type="button"
                onClick={() => decide("reject")}
                className="btn btn-clay btn-sm h-8"
                disabled={selected?.status !== "PENDING"}
              >
                <X size={12} /> Tolak
              </button>
              <button
                type="button"
                onClick={() => decide("approve")}
                className="btn btn-ink btn-sm h-8"
                disabled={selected?.status !== "PENDING"}
              >
                <Check size={12} /> Setujui
              </button>
            </div>
          </div>
        }
      >
        {selected ? (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cream/60 p-3.5">
              <div className="flex items-center gap-2.5">
                <Avatar name={selected.name} tone="#5f6c51" size="md" />
                <div>
                  <p className="text-[11.5px] font-bold">{selected.name}</p>
                  <p className="mt-0.5 text-[8.5px] text-muted">{selected.email} · {selected.city}</p>
                </div>
              </div>
              <span className={cn("rounded-full px-2 py-1 text-[7.5px] font-bold", STATUS_META[selected.status].tone)}>
                {STATUS_META[selected.status].label}
              </span>
            </div>

            <div className="rounded-xl border border-line/70 p-3">
              <p className="text-[7.5px] uppercase tracking-[0.1em] text-muted">Rencana barang</p>
              <p className="mt-1 text-[9.5px] leading-relaxed">{selected.note ?? "Tidak ada catatan dari pemohon."}</p>
            </div>

            {selected.status === "PENDING" ? (
              <>
                <div>
                  <label className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">
                    Catatan keputusan (wajib jika menolak)
                  </label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: data cocok, izinkan berjualan. Atau: minta lengkapi rekening dulu."
                    className="field-area mt-1.5 min-h-[72px] text-[9px]"
                  />
                </div>
                <div className="flex items-start gap-2 rounded-xl bg-butter/25 px-3 py-2.5 text-[8px] leading-relaxed text-[#8a6a24]">
                  <ShieldCheck size={11} className="mt-0.5 shrink-0" />
                  Setelah disetujui, penjual bisa membuka ruang penjual di web. Listing tetap dicek manual sebelum tayang.
                </div>
              </>
            ) : (
              <div className={cn("rounded-xl p-3.5 text-[9px] leading-relaxed", selected.status === "APPROVED" ? "bg-olive-soft/50 text-olive" : "bg-clay-soft/45 text-clay")}>
                <p className="font-bold">{selected.status === "APPROVED" ? "Izin berjualan aktif" : "Pengajuan ditolak"}</p>
                <p className="mt-1">{selected.decisionNote ?? "Tidak ada catatan tambahan."}</p>
                {selected.decidedAt ? <p className="mt-1 opacity-70">Diputuskan {formatDateTime(selected.decidedAt)} oleh {selected.decidedBy}</p> : null}
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
