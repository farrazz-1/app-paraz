"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  BookOpenCheck,
  Clock3,
  Coins,
  LockKeyhole,
  RotateCcw,
  Save,
  ScrollText,
  Settings2,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  X,
} from "lucide-react";
import { adminSettings } from "@/lib/data";
import { CATEGORY_NAME } from "@/lib/catalog";
import { cn, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import type { CategoryId } from "@/lib/types";

const FIELD_CLASS = "field mt-1.5 text-[11px]";

function NumberField({
  label,
  hint,
  value,
  onChange,
  suffix,
  prefix,
  min = 0,
  max,
}: {
  label: string;
  hint: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  prefix?: string;
  min?: number;
  max?: number;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="mt-1.5 flex h-10 items-center rounded-xl border border-line bg-paper px-3 focus-within:border-ink">
        {prefix ? <span className="text-[10px] font-semibold text-muted">{prefix}</span> : null}
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full bg-transparent px-1.5 text-[12px] font-semibold outline-none"
        />
        {suffix ? <span className="text-[9px] font-medium text-muted">{suffix}</span> : null}
      </div>
      <p className="mt-1 text-[8px] leading-relaxed text-muted">{hint}</p>
    </div>
  );
}

export default function SettingsPage() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const [draft, setDraft] = useState({ ...settings, categoriesActive: [...settings.categoriesActive] });
  const [bannedWords, setBannedWords] = useState([...settings.bannedWords]);
  const [wordInput, setWordInput] = useState("");

  useEffect(() => {
    setDraft({ ...settings, categoriesActive: [...settings.categoriesActive] });
    setBannedWords([...settings.bannedWords]);
  }, [settings]);

  const dirty =
    draft.feePercent !== settings.feePercent ||
    draft.payoutThreshold !== settings.payoutThreshold ||
    draft.disputeThreshold !== settings.disputeThreshold ||
    draft.autoCompleteHours !== settings.autoCompleteHours ||
    draft.shipSlaHours !== settings.shipSlaHours ||
    draft.moderationSlaMinutes !== settings.moderationSlaMinutes ||
    bannedWords.join(",") !== settings.bannedWords.join(",") ||
    draft.categoriesActive.join(",") !== settings.categoriesActive.join(",");

  function save() {
    if (draft.feePercent < 0 || draft.feePercent > 20) {
      toast("Biaya layanan harus antara 0–20%", { tone: "error" });
      return;
    }
    if (draft.payoutThreshold < 100_000 || draft.disputeThreshold < 100_000) {
      toast("Ambang minimal Rp 100.000", { tone: "error" });
      return;
    }
    if (draft.categoriesActive.length === 0) {
      toast("Minimal satu kategori harus aktif", { tone: "error" });
      return;
    }
    updateSettings({
      feePercent: draft.feePercent,
      payoutThreshold: draft.payoutThreshold,
      disputeThreshold: draft.disputeThreshold,
      autoCompleteHours: draft.autoCompleteHours,
      shipSlaHours: draft.shipSlaHours,
      moderationSlaMinutes: draft.moderationSlaMinutes,
      bannedWords,
      categoriesActive: draft.categoriesActive,
    });
    toast("Konfigurasi disimpan", {
      description: "Perubahan langsung berlaku dan tercatat di audit log sebagai aksi sensitif.",
      tone: "success",
    });
  }

  function addWord() {
    const clean = wordInput.trim().toLowerCase();
    if (!clean) return;
    if (bannedWords.includes(clean)) {
      toast("Kata sudah ada di daftar", { tone: "info" });
      return;
    }
    setBannedWords((list) => [...list, clean]);
    setWordInput("");
  }

  function toggleCategory(id: CategoryId) {
    setDraft((current) => ({
      ...current,
      categoriesActive: current.categoriesActive.includes(id)
        ? current.categoriesActive.filter((item) => item !== id)
        : [...current.categoriesActive, id],
    }));
  }

  return (
    <div className="space-y-4">
      <AdminPageHeader
        kicker="Sistem · konfigurasi platform"
        title={
          <>
            Atur aturan,
            <br />
            <span className="italic">jaga konsistensi.</span>
          </>
        }
        description="Biaya, ambang maker-checker, SLA, dan kategori aktif. Perubahan konfigurasi dicatat sebagai aksi sensitif."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDraft({ ...adminSettings, categoriesActive: [...adminSettings.categoriesActive] });
                setBannedWords([...adminSettings.bannedWords]);
                toast("Draft dikembalikan ke default", { tone: "info" });
              }}
              className="btn btn-outline btn-sm h-9"
            >
              <RotateCcw size={12} /> Default
            </button>
            <button type="button" onClick={save} disabled={!dirty} className="btn btn-ink btn-sm h-9 disabled:opacity-40">
              <Save size={12} /> Simpan
            </button>
          </div>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-cream"><Coins size={14} className="text-muted" /></span>
              <div>
                <p className="text-[11px] font-bold">Biaya & ambang keputusan</p>
                <p className="mt-0.5 text-[8px] text-muted">Nilai ini memengaruhi checkout, escrow, dan antrean finance.</p>
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <NumberField
                label="Biaya layanan"
                hint="Dihitung dari subtotal per penjual, minimum Rp 1.000."
                value={draft.feePercent}
                onChange={(v) => setDraft({ ...draft, feePercent: v })}
                suffix="%"
                max={20}
              />
              <NumberField
                label="Ambang checker payout"
                hint="Payout di atas nilai ini butuh persetujuan kedua."
                value={draft.payoutThreshold}
                onChange={(v) => setDraft({ ...draft, payoutThreshold: v })}
                prefix="Rp"
              />
              <NumberField
                label="Ambang checker sengketa"
                hint="Sengketa di atas nilai ini ditahan untuk checker."
                value={draft.disputeThreshold}
                onChange={(v) => setDraft({ ...draft, disputeThreshold: v })}
                prefix="Rp"
              />
            </div>
            <div className="mt-4 rounded-xl bg-cream/60 px-3.5 py-2.5 text-[8px] leading-relaxed text-muted">
              Contoh: transaksi {formatIDR(1_000_000)} dikenakan biaya {formatIDR(Math.max(1_000, (1_000_000 * draft.feePercent) / 100))}.
              Payout {formatIDR(draft.payoutThreshold)} tepat di ambang tidak memerlukan checker tambahan.
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-cream"><Clock3 size={14} className="text-muted" /></span>
              <div>
                <p className="text-[11px] font-bold">SLA & tenggat otomatis</p>
                <p className="mt-0.5 text-[8px] text-muted">Dipakai untuk indikator antrean dan pengingat di aplikasi.</p>
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <NumberField
                label="Batas kirim penjual"
                hint="Setelah pembayaran diterima."
                value={draft.shipSlaHours}
                onChange={(v) => setDraft({ ...draft, shipSlaHours: v })}
                suffix="jam"
                min={1}
              />
              <NumberField
                label="Auto-selesai pesanan"
                hint="Setelah paket tiba tanpa komplain."
                value={draft.autoCompleteHours}
                onChange={(v) => setDraft({ ...draft, autoCompleteHours: v })}
                suffix="jam"
                min={1}
              />
              <NumberField
                label="SLA moderasi listing"
                hint="Target review sebelum tayang."
                value={draft.moderationSlaMinutes}
                onChange={(v) => setDraft({ ...draft, moderationSlaMinutes: v })}
                suffix="menit"
                min={5}
              />
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-cream"><BookOpenCheck size={14} className="text-muted" /></span>
                <div>
                  <p className="text-[11px] font-bold">Kategori aktif</p>
                  <p className="mt-0.5 text-[8px] text-muted">Kategori nonaktif disembunyikan dari form listing dan filter katalog.</p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-cream px-2.5 py-1 text-[8px] font-semibold text-muted">
                {draft.categoriesActive.length}/{Object.keys(CATEGORY_NAME).length}
              </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {(Object.keys(CATEGORY_NAME) as CategoryId[]).map((id) => {
                const on = draft.categoriesActive.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleCategory(id)}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition",
                      on ? "border-ink bg-cream/55" : "border-line/70 opacity-60 hover:opacity-100",
                    )}
                  >
                    <div>
                      <p className="text-[9.5px] font-semibold">{CATEGORY_NAME[id]}</p>
                      <p className="mt-0.5 text-[7px] text-muted">{on ? "Tampil di katalog" : "Disembunyikan"}</p>
                    </div>
                    <span className={cn("relative h-4 w-7 shrink-0 rounded-full transition", on ? "bg-olive" : "bg-sand")}>
                      <span className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-paper transition", on ? "left-3.5" : "left-0.5")} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-cream"><Tag size={14} className="text-muted" /></span>
              <div>
                <p className="text-[11px] font-bold">Kata terlarang</p>
                <p className="mt-0.5 text-[8px] text-muted">Memicu pemeriksaan manual pada listing baru. Bukan filter otomatis penuh.</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {bannedWords.map((word) => (
                <span key={word} className="inline-flex items-center gap-1.5 rounded-full bg-clay-soft/60 px-2.5 py-1 text-[8.5px] font-medium text-clay">
                  {word}
                  <button type="button" onClick={() => setBannedWords((list) => list.filter((item) => item !== word))} aria-label={`Hapus kata ${word}`} className="text-clay/60 hover:text-clay">
                    <X size={9} />
                  </button>
                </span>
              ))}
              {bannedWords.length === 0 ? <p className="text-[8.5px] text-muted">Belum ada kata terlarang.</p> : null}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={wordInput}
                onChange={(e) => setWordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addWord();
                  }
                }}
                placeholder="Tambah kata, lalu Enter…"
                className={cn(FIELD_CLASS, "mt-0 h-9 flex-1")}
              />
              <button type="button" onClick={addWord} className="btn btn-outline btn-sm h-9 shrink-0">
                Tambah
              </button>
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-[7.5px] leading-relaxed text-muted">
              <ShieldCheck size={10} className="mt-0.5 shrink-0" />
              Kata terlarang memicu tinjauan, bukan penolakan otomatis. Moderator tetap memutuskan konteksnya.
            </p>
          </section>

          {dirty ? (
            <div className="sticky bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-paper/95 px-4 py-3 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-clay" />
                <p className="text-[9px] font-medium">Ada perubahan yang belum disimpan.</p>
              </div>
              <button type="button" onClick={save} className="btn btn-ink btn-sm h-8">
                <Save size={11} /> Simpan perubahan
              </button>
            </div>
          ) : null}
        </div>

        <aside className="space-y-3.5 xl:sticky xl:top-[84px] xl:self-start">
          <section className="rounded-[22px] bg-ink p-4 text-paper">
            <div className="flex items-center justify-between">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-paper/40">Ringkasan aktif</p>
              <Settings2 size={13} className="text-butter" />
            </div>
            <div className="mt-3 space-y-2.5">
              {[
                { icon: Coins, label: "Biaya layanan", value: `${draft.feePercent}%` },
                { icon: LockKeyhole, label: "Checker payout", value: formatIDR(draft.payoutThreshold) },
                { icon: Banknote, label: "Checker sengketa", value: formatIDR(draft.disputeThreshold) },
                { icon: Clock3, label: "Auto-selesai", value: `${draft.autoCompleteHours} jam` },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-2 border-b border-paper/10 pb-2 last:border-0 last:pb-0">
                  <span className="flex items-center gap-1.5 text-[8px] text-paper/45"><item.icon size={10} /> {item.label}</span>
                  <span className="text-[9px] font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[7.5px] leading-relaxed text-paper/35">
              Tersimpan di localStorage untuk demo. Di produksi, konfigurasi memerlukan approval Super Admin.
            </p>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Peran staf</p>
              <Users size={13} className="text-muted" />
            </div>
            <div className="mt-3 space-y-2.5">
              {[
                { role: "Super Admin", who: "Arif Santoso", can: "Semua konfigurasi & checker" },
                { role: "Moderator", who: "Citra Halim", can: "Moderasi & maker" },
                { role: "CS / Dispute", who: "Bima Kurniawan", can: "Investigasi sengketa" },
                { role: "Finance", who: "Dewi Larasati", can: "Ledger & payout" },
              ].map((item) => (
                <div key={item.role} className="rounded-xl bg-cream/55 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[8.5px] font-bold">{item.role}</p>
                    <span className="text-[7.5px] text-muted">{item.who}</span>
                  </div>
                  <p className="mt-0.5 text-[7.5px] text-muted">{item.can}</p>
                </div>
              ))}
            </div>
            <Link href="/admin/audit" className="mt-3 flex items-center justify-between border-t border-line/60 pt-2.5 text-[8px] font-semibold">
              Riwayat perubahan <ArrowUpRight size={10} />
            </Link>
          </section>

          <section className="rounded-[22px] bg-butter/50 p-4">
            <div className="flex items-center gap-2 text-[#8a6a24]">
              <AlertTriangle size={14} />
              <p className="text-[9.5px] font-bold">Hati-hati dengan ambang</p>
            </div>
            <p className="mt-1.5 text-[8px] leading-relaxed text-ink/60">
              Menurunkan ambang checker membuat lebih banyak payout ditahan. Menaikkannya mengurangi kontrol internal.
              Diskusikan dengan finance sebelum mengubah.
            </p>
          </section>

          <section className="rounded-[22px] border border-line/60 bg-paper/45 p-4">
            <div className="flex items-center gap-2">
              <ScrollText size={13} className="text-muted" />
              <p className="text-[9px] font-bold">Jejak audit</p>
            </div>
            <p className="mt-1.5 text-[8px] leading-relaxed text-muted">
              Setiap penyimpanan konfigurasi mencatat aktor, waktu, dan field yang berubah. Lihat di halaman audit log.
            </p>
            <Link href="/admin/audit" className="mt-2 inline-flex items-center gap-1 text-[8px] font-semibold underline underline-offset-2">
              Buka audit log <ArrowUpRight size={9} />
            </Link>
          </section>

          <div className="flex items-center justify-center gap-1.5 text-[7.5px] text-muted">
            <Sparkles size={10} className="text-clay" /> Sirkula Ops · versi demo
          </div>
        </aside>
      </div>
    </div>
  );
}
