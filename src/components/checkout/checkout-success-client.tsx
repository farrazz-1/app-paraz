"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { sellers } from "@/lib/data";
import { formatDateTime, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { Avatar } from "@/components/ui";

export function CheckoutSuccessClient() {
  const params = useSearchParams();
  const orders = useAppStore((s) => s.orders);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const ids = (params.get("ids") ?? "").split(",").filter(Boolean);
  const created = useMemo(
    () => orders.filter((order) => ids.length > 0 && ids.includes(order.id)),
    [ids, orders],
  );
  const first = created[0];
  const subtotal = created.reduce((sum, order) => sum + order.subtotal, 0);
  const total = created.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="container-x pb-20 pt-8 sm:pt-12">
      <div className="mx-auto max-w-3xl">
        <div className="relative overflow-hidden rounded-[34px] border border-line/70 bg-paper px-6 py-10 text-center shadow-soft sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-olive-soft/70 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-butter/70 blur-3xl" />

          <div className="relative">
            <span className="animate-check mx-auto grid h-20 w-20 place-items-center rounded-full bg-ink text-paper shadow-[0_20px_45px_-18px_rgba(23,21,15,0.5)]">
              <Check size={33} strokeWidth={2.4} />
            </span>
            <p className="eyebrow mt-7 justify-center">Pembayaran diterima</p>
            <h1 className="display mt-4 text-[50px] leading-[0.95] sm:text-[68px]">
              Tenang, sudah
              <br />
              <span className="italic text-clay">diamankan.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[12.5px] leading-relaxed text-muted">
              {mounted && created.length > 0
                ? `Dana ${formatIDR(total)} ditahan di escrow Sirkula. Penjual sudah mendapat notifikasi untuk menyiapkan paketmu.`
                : "Pembayaranmu sudah diterima dan ditahan di escrow Sirkula sampai barang tiba."}
            </p>

            {first ? (
              <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-line bg-cream/60 px-4 py-2">
                <span className="text-[9px] uppercase tracking-[0.12em] text-muted">Kode pesanan</span>
                <span className="font-mono text-[11px] font-bold">{first.code}</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(created.map((o) => o.code).join(", "));
                      toast("Kode pesanan disalin");
                    } catch {
                      toast("Gagal menyalin kode", { tone: "error" });
                    }
                  }}
                  className="text-muted transition hover:text-ink"
                  aria-label="Salin kode pesanan"
                >
                  <Copy size={12} />
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {mounted && created.length > 0 ? (
          <div className="mt-5 space-y-4">
            {created.map((order) => {
              const seller = sellers.find((s) => s.id === order.sellerId);
              return (
                <div key={order.id} className="rounded-[26px] border border-line/70 bg-paper/70 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 pb-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={seller?.name ?? "Penjual"} tone={seller?.tone} size="sm" />
                      <div>
                        <p className="text-[11px] font-bold">{seller?.name ?? "Penjual"}</p>
                        <p className="mt-0.5 text-[9px] text-muted">{order.code}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-olive-soft px-2.5 py-1.5 text-[9px] font-bold text-olive">
                      Dana di escrow
                    </span>
                  </div>

                  <div className="mt-4 flex gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-sand">
                      <Image src={order.items[0]?.image ?? ""} alt="" fill sizes="64px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold">{order.items[0]?.title}</p>
                      {order.items.length > 1 ? (
                        <p className="mt-0.5 text-[9.5px] text-muted">+{order.items.length - 1} barang lainnya</p>
                      ) : null}
                      <p className="mt-1.5 text-[9.5px] text-muted">
                        {order.courier} · {order.paymentMethod}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-bold">{formatIDR(order.total)}</p>
                      <p className="mt-1 text-[8.5px] text-muted">{formatDateTime(order.paidAt ?? order.createdAt)}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-line/60 pt-4">
                    <p className="flex items-center gap-1.5 text-[9.5px] text-muted">
                      <Truck size={12} /> Penjual menyiapkan paket · batas kirim 2 × 24 jam
                    </p>
                    <Link href={`/pesanan/${order.id}`} className="btn btn-outline btn-sm h-8">
                      Lacak <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-line/60 bg-cream/45 px-5 py-4">
              <div>
                <p className="text-[9px] uppercase tracking-[0.12em] text-muted">Total dibayar</p>
                <p className="mt-1 text-[20px] font-bold tracking-[-0.04em]">{formatIDR(total)}</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-[0.12em] text-muted">Subtotal barang</p>
                <p className="mt-1 text-[13px] font-semibold">{formatIDR(subtotal)}</p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: PackageCheck,
              title: "Penjual menyiapkan",
              body: "Paket disiapkan dalam 2 × 24 jam kerja.",
            },
            {
              icon: Truck,
              title: "Lacak pengiriman",
              body: "Resi muncul di detail pesanan saat dikirim.",
            },
            {
              icon: ShieldCheck,
              title: "Konfirmasi & cair",
              body: "Dana diteruskan setelah kamu konfirmasi.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-[22px] border border-line/60 bg-paper/45 p-4">
              <item.icon size={16} className="text-olive" strokeWidth={1.7} />
              <p className="mt-3 text-[11px] font-semibold">{item.title}</p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href={first ? `/pesanan/${first.id}` : "/pesanan"} className="btn btn-ink">
            Lihat pesanan <ArrowRight size={15} />
          </Link>
          <Link href="/jelajah" className="btn btn-outline">
            Jelajah lagi
          </Link>
          <Link href="/chat" className="btn btn-ghost">
            <MessageCircle size={15} /> Buka pesan
          </Link>
        </div>

        <div className="mt-7 flex items-center justify-center gap-2 text-center text-[9px] text-muted">
          <Sparkles size={12} className="text-clay" />
          Terima kasih sudah memberi barang ini babak baru.
        </div>
      </div>
    </div>
  );
}
