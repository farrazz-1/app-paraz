"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  BookOpenCheck,
  Check,
  ChevronRight,
  Clock3,
  Eye,
  Landmark,
  Package,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { sellers, staff } from "@/lib/data";
import { DISPUTE_STATUS_META, ORDER_STATUS_META, PRODUCT_STATUS_META } from "@/lib/catalog";
import { cn, formatCompactIDR, formatIDR, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { Avatar, Countdown, StatusPill } from "@/components/ui";

const VOLUME = [42, 54, 47, 68, 62, 81, 74];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export default function AdminOverviewPage() {
  const products = useAppStore((s) => s.products);
  const orders = useAppStore((s) => s.orders);
  const disputes = useAppStore((s) => s.disputes);
  const payouts = useAppStore((s) => s.payouts);
  const kyc = useAppStore((s) => s.kycSubmissions);
  const appUsers = useAppStore((s) => s.appUsers);
  const auditLogs = useAppStore((s) => s.auditLogs);
  const wallet = useAppStore((s) => s.wallet);

  const pendingModeration = products.filter((p) => p.status === "PENDING_REVIEW");
  const openDisputes = disputes
    .filter((d) => d.status === "OPEN" || d.status === "PENDING_CHECKER")
    .sort((a, b) => new Date(a.slaDueAt).getTime() - new Date(b.slaDueAt).getTime());
  const pendingPayouts = payouts.filter((p) => p.status === "PENDING_MAKER" || p.status === "PENDING_CHECKER");
  const pendingKyc = kyc.filter((k) => k.status === "PENDING");
  const gmv = orders.reduce((sum, order) => sum + order.total, 0);
  const activeOrders = orders.filter((o) => ["PAID_IN_ESCROW", "SHIPPED", "DELIVERED"].includes(o.status));
  const riskLogs = auditLogs.filter((log) => log.risk).slice(0, 4);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        kicker="Operasi hari ini · Senin, 7 Desember 2026"
        title={
          <>
            Semua antrean,
            <br />
            <span className="italic">satu pandangan.</span>
          </>
        }
        description="Prioritaskan SLA yang paling dekat, jaga keputusan tetap bisa diaudit. Aksi sensitif butuh maker-checker."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/moderasi" className="btn btn-ink btn-sm h-9">
              <BookOpenCheck size={13} /> Mulai moderasi
            </Link>
            <Link href="/admin/sengketa" className="btn btn-outline btn-sm h-9">
              <AlertTriangle size={13} /> Sengketa
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {[
          { label: "GMV tercatat", value: formatIDR(gmv), note: "5 pesanan demo", icon: Wallet, trend: "+8,4%", up: true },
          { label: "Dana escrow", value: formatIDR(wallet.escrow), note: "dana ditahan", icon: ShieldCheck, trend: "Aman", up: true },
          { label: "Antrean moderasi", value: String(pendingModeration.length), note: "SLA 30 menit", icon: BookOpenCheck, trend: "Perlu aksi", up: false },
          { label: "Sengketa terbuka", value: String(openDisputes.length), note: `${openDisputes.filter((d) => d.priority === "kritis").length} kritis`, icon: AlertTriangle, trend: "Perlu aksi", up: false },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[20px] border border-line/70 bg-paper p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-cream text-muted"><stat.icon size={14} /></span>
              <span className={cn("flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[7.5px] font-bold", stat.up ? "bg-olive-soft text-olive" : "bg-clay-soft text-clay")}>
                {stat.up ? <TrendingUp size={8} /> : <Clock3 size={8} />} {stat.trend}
              </span>
            </div>
            <p className="mt-3 text-[20px] font-bold tracking-[-0.045em] sm:text-[22px]">{stat.value}</p>
            <p className="mt-0.5 text-[8.5px] text-muted">{stat.label} · {stat.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_330px]">
        <div className="space-y-4">
          <section className="overflow-hidden rounded-[22px] border border-line/70 bg-paper">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 px-4 py-3.5 sm:px-5">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Antrean prioritas</p>
                <h3 className="mt-1 text-[13px] font-bold tracking-[-0.02em]">Sengketa dengan SLA terdekat</h3>
              </div>
              <Link href="/admin/sengketa" className="flex items-center gap-1 text-[9px] font-semibold">
                Semua sengketa <ArrowUpRight size={11} />
              </Link>
            </header>
            <div className="divide-y divide-line/60">
              {openDisputes.slice(0, 3).map((dispute) => {
                const meta = DISPUTE_STATUS_META[dispute.status];
                return (
                  <Link key={dispute.id} href={`/admin/sengketa/${dispute.id}`} className="flex flex-col gap-3 px-4 py-3.5 transition hover:bg-cream/35 sm:flex-row sm:items-center sm:px-5">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                      <Image src={dispute.image} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-[10.5px] font-semibold">{dispute.title}</p>
                        {dispute.priority !== "normal" ? (
                          <span className={cn("rounded-full px-1.5 py-0.5 text-[7px] font-bold uppercase", dispute.priority === "kritis" ? "bg-clay text-paper" : "bg-butter text-[#8a6a24]")}>
                            {dispute.priority}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-[8.5px] text-muted">
                        {dispute.code} · {dispute.buyerName} vs {dispute.sellerName}
                      </p>
                      <p className="mt-1 line-clamp-1 text-[8.5px] text-muted/80">{dispute.reason}</p>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line/50 pt-2.5 sm:border-t-0 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <StatusPill label={meta.label} tone={meta.tone} dot={meta.dot} className="mb-1 px-2 py-0.5 text-[7.5px]" />
                        <Countdown target={dispute.slaDueAt} compact className="text-[9px] font-semibold text-clay" />
                      </div>
                      <ChevronRight size={14} className="text-muted" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="overflow-hidden rounded-[22px] border border-line/70 bg-paper">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 px-4 py-3.5 sm:px-5">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Moderasi</p>
                <h3 className="mt-1 text-[13px] font-bold tracking-[-0.02em]">Listing menunggu review</h3>
              </div>
              <Link href="/admin/moderasi" className="flex items-center gap-1 text-[9px] font-semibold">
                Buka antrean <ArrowUpRight size={11} />
              </Link>
            </header>
            <div className="divide-y divide-line/60">
              {pendingModeration.slice(0, 3).map((product) => {
                const seller = sellers.find((s) => s.id === product.sellerId);
                return (
                  <Link key={product.id} href={`/admin/moderasi/${product.id}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-cream/35 sm:px-5">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                      <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10.5px] font-semibold">{product.title}</p>
                      <p className="mt-0.5 text-[8.5px] text-muted">
                        {seller?.name ?? "Penjual baru"} · {formatIDR(product.price)} · {relativeTime(product.createdAt)}
                      </p>
                      <p className="mt-1 text-[8px] text-[#8a6a24]">SLA review 30 menit · {product.images.length} foto</p>
                    </div>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-muted"><Eye size={12} /></span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
            <div className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Volume pesanan</p>
                  <h3 className="mt-1 text-[13px] font-bold">7 hari terakhir</h3>
                </div>
                <span className="flex items-center gap-1 text-[8.5px] font-semibold text-olive"><TrendingUp size={10} /> 12,8%</span>
              </div>
              <div className="mt-5 flex h-28 items-end gap-2.5">
                {VOLUME.map((value, index) => (
                  <div key={DAYS[index]} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex w-full flex-1 items-end">
                      <div className={cn("w-full rounded-t-md transition", index === VOLUME.length - 2 ? "bg-ink" : "bg-sand hover:bg-sand/70")} style={{ height: `${value}%` }} />
                    </div>
                    <span className="text-[7px] text-muted">{DAYS[index]}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-line/60 pt-3 text-[8px] text-muted">
                <span>Rata-rata 61 pesanan/hari</span>
                <span className="font-semibold text-ink">432 pesanan</span>
              </div>
            </div>

            <div className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Kesehatan platform</p>
              <div className="mt-4 space-y-4">
                {[
                  { label: "Penyelesaian tanpa sengketa", value: "98,6%", width: "98%" },
                  { label: "Moderasi < 30 menit", value: "92,4%", width: "92%" },
                  { label: "Payout tepat waktu", value: "99,1%", width: "99%" },
                  { label: "Pembeli puas", value: "96,8%", width: "97%" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-[8.5px]">
                      <span className="text-muted">{item.label}</span>
                      <span className="font-bold">{item.value}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream">
                      <div className="h-full rounded-full bg-olive" style={{ width: item.width }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-[22px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Antrean lain</p>
              <Users size={13} className="text-muted" />
            </div>
            <div className="mt-3 space-y-1">
              {[
                { href: "/admin/payout", label: "Payout menunggu", value: pendingPayouts.length, icon: Banknote },
                { href: "/admin/kyc", label: "KYC menunggu", value: pendingKyc.length, icon: BadgeCheck },
                { href: "/admin/pengguna", label: "Pengguna aktif", value: appUsers.filter((u) => u.status === "ACTIVE").length, icon: Users },
                { href: "/admin/ledger", label: "Ledger flagged", value: useAppStore.getState().ledger.filter((l) => l.status === "FLAGGED").length, icon: Landmark },
              ].map((item) => (
                <Link key={item.href} href={item.href} className="flex items-center gap-2.5 rounded-xl px-2 py-2.5 transition hover:bg-cream">
                  <item.icon size={13} className="text-muted" />
                  <span className="flex-1 text-[9.5px] font-medium">{item.label}</span>
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-cream px-1.5 text-[8.5px] font-bold">{item.value}</span>
                  <ChevronRight size={11} className="text-muted" />
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Staf bertugas</p>
              <span className="text-[8px] text-muted">4 orang</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {staff.map((person) => (
                <div key={person.id} className="flex items-center gap-2.5">
                  <div className="relative">
                    <Avatar name={person.name} tone={person.role === "Finance" ? "#5c6b73" : person.role === "Super Admin" ? "#5f6c51" : "#b4512f"} size="sm" />
                    <span className={cn("absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-2 border-paper", person.status === "online" ? "bg-[#7d9060]" : person.status === "away" ? "bg-[#b98527]" : "bg-line")} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[9.5px] font-semibold">{person.name}</p>
                    <p className="text-[7.5px] text-muted">{person.role} · {person.shift}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Aktivitas sensitif</p>
              <Link href="/admin/audit" className="text-[8px] font-semibold underline underline-offset-2">Semua</Link>
            </div>
            <div className="mt-3 space-y-3">
              {riskLogs.map((log) => (
                <div key={log.id} className="flex gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-clay-soft text-clay"><ShieldCheck size={10} /></span>
                  <div className="min-w-0">
                    <p className="truncate text-[8.5px] font-semibold">{log.action.replaceAll("_", " ")}</p>
                    <p className="mt-0.5 line-clamp-2 text-[7.5px] leading-relaxed text-muted">{log.detail}</p>
                    <p className="mt-0.5 text-[7px] text-muted/70">{log.actor} · {relativeTime(log.at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[22px] bg-ink p-4 text-paper">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-paper/40">Pengingat shift</p>
            <p className="mt-2 font-serif text-[20px] leading-tight">SLA moderasi 30 menit. Jangan biarkan antrean menua.</p>
            <p className="mt-2 text-[8px] leading-relaxed text-paper/45">
              Ambil lease 15 menit saat mulai review agar tidak dobel dengan moderator lain.
            </p>
            <Link href="/admin/moderasi" className="mt-3 inline-flex items-center gap-1 text-[8.5px] font-semibold text-butter">
              Buka antrean <ArrowRight size={10} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
