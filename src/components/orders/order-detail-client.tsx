"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Copy,
  CreditCard,
  MapPin,
  MessageCircle,
  Package,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import { sellers } from "@/lib/data";
import { DISPUTE_REASONS, ORDER_STATUS_META } from "@/lib/catalog";
import { cn, formatDate, formatDateTime, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { Avatar, ConditionPill, Countdown, Modal, StatusPill, VerifiedMark } from "@/components/ui";

export function OrderDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const orders = useAppStore((s) => s.orders);
  const disputes = useAppStore((s) => s.disputes);
  const confirmReceipt = useAppStore((s) => s.confirmReceipt);
  const openDispute = useAppStore((s) => s.openDispute);
  const payOrders = useAppStore((s) => s.payOrders);
  const ensureConversation = useAppStore((s) => s.ensureConversation);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reason, setReason] = useState(DISPUTE_REASONS[0]);
  const [note, setNote] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewNote, setReviewNote] = useState("");

  const order = orders.find((o) => o.id === id);
  const seller = sellers.find((s) => s.id === order?.sellerId);
  const dispute = disputes.find((d) => d.id === order?.disputeId);

  if (!order) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="eyebrow">Pesanan tidak ditemukan</p>
        <h1 className="display mt-3 text-5xl">Sudah kembali ke beranda?</h1>
        <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-muted">
          Kode pesanan mungkin berubah atau data demo sudah direset.
        </p>
        <Link href="/pesanan" className="btn btn-ink mt-7">
          Lihat semua pesanan
        </Link>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status];
  const isDelivered = order.status === "DELIVERED";
  const isActive = ["WAITING_PAYMENT", "PAID_IN_ESCROW", "SHIPPED", "DELIVERED"].includes(order.status);

  function chatSeller() {
    const conversationId = ensureConversation(order!.items[0].productId);
    router.push(`/chat?c=${conversationId}`);
  }

  function submitDispute() {
    if (note.trim().length < 10) {
      toast("Ceritakan masalahnya minimal 10 karakter", { tone: "error" });
      return;
    }
    const disputeCode = openDispute(order!.id, reason, note.trim());
    setDisputeOpen(false);
    setNote("");
    toast("Sengketa dibuka", {
      description: `${disputeCode} · escrow dibekukan, CS akan meninjau.`,
      tone: "info",
    });
  }

  return (
    <div className="container-x pb-24 pt-5 sm:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[10px] text-muted">
          <Link href="/pesanan" className="transition hover:text-ink">
            Pesanan
          </Link>
          <ChevronRight size={11} />
          <span className="font-mono text-ink">{order.code}</span>
        </div>
        <button type="button" onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-muted hover:text-ink">
          <ArrowLeft size={12} /> Kembali
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-5 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow">Detail pesanan</p>
          <h1 className="display mt-3 text-[42px] leading-[0.95] sm:text-[56px]">
            {order.status === "COMPLETED"
              ? "Sudah tuntas."
              : order.status === "DISPUTED"
                ? "Sedang kami jaga."
                : order.status === "DELIVERED"
                  ? "Sudah sampai?"
                  : order.status === "SHIPPED"
                    ? "Sedang di jalan."
                    : "Kami siapkan."}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill label={meta.label} tone={meta.tone} dot={meta.dot} className="px-3 py-2 text-[10px]" />
          {order.paymentStatus === "PAID" ? (
            <span className="rounded-full border border-line bg-paper/60 px-3 py-2 text-[9px] font-semibold text-muted">
              {order.paymentMethod}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
        <div className="space-y-4">
          {isDelivered ? (
            <section className="flex flex-col justify-between gap-4 rounded-[26px] border border-olive/25 bg-olive-soft/55 p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper text-olive">
                  <PackageCheck size={18} />
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-olive">Paket sudah tiba di alamatmu</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-olive/80">
                    Cek barang dengan teliti. Konfirmasi terima untuk meneruskan dana ke penjual.
                  </p>
                  {order.autoCompleteAt ? (
                    <Countdown target={order.autoCompleteAt} className="mt-2 text-[10px] text-olive/90" />
                  ) : null}
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => setDisputeOpen(true)} className="btn btn-outline btn-sm h-9">
                  Komplain
                </button>
                <button type="button" onClick={() => setConfirmOpen(true)} className="btn btn-ink btn-sm h-9">
                  Konfirmasi terima
                </button>
              </div>
            </section>
          ) : null}

          {order.status === "DISPUTED" ? (
            <section className="overflow-hidden rounded-[26px] border border-clay/25 bg-clay-soft/50">
              <div className="flex flex-wrap items-start justify-between gap-3 p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper text-clay">
                    <AlertTriangle size={18} />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-bold text-clay">Sengketa sedang ditinjau CS</p>
                    <p className="mt-1 text-[10px] leading-relaxed text-ink/65">
                      {dispute?.reason ?? "Dana di escrow dibekukan sampai keputusan dibuat."}
                    </p>
                  </div>
                </div>
                {dispute ? (
                  <div className="text-right">
                    <p className="font-mono text-[9px] text-muted">{dispute.code}</p>
                    <Countdown target={dispute.slaDueAt} compact className="mt-1 text-[10px] font-semibold text-clay" />
                  </div>
                ) : null}
              </div>
              {dispute ? (
                <div className="grid gap-0 border-t border-clay/15 text-[10px] sm:grid-cols-3">
                  {[
                    { label: "Dana ditahan", value: formatIDR(order.total) },
                    { label: "Status", value: "Investigasi CS" },
                    { label: "Prioritas", value: dispute.priority },
                  ].map((item) => (
                    <div key={item.label} className="border-b border-clay/10 px-5 py-3 sm:border-b-0 sm:border-r sm:last:border-r-0">
                      <p className="text-[8.5px] uppercase tracking-[0.1em] text-muted">{item.label}</p>
                      <p className="mt-0.5 font-semibold capitalize">{item.value}</p>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="border-t border-clay/15 bg-paper/40 px-5 py-3 text-[9.5px] text-muted">
                Update terakhir akan dikirim lewat pesan. Kamu juga bisa menghubungi CS dari chat.
              </div>
            </section>
          ) : null}

          {order.status === "RETURN_REQUIRED" ? (
            <section className="flex items-start gap-3 rounded-[26px] border border-clay/25 bg-clay-soft/45 p-5">
              <RotateCcw size={18} className="mt-0.5 shrink-0 text-clay" />
              <div>
                <p className="text-[12px] font-bold text-clay">Barang perlu dikembalikan</p>
                <p className="mt-1 text-[10px] leading-relaxed text-ink/65">
                  Ikuti instruksi CS dan unggah resi retur sebelum batas waktu. Refund diproses setelah
                  barang kembali ke penjual.
                </p>
              </div>
            </section>
          ) : null}

          {order.status === "WAITING_PAYMENT" ? (
            <section className="flex flex-col justify-between gap-4 rounded-[26px] border border-[#b98527]/30 bg-butter/50 p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <Clock3 size={18} className="mt-0.5 shrink-0 text-[#8a6a24]" />
                <div>
                  <p className="text-[12px] font-bold text-[#8a6a24]">Menunggu pembayaran</p>
                  <p className="mt-1 text-[10px] text-ink/60">Selesaikan pembayaran agar stok tidak dilepas.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  payOrders([order.id]);
                  toast("Pembayaran berhasil", { description: "Dana kini aman di escrow." });
                }}
                className="btn btn-ink btn-sm h-9"
              >
                <CreditCard size={13} /> Bayar sekarang
              </button>
            </section>
          ) : null}

          {/* Items */}
          <section className="overflow-hidden rounded-[26px] border border-line/70 bg-paper/65">
            <header className="flex items-center justify-between gap-3 border-b border-line/60 px-5 py-4">
              <h2 className="text-[13px] font-bold">Barang pesanan</h2>
              <span className="text-[9px] text-muted">{order.items.length} item</span>
            </header>
            <div className="divide-y divide-line/60">
              {order.items.map((item) => (
                <div key={item.productId} className="flex gap-3.5 p-4 sm:p-5">
                  <Link href={`/produk/${item.productId}`} className="relative h-[84px] w-[76px] shrink-0 overflow-hidden rounded-2xl bg-sand">
                    <Image src={item.image} alt={item.title} fill sizes="76px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/produk/${item.productId}`} className="text-[12.5px] font-semibold leading-snug hover:underline">
                      {item.title}
                    </Link>
                    <div className="mt-1.5 flex items-center gap-2">
                      <ConditionPill condition={item.condition} className="px-2 py-0.5 text-[8px]" />
                      <span className="text-[9px] text-muted">Qty 1</span>
                    </div>
                    <p className="mt-auto pt-2 text-[13px] font-bold">{formatIDR(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line/60 bg-cream/30 px-5 py-3.5">
              <dl className="space-y-2 text-[10.5px]">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-semibold">{formatIDR(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Ongkir · {order.courier}</dt>
                  <dd className="font-semibold">{formatIDR(order.shipping)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Biaya layanan</dt>
                  <dd className="font-semibold">{formatIDR(order.fee)}</dd>
                </div>
                <div className="flex justify-between border-t border-line/70 pt-2 text-[12px]">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-bold">{formatIDR(order.total)}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Timeline */}
          <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-bold">Perjalanan pesanan</h2>
              <span className="text-[9px] text-muted">Waktu Jakarta</span>
            </div>
            <ol className="mt-5">
              {order.timeline.map((event, index) => {
                const isLast = index === order.timeline.length - 1;
                const done = event.state === "done";
                const active = event.state === "active";
                const danger = event.state === "danger";
                return (
                  <li key={`${event.label}-${index}`} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {!isLast ? (
                      <span
                        className={cn(
                          "absolute left-[9px] top-5 h-[calc(100%-12px)] w-px",
                          done ? "bg-ink/30" : "bg-line",
                        )}
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative z-10 mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                        done
                          ? "border-ink bg-ink text-paper"
                          : active
                            ? "border-olive bg-olive text-paper"
                            : danger
                              ? "border-clay bg-clay text-paper"
                              : "border-line bg-paper text-muted",
                      )}
                    >
                      {done ? <Check size={10} strokeWidth={3} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                    </span>
                    <div className="min-w-0 flex-1 pb-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <p className={cn("text-[11.5px] font-semibold", !done && !active && !danger && "text-muted")}>
                          {event.label}
                        </p>
                        <p className="text-[8.5px] text-muted">
                          {event.at === "—" ? "" : formatDateTime(event.at)}
                        </p>
                      </div>
                      {event.note ? <p className="mt-1 text-[9.5px] leading-relaxed text-muted">{event.note}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Shipping */}
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[26px] border border-line/70 bg-paper/65 p-5">
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-muted" />
                <h2 className="text-[12px] font-bold">Alamat pengiriman</h2>
              </div>
              <p className="mt-3 text-[11.5px] font-semibold">{order.buyerName}</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{order.address}</p>
              {order.note ? (
                <p className="mt-3 rounded-xl bg-cream/70 px-3 py-2 text-[9.5px] leading-relaxed text-muted">
                  Catatan: {order.note}
                </p>
              ) : null}
            </div>

            <div className="rounded-[26px] border border-line/70 bg-paper/65 p-5">
              <div className="flex items-center gap-2">
                <Truck size={14} className="text-muted" />
                <h2 className="text-[12px] font-bold">Pengiriman</h2>
              </div>
              <p className="mt-3 text-[11.5px] font-semibold">{order.courier}</p>
              {order.awb ? (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-cream/70 px-3 py-2">
                  <span className="font-mono text-[10px]">{order.awb}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(order.awb ?? "");
                        toast("Nomor resi disalin");
                      } catch {
                        toast("Gagal menyalin resi", { tone: "error" });
                      }
                    }}
                    className="text-muted hover:text-ink"
                    aria-label="Salin resi"
                  >
                    <Copy size={12} />
                  </button>
                </div>
              ) : (
                <p className="mt-2 text-[10px] text-muted">Resi akan muncul setelah penjual mengirim paket.</p>
              )}
              {order.shippedAt ? (
                <p className="mt-2 text-[9px] text-muted">Dikirim {formatDateTime(order.shippedAt)}</p>
              ) : null}
            </div>
          </section>

          {order.status === "COMPLETED" ? (
            <section className="flex flex-col justify-between gap-4 rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-[12px] font-bold">Transaksi selesai</p>
                <p className="mt-1 text-[10px] text-muted">
                  Dana sudah diteruskan ke penjual pada {formatDateTime(order.completedAt ?? order.createdAt)}.
                </p>
              </div>
              <button type="button" onClick={() => setReviewOpen(true)} className="btn btn-outline btn-sm h-9 shrink-0">
                <Star size={13} /> Beri ulasan
              </button>
            </section>
          ) : null}
        </div>

        {/* Sidebar */}
        <aside className="space-y-3.5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[26px] border border-line/70 bg-paper p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-bold">Ringkasan</h2>
              <span className="font-mono text-[8.5px] text-muted">{order.paymentRef}</span>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-muted">Status pembayaran</span>
                <span className="font-semibold">{order.paymentStatus === "PAID" ? "Lunas" : "Menunggu"}</span>
              </div>
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-muted">Metode</span>
                <span className="font-semibold">{order.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-muted">Dibuat</span>
                <span className="font-semibold">{formatDate(order.createdAt)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-olive-soft/55 p-4">
              <div className="flex items-center gap-1.5 text-olive">
                <ShieldCheck size={14} />
                <p className="text-[10.5px] font-bold">
                  {order.escrowStatus === "HELD"
                    ? "Dana ditahan di escrow"
                    : order.escrowStatus === "FROZEN"
                      ? "Dana dibekukan"
                      : order.escrowStatus === "RELEASED"
                        ? "Dana sudah diteruskan"
                        : order.escrowStatus === "REFUNDED"
                          ? "Dana dikembalikan"
                          : "Menunggu pembayaran"}
                </p>
              </div>
              <p className="mt-1.5 text-[9px] leading-relaxed text-olive/75">
                {order.escrowStatus === "HELD"
                  ? "Kamu bisa konfirmasi atau komplain sampai batas waktu setelah barang tiba."
                  : order.escrowStatus === "FROZEN"
                    ? "Dana tetap aman sampai sengketa selesai."
                    : order.escrowStatus === "RELEASED"
                      ? "Terima kasih sudah menyelesaikan transaksi."
                      : order.escrowStatus === "REFUNDED"
                        ? "Refund sudah diproses ke saldo pembeli."
                        : "Selesaikan pembayaran untuk mengamankan barang."}
              </p>
            </div>

            <div className="mt-4 flex items-end justify-between border-t border-line/70 pt-4">
              <span className="text-[11px] font-semibold">Total</span>
              <span className="text-[23px] font-bold tracking-[-0.05em]">{formatIDR(order.total)}</span>
            </div>
          </div>

          {seller ? (
            <div className="rounded-[26px] border border-line/70 bg-paper/65 p-5">
              <p className="eyebrow">Penjual</p>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={seller.name} tone={seller.tone} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-[12px] font-bold">{seller.name}</p>
                    {seller.verified ? <VerifiedMark className="text-[8px]" /> : null}
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-[9px] text-muted">
                    <Star size={9} className="fill-[#b98527] text-[#b98527]" /> {seller.rating} · {seller.sold} terjual
                  </p>
                </div>
              </div>
              <button type="button" onClick={chatSeller} className="btn btn-outline mt-4 h-9 w-full text-[11px]">
                <MessageCircle size={13} /> Hubungi penjual
              </button>
            </div>
          ) : null}

          <div className="rounded-[26px] border border-line/60 bg-butter/40 p-5">
            <div className="flex items-center gap-2">
              <AlertTriangle size={14} className="text-[#8a6a24]" />
              <p className="text-[11px] font-bold">Ada masalah?</p>
            </div>
            <p className="mt-2 text-[9.5px] leading-relaxed text-muted">
              Jangan bertransaksi di luar Sirkula. Laporkan permintaan transfer pribadi ke CS agar
              perlindungan escrow tetap berlaku.
            </p>
            <Link href="/chat" className="mt-3 inline-flex items-center gap-1 text-[9.5px] font-semibold underline underline-offset-4">
              Buka pusat bantuan <ArrowUpRight size={11} />
            </Link>
          </div>
        </aside>
      </div>

      {isActive ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line/60 bg-paper/40 px-4 py-3 text-[9.5px] text-muted">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-olive" /> Escrow aktif · dana tidak bisa dicairkan penjual
          </span>
          <Link href="/pesanan" className="font-semibold text-ink hover:underline">
            Kembali ke semua pesanan
          </Link>
        </div>
      ) : null}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Konfirmasi barang diterima?"
        description="Dana akan diteruskan ke penjual dan pesanan ditandai selesai. Pastikan kamu sudah memeriksa barang."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setConfirmOpen(false)} className="btn btn-outline">
              Belum, cek lagi
            </button>
            <button
              type="button"
              onClick={() => {
                confirmReceipt(order.id);
                setConfirmOpen(false);
                toast("Pesanan selesai", { description: "Dana diteruskan ke penjual.", tone: "success" });
              }}
              className="btn btn-ink"
            >
              <Check size={14} /> Ya, konfirmasi
            </button>
          </div>
        }
      >
        <div className="rounded-2xl bg-cream/60 p-4">
          <p className="text-[9px] uppercase tracking-[0.1em] text-muted">Pesanan</p>
          <p className="mt-1 text-[12px] font-semibold">{order.items[0]?.title}</p>
          <div className="mt-3 flex justify-between text-[11px]">
            <span className="text-muted">Dana dilepas</span>
            <span className="font-bold">{formatIDR(order.total)}</span>
          </div>
        </div>
      </Modal>

      <Modal
        open={disputeOpen}
        onClose={() => setDisputeOpen(false)}
        title="Ajukan komplain"
        description="Escrow akan dibekukan. Tim CS meninjau dalam 1 × 24 jam kerja dan akan menghubungi kedua pihak."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDisputeOpen(false)} className="btn btn-outline">
              Batal
            </button>
            <button type="button" onClick={submitDispute} className="btn btn-clay">
              Kirim komplain
            </button>
          </div>
        }
      >
        <p className="label">Apa masalahnya?</p>
        <div className="space-y-2">
          {DISPUTE_REASONS.map((item) => (
            <label
              key={item}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-[11.5px] transition",
                reason === item ? "border-ink bg-cream" : "border-line hover:border-ink/30",
              )}
            >
              <input type="radio" name="dispute-reason" checked={reason === item} onChange={() => setReason(item)} className="accent-ink" />
              {item}
            </label>
          ))}
        </div>
        <label className="label mt-4">Ceritakan detailnya</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Jelaskan kondisi barang, perbedaan dari deskripsi, dan bukti yang kamu punya…"
          className="field-area min-h-[110px]"
        />
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-clay-soft/60 px-3.5 py-3 text-[9px] leading-relaxed text-clay">
          <AlertTriangle size={12} className="mt-0.5 shrink-0" />
          Komplain palsu dapat membatasi akun. Sertakan foto atau video unboxing jika ada.
        </div>
      </Modal>

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Bagaimana pengalamanmu?"
        description="Ulasan membantu pembeli lain dan penjual yang jujur."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewOpen(false)} className="btn btn-outline">
              Nanti
            </button>
            <button
              type="button"
              onClick={() => {
                setReviewOpen(false);
                toast("Terima kasih atas ulasanmu", { description: "Ulasan akan tampil setelah ditinjau.", tone: "success" });
              }}
              className="btn btn-ink"
            >
              Kirim ulasan
            </button>
          </div>
        }
      >
        <div className="flex justify-center gap-2 py-3">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={cn("transition", star <= rating ? "text-[#b98527]" : "text-line hover:text-[#b98527]/50")}
              aria-label={`${star} bintang`}
            >
              <Star size={30} className={star <= rating ? "fill-current" : ""} strokeWidth={1.4} />
            </button>
          ))}
        </div>
        <textarea
          value={reviewNote}
          onChange={(e) => setReviewNote(e.target.value)}
          placeholder="Barang sesuai deskripsi? Packing aman? Ceritakan singkat…"
          className="field-area min-h-[100px]"
        />
      </Modal>
    </div>
  );
}
