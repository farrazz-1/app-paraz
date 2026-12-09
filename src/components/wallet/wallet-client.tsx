"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Check,
  ChevronRight,
  Clock3,
  CreditCard,
  Landmark,
  LockKeyhole,
  Plus,
  ShieldCheck,
  Sparkles,
  Wallet as WalletIcon,
} from "lucide-react";
import { PAYOUT_STATUS_META } from "@/lib/catalog";
import { cn, formatDate, formatDateTime, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { EmptyState, Modal, Spinner, StatusPill } from "@/components/ui";

type Filter = "semua" | "masuk" | "keluar";

export function WalletClient() {
  const wallet = useAppStore((s) => s.wallet);
  const user = useAppStore((s) => s.user);
  const payouts = useAppStore((s) => s.payouts);
  const settings = useAppStore((s) => s.settings);
  const requestPayout = useAppStore((s) => s.requestPayout);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [filter, setFilter] = useState<Filter>("semua");
  const [loading, setLoading] = useState(false);

  const pending = payouts.filter(
    (p) => p.fromUser && ["PENDING_MAKER", "PENDING_CHECKER", "PROCESSING"].includes(p.status),
  );
  const latestCompleted = payouts.find((p) => p.fromUser && p.status === "COMPLETED");
  const transactions = useMemo(
    () =>
      wallet.transactions.filter((tx) => {
        if (filter === "masuk") return tx.amount > 0;
        if (filter === "keluar") return tx.amount < 0;
        return true;
      }),
    [filter, wallet.transactions],
  );

  const incoming = wallet.transactions.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const outgoing = wallet.transactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);

  function submitWithdraw() {
    const value = Number(amount.replace(/\D/g, ""));
    if (value < 50_000) {
      toast("Minimal pencairan Rp 50.000", { tone: "error" });
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      const result = requestPayout(value);
      setLoading(false);
      if (!result.ok) {
        toast(result.message, { tone: "error" });
        return;
      }
      setWithdrawOpen(false);
      setAmount("");
      toast("Permintaan pencairan dikirim", {
        description: "Maker-checker finance akan memproses dalam 1 × 24 jam kerja.",
        tone: "success",
      });
    }, 700);
  }

  return (
    <div className="container-x pb-24 pt-6 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-1.5">
            <ShieldCheck size={11} className="text-olive" /> Dompet penjual
          </p>
          <h1 className="display mt-3 text-[46px] sm:text-[62px]">Hasil jerih payah.</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/jual" className="btn btn-outline btn-sm h-9">
            Ruang penjual
          </Link>
          <button type="button" onClick={() => setWithdrawOpen(true)} className="btn btn-ink btn-sm h-9" disabled={pending.length > 0}>
            <Plus size={13} /> Tarik saldo
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="relative overflow-hidden rounded-[26px] bg-ink p-5 text-paper sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-butter/10 blur-2xl" />
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-paper/45">Siap ditarik</p>
          <p className="mt-3 text-[34px] font-bold tracking-[-0.055em]">{formatIDR(wallet.available)}</p>
          <button type="button" onClick={() => setWithdrawOpen(true)} disabled={pending.length > 0} className="btn btn-cream btn-sm mt-4 h-9">
            <Banknote size={13} /> Cairkan ke bank
          </button>
          <p className="mt-3 flex items-center gap-1 text-[8.5px] text-paper/40">
            <LockKeyhole size={9} /> Hanya bisa ke rekening atas namamu
          </p>
        </div>

        <div className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">Dana di escrow</p>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-olive-soft text-olive"><ShieldCheck size={13} /></span>
          </div>
          <p className="mt-3 text-[28px] font-bold tracking-[-0.05em]">{formatIDR(wallet.escrow)}</p>
          <p className="mt-2 text-[9.5px] leading-relaxed text-muted">
            Dari transaksi yang sedang berjalan. Otomatis masuk saldo setelah pembeli konfirmasi.
          </p>
          <Link href="/jual" className="mt-3 inline-flex items-center gap-1 text-[9px] font-semibold underline underline-offset-4">
            Lihat transaksi <ArrowUpRight size={10} />
          </Link>
        </div>

        <div className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">Sedang ditahan</p>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-butter text-[#8a6a24]"><Clock3 size={13} /></span>
          </div>
          <p className="mt-3 text-[28px] font-bold tracking-[-0.05em]">{formatIDR(wallet.hold)}</p>
          <p className="mt-2 text-[9.5px] leading-relaxed text-muted">
            Pencairan yang sedang diproses atau dana yang dibekukan karena sengketa.
          </p>
          <p className="mt-3 text-[8.5px] text-muted">Terakhir cair: {latestCompleted ? formatDate(latestCompleted.completedAt ?? latestCompleted.requestedAt) : "—"}</p>
        </div>
      </div>

      {pending.length > 0 ? (
        <div className="mt-4 space-y-2">
          {pending.map((payout) => {
            const meta = PAYOUT_STATUS_META[payout.status];
            return (
              <div key={payout.id} className="flex flex-col justify-between gap-3 rounded-[20px] border border-line/70 bg-butter/35 px-4 py-3.5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5">
                  <Clock3 size={15} className="mt-0.5 shrink-0 text-[#8a6a24]" />
                  <div>
                    <p className="text-[10.5px] font-semibold">Pencairan {formatIDR(payout.amount)} sedang diproses</p>
                    <p className="mt-0.5 text-[9px] text-muted">
                      Diminta {formatDateTime(payout.requestedAt)} · {payout.bankMasked} · maker-checker
                    </p>
                  </div>
                </div>
                <StatusPill label={meta.label} tone={meta.tone} dot={meta.dot} className="self-start sm:self-auto" />
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_320px] lg:gap-8">
        <section>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Mutasi saldo</p>
              <h2 className="mt-2 text-[24px] font-bold tracking-[-0.04em]">Cerita angka.</h2>
            </div>
            <div className="flex gap-1 rounded-full border border-line/70 bg-paper/50 p-1">
              {(["semua", "masuk", "keluar"] as Filter[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={cn("rounded-full px-3 py-1.5 text-[9px] font-semibold capitalize transition", filter === item ? "bg-ink text-paper" : "text-muted hover:text-ink")}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex gap-4 border-y border-line/60 py-3 text-[9.5px] text-muted">
            <span className="flex items-center gap-1"><ArrowDownLeft size={11} className="text-olive" /> Masuk <b className="text-ink">{formatIDR(incoming)}</b></span>
            <span className="flex items-center gap-1"><ArrowUpRight size={11} className="text-clay" /> Keluar <b className="text-ink">{formatIDR(outgoing)}</b></span>
          </div>

          {transactions.length > 0 ? (
            <div className="mt-3 divide-y divide-line/60 rounded-[24px] border border-line/70 bg-paper/55">
              {transactions.map((tx) => {
                const isIn = tx.amount > 0;
                return (
                  <div key={tx.id} className="flex items-center gap-3 px-4 py-4 sm:px-5">
                    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", isIn ? "bg-olive-soft text-olive" : "bg-cream text-muted")}>
                      {isIn ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-semibold">{tx.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[8.5px] text-muted">
                        <span>{formatDateTime(tx.at)}</span>
                        <span className="h-2 w-px bg-line" />
                        <span className="font-mono">{tx.ref}</span>
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className={cn("text-[11.5px] font-bold", isIn ? "text-olive" : "text-ink")}>
                        {isIn ? "+" : "−"}{formatIDR(Math.abs(tx.amount))}
                      </p>
                      <span className={cn("mt-0.5 inline-block text-[8px] font-medium", tx.status === "SELESAI" ? "text-olive" : tx.status === "DIPROSES" ? "text-[#8a6a24]" : "text-clay")}>
                        {tx.status.toLowerCase()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState className="mt-4" icon={<WalletIcon size={20} />} title="Belum ada mutasi." description="Transaksi pertamamu akan muncul di sini." />
          )}
        </section>

        <aside className="space-y-3.5">
          <div className="rounded-[24px] border border-line/70 bg-paper p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Rekening pencairan</p>
              <span className="text-[8px] font-semibold text-olive">Terverifikasi</span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-cream"><Landmark size={17} className="text-muted" /></span>
              <div>
                <p className="text-[11px] font-bold">{user.bankName}</p>
                <p className="mt-0.5 text-[10px] text-muted">{user.bankMasked}</p>
                <p className="text-[8.5px] text-muted">a.n. {user.name}</p>
              </div>
            </div>
            <Link href="/akun" className="mt-4 flex items-center justify-between border-t border-line/60 pt-3 text-[9px] font-semibold">
              Kelola rekening <ChevronRight size={11} />
            </Link>
          </div>

          <div className="rounded-[24px] border border-line/70 bg-paper/65 p-5">
            <p className="eyebrow">Cara pencairan</p>
            <div className="mt-3 space-y-3">
              {[
                { n: "1", title: "Ajukan nominal", body: "Minimal Rp 50.000 dan tidak melebihi saldo siap tarik." },
                { n: "2", title: "Review maker", body: "Finance memeriksa rekening dan asal dana." },
                { n: "3", title: "Checker untuk nominal besar", body: `Di atas ${formatIDR(settings.payoutThreshold)} butuh persetujuan kedua.` },
                { n: "4", title: "Dana dikirim", body: "1 × 24 jam kerja ke rekening terverifikasi." },
              ].map((step) => (
                <div key={step.n} className="flex gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cream text-[8px] font-bold">{step.n}</span>
                  <div>
                    <p className="text-[9.5px] font-semibold">{step.title}</p>
                    <p className="mt-0.5 text-[8.5px] leading-relaxed text-muted">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] bg-olive-soft/60 p-5">
            <Sparkles size={15} className="text-olive" />
            <p className="mt-2 font-serif text-[21px] leading-tight text-olive">Dana aman karena ditahan escrow.</p>
            <p className="mt-2 text-[9px] leading-relaxed text-olive/75">
              Kamu tidak perlu menagih pembeli. Setelah barang tiba dan dikonfirmasi, saldo masuk otomatis.
            </p>
          </div>

          {user.kycStatus !== "TERVERIFIKASI" ? (
            <div className="rounded-[24px] border border-clay/20 bg-clay-soft/55 p-5">
              <p className="text-[10px] font-bold text-clay">Verifikasi diperlukan</p>
              <p className="mt-1 text-[9px] leading-relaxed text-ink/60">Selesaikan KYC sebelum mencairkan saldo.</p>
              <Link href="/akun" className="btn btn-outline btn-sm mt-3 h-8 text-[9px]">Mulai verifikasi</Link>
            </div>
          ) : null}
        </aside>
      </div>

      <Modal
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        title="Tarik saldo"
        description="Pencairan hanya dapat dikirim ke rekening yang sudah diverifikasi."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setWithdrawOpen(false)} className="btn btn-outline">
              Batal
            </button>
            <button type="button" onClick={submitWithdraw} disabled={loading} className="btn btn-ink">
              {loading ? <><Spinner /> Mengirim…</> : <>Ajukan pencairan <ArrowUpRight size={14} /></>}
            </button>
          </div>
        }
      >
        <div className="flex items-center gap-3 rounded-2xl bg-cream/65 p-4">
          <Landmark size={18} className="text-muted" />
          <div>
            <p className="text-[11px] font-bold">{user.bankName}</p>
            <p className="mt-0.5 text-[10px] text-muted">{user.bankMasked} · a.n. {user.name}</p>
          </div>
          <span className="ml-auto flex items-center gap-1 text-[8.5px] font-semibold text-olive"><Check size={10} /> Terverifikasi</span>
        </div>

        <label className="label mt-4">Nominal pencairan</label>
        <div className="mt-1.5 flex h-14 items-center rounded-2xl border border-line bg-paper px-4 focus-within:border-ink">
          <span className="text-[14px] font-semibold text-muted">Rp</span>
          <input
            value={amount ? Number(amount).toLocaleString("id-ID") : ""}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            placeholder="0"
            autoFocus
            className="w-full bg-transparent px-2 text-[24px] font-bold tracking-[-0.04em] outline-none"
            aria-label="Nominal pencairan"
          />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <p className="text-[9px] text-muted">Tersedia {formatIDR(wallet.available)}</p>
          <div className="flex gap-1.5">
            {[0.25, 0.5, 1].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setAmount(String(Math.floor((wallet.available * pct) / 1000) * 1000))}
                className="rounded-full bg-cream px-2.5 py-1 text-[8.5px] font-medium text-muted hover:text-ink"
              >
                {pct === 1 ? "Semua" : `${pct * 100}%`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-butter/50 px-3.5 py-3 text-[9px] leading-relaxed text-[#8a6a24]">
          <CreditCard size={13} className="mt-0.5 shrink-0" />
          Pencairan di atas {formatIDR(settings.payoutThreshold)} memerlukan persetujuan maker dan checker.
          Dana akan ditahan dari saldo siap tarik selama proses.
        </div>
      </Modal>
    </div>
  );
}
