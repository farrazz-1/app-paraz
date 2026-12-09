"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Clock3,
  Eye,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Package,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { sellers } from "@/lib/data";
import { CATEGORY_NAME, CONDITION_META, DISPUTE_REASONS } from "@/lib/catalog";
import { cn, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { Avatar, ConditionPill, Countdown, Modal, Stars, VerifiedMark } from "@/components/ui";
import { ProductCard } from "@/components/product-card";

const ESCROW_STEPS = [
  { icon: ShieldCheck, title: "Bayar dengan aman", desc: "Dana masuk rekening bersama." },
  { icon: Package, title: "Penjual kirim", desc: "Resi terlacak otomatis." },
  { icon: Check, title: "Barang tiba", desc: "Kamu punya waktu untuk cek." },
  { icon: Sparkles, title: "Dana diteruskan", desc: "Penjual dibayar setelahnya." },
];

export function ProductDetail({ id }: { id: string }) {
  const router = useRouter();
  const products = useAppStore((s) => s.products);
  const liked = useAppStore((s) => s.liked.includes(id));
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);
  const addToCart = useAppStore((s) => s.addToCart);
  const ensureConversation = useAppStore((s) => s.ensureConversation);
  const conversations = useAppStore((s) => s.conversations);
  const [activeImage, setActiveImage] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(DISPUTE_REASONS[0]);
  const [reportNote, setReportNote] = useState("");

  const product = products.find((p) => p.id === id);
  const seller = sellers.find((s) => s.id === product?.sellerId);
  const accepted = conversations.find(
    (c) => c.productId === id && c.acceptedOffer && !c.acceptedOffer.checkedOut,
  )?.acceptedOffer;

  const similar = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (p) =>
          p.id !== product.id &&
          p.status === "ACTIVE" &&
          (p.category === product.category || p.sellerId === product.sellerId),
      )
      .slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="eyebrow">Barang tidak ditemukan</p>
        <h1 className="display mt-3 text-5xl">Sudah pindah tangan?</h1>
        <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-muted">
          Listing ini mungkin sudah terjual, diarsipkan, atau tidak tersedia lagi.
        </p>
        <Link href="/jelajah" className="btn btn-ink mt-7">
          Jelajah barang lain
        </Link>
      </div>
    );
  }

  const condition = CONDITION_META[product.condition];
  const isActive = product.status === "ACTIVE";
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  const weightKg = (product.weightGram / 1000).toFixed(product.weightGram < 1000 ? 2 : 1);

  function openChat() {
    const convId = ensureConversation(product!.id);
    router.push(`/chat?c=${convId}`);
  }

  function buyNow() {
    if (!isActive) return;
    const query = accepted ? `&offer=${accepted.amount}` : "";
    router.push(`/checkout?produk=${product!.id}${query}`);
  }

  return (
    <div className="pb-24 lg:pb-0">
      <div className="container-x pt-5 max-lg:bg-ink max-lg:pt-4 sm:pt-7">
        <div className="flex items-center justify-between gap-4 max-lg:mb-4">
          <div className="flex items-center gap-2 text-[10.5px] text-muted max-lg:hidden">
            <Link href="/" className="transition hover:text-ink">
              Beranda
            </Link>
            <span>/</span>
            <Link href={`/jelajah?kategori=${product.category}`} className="transition hover:text-ink">
              {CATEGORY_NAME[product.category]}
            </Link>
            <span className="hidden sm:inline">/</span>
            <span className="hidden max-w-[220px] truncate text-ink sm:inline">{product.title}</span>
          </div>
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center gap-1.5 text-[10.5px] font-semibold text-muted transition hover:text-ink max-lg:order-first max-lg:rounded-full max-lg:border max-lg:border-paper/20 max-lg:bg-paper/10 max-lg:px-3.5 max-lg:py-2 max-lg:text-paper max-lg:backdrop-blur-md max-lg:hover:bg-paper max-lg:hover:text-ink"
          >
            <ArrowLeft size={13} /> Kembali
          </button>
        </div>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1.03fr_0.97fr] lg:gap-12 xl:gap-16">
          {/* Gallery */}
          <div className="max-lg:pb-12 lg:sticky lg:top-24 lg:self-start">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-ink/40 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.7)] lg:aspect-[4/5] lg:rounded-[32px]">
              <Image
                src={product.images[activeImage] ?? product.images[0]}
                alt={product.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
              <div className="absolute left-4 top-4 flex flex-col items-start gap-2">
                <ConditionPill condition={product.condition} className="bg-paper/90 backdrop-blur" />
                {discount > 0 ? (
                  <span className="rounded-full bg-honey/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-ink backdrop-blur">
                    Hemat {discount}%
                  </span>
                ) : null}
              </div>
              <div className="absolute right-4 top-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const nowLiked = toggleWishlist(product.id);
                    toast(nowLiked ? "Disimpan ke favorit" : "Dihapus dari favorit", {
                      tone: nowLiked ? "success" : "info",
                    });
                  }}
                  className="grid h-10 w-10 place-items-center rounded-full bg-paper/90 text-ink backdrop-blur transition hover:bg-paper"
                  aria-label={liked ? "Hapus dari favorit" : "Simpan ke favorit"}
                >
                  <Heart size={17} className={cn(liked && "fill-clay text-clay")} strokeWidth={1.7} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.href);
                      toast("Tautan disalin", { description: "Bagikan barang ini ke temanmu." });
                    } catch {
                      toast("Gagal menyalin tautan", { tone: "error" });
                    }
                  }}
                  className="grid h-10 w-10 place-items-center rounded-full bg-paper/90 text-ink backdrop-blur transition hover:bg-paper"
                  aria-label="Bagikan"
                >
                  <Share2 size={16} strokeWidth={1.7} />
                </button>
              </div>
              {isActive && product.images.length > 1 ? (
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-[9px] font-semibold text-paper">
                  <span className="rounded-full bg-ink/45 px-2.5 py-1 backdrop-blur">
                    {activeImage + 1} / {product.images.length}
                  </span>
                  <span className="rounded-full bg-ink/45 px-2.5 py-1 backdrop-blur">
                    {condition.label}
                  </span>
                </div>
              ) : null}
            </div>

            {product.images.length > 1 ? (
              <div className="no-scrollbar mt-4 flex gap-2.5 overflow-x-auto">
                {product.images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={cn(
                      "relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 transition lg:h-20 lg:w-20",
                      activeImage === index ? "border-honey" : "border-transparent opacity-60 hover:opacity-100",
                    )}
                    aria-label={`Foto ${index + 1}`}
                  >
                    <Image src={image} alt="" fill sizes="(max-width: 1024px) 64px, 80px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-4 hidden items-center gap-4 rounded-2xl border border-line/70 bg-paper/50 px-4 py-3 text-[10.5px] text-muted lg:flex">
              <span className="flex items-center gap-1.5">
                <Eye size={13} /> {product.views} dilihat
              </span>
              <span className="h-3 w-px bg-line" />
              <span className="flex items-center gap-1.5">
                <Heart size={13} /> {product.likes + (liked ? 1 : 0)} disimpan
              </span>
              <span className="h-3 w-px bg-line" />
              <span className="flex items-center gap-1.5">
                <Clock3 size={13} /> Tayang sejak {new Date(product.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long" })}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col max-lg:-mx-5 max-lg:-mt-16 max-lg:rounded-t-[32px] max-lg:bg-cream max-lg:px-6 max-lg:pb-8 max-lg:pt-5 max-lg:text-ink max-lg:shadow-[0_-30px_60px_-40px_rgba(0,0,0,0.5)]">
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-line lg:hidden" />
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="eyebrow">{CATEGORY_NAME[product.category]}</span>
              <span className="h-1 w-1 rounded-full bg-line" />
              <span className="flex items-center gap-1 text-[10.5px] text-muted">
                <MapPin size={11} /> {product.city}
              </span>
              {product.negotiable ? (
                <span className="rounded-full bg-clay-soft px-2.5 py-1 text-[9px] font-bold text-clay">
                  Bisa nego
                </span>
              ) : (
                <span className="rounded-full bg-cream px-2.5 py-1 text-[9px] font-semibold text-muted">
                  Harga tetap
                </span>
              )}
            </div>

            <h1 className="mt-4 text-[28px] font-bold leading-[1.1] tracking-[-0.045em] sm:text-[36px]">
              {product.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
              <span className="text-[30px] font-bold tracking-[-0.05em] sm:text-[34px]">
                {formatIDR(accepted?.amount ?? product.price)}
              </span>
              {product.originalPrice ? (
                <span className="pb-1 text-[13px] text-muted line-through">
                  {formatIDR(product.originalPrice)}
                </span>
              ) : null}
              {accepted ? (
                <span className="mb-1 flex items-center gap-1 rounded-full bg-olive-soft px-2.5 py-1 text-[9px] font-bold text-olive">
                  <Check size={10} strokeWidth={3} /> Harga nego disetujui
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-[11px] text-muted">
              {isActive
                ? "Belum termasuk ongkir & biaya layanan · dilindungi escrow"
                : "Barang ini sudah tidak tersedia untuk dibeli."}
            </p>

            {accepted ? (
              <div className="mt-5 flex flex-col gap-2.5 rounded-2xl border border-olive/25 bg-olive-soft/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-olive">Penawaranmu disetujui penjual</p>
                  <p className="mt-1 text-[10px] text-olive/80">
                    Harga terkunci sementara. Selesaikan checkout sebelum masa berlaku habis.
                  </p>
                </div>
                <Countdown target={accepted.expiresAt} compact className="shrink-0 text-[13px] font-bold text-olive" />
              </div>
            ) : null}

            {!isActive ? (
              <div className="mt-5 rounded-2xl bg-cream px-4 py-3 text-[11px] text-muted">
                Status listing: <span className="font-semibold text-ink">{product.status.replaceAll("_", " ")}</span>
              </div>
            ) : null}

            <div className="mt-6 flex flex-col gap-2.5 max-lg:hidden sm:flex-row">
              <button type="button" onClick={buyNow} disabled={!isActive} className="btn btn-honey btn-lg flex-1">
                <ShoppingBag size={16} />
                Beli sekarang
              </button>
              <button
                type="button"
                onClick={openChat}
                disabled={!isActive}
                className="btn btn-outline btn-lg flex-1"
              >
                <MessageCircle size={16} />
                {product.negotiable ? "Tawar harga" : "Tanya penjual"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const result = addToCart(product.id);
                  toast(result.message, { tone: result.ok ? "success" : "info" });
                }}
                disabled={!isActive}
                className="btn btn-outline btn-lg w-full sm:w-14 sm:px-0"
                aria-label="Masukkan keranjang"
              >
                <ShoppingBag size={17} />
                <span className="sm:hidden">Masukkan keranjang</span>
              </button>
            </div>

            {product.minOffer && product.negotiable ? (
              <p className="mt-2.5 flex items-center gap-1.5 text-[10px] text-muted">
                <Sparkles size={11} className="text-clay" />
                Penjual menerima tawaran mulai {formatIDR(product.minOffer)}.
              </p>
            ) : null}

            {/* Seller */}
            {seller ? (
              <div className="mt-6 flex items-center gap-3.5 rounded-[22px] border border-line/70 bg-paper/55 p-4">
                <Avatar name={seller.name} tone={seller.tone} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-bold">{seller.name}</p>
                    {seller.verified ? <VerifiedMark /> : null}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-muted">
                    <Stars rating={seller.rating} count={seller.reviews} />
                    <span>·</span>
                    <span>{seller.sold} terjual</span>
                    <span>·</span>
                    <span>balas {seller.responseTime}</span>
                  </div>
                  <p className="mt-1.5 text-[10px] text-muted">Bergabung {seller.joinedAt} · {seller.city}</p>
                </div>
                <button
                  type="button"
                  onClick={openChat}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper text-ink transition hover:border-ink"
                  aria-label="Chat penjual"
                >
                  <MessageCircle size={15} />
                </button>
              </div>
            ) : null}

            {/* Escrow */}
            <div className="mt-4 rounded-[22px] border border-olive/20 bg-olive-soft/40 p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-olive" />
                <p className="text-[11.5px] font-bold text-olive">Transaksi ini dilindungi escrow</p>
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {ESCROW_STEPS.map((step, index) => (
                  <div key={step.title} className="flex gap-2">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-paper/80 text-[8px] font-bold text-olive">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[9.5px] font-semibold text-ink/80">{step.title}</p>
                      <p className="mt-0.5 text-[8.5px] leading-snug text-muted">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Details */}
            <div className="mt-8 divide-y divide-line/70 border-y border-line/70">
              <section className="py-5">
                <h2 className="text-[12px] font-bold">Deskripsi</h2>
                <p className="mt-2.5 text-[12.5px] leading-[1.8] text-ink/75">{product.description}</p>
              </section>

              <section className="py-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[12px] font-bold">Catatan minus & kelengkapan</h2>
                  <span className={cn("rounded-full px-2 py-1 text-[8.5px] font-bold", condition.tone)}>
                    {condition.label}
                  </span>
                </div>
                <div className="mt-3 rounded-2xl bg-clay-soft/60 p-4">
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-clay">Kondisi apa adanya</p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-ink/75">{product.minusNotes}</p>
                </div>
                <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
                  <span className="font-semibold text-ink">Kelengkapan:</span> {product.completeness}
                </p>
                <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
                  Standar kondisi Sirkula: {condition.description}
                </p>
              </section>

              <section className="py-5">
                <h2 className="text-[12px] font-bold">Spesifikasi</h2>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
                  {product.specs.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-[9px] uppercase tracking-[0.1em] text-muted">{spec.label}</dt>
                      <dd className="mt-0.5 text-[11.5px] font-medium">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="py-5">
                <h2 className="text-[12px] font-bold">Pengiriman</h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 rounded-2xl bg-cream/60 p-3">
                    <Truck size={15} className="mt-0.5 shrink-0 text-muted" />
                    <div>
                      <p className="text-[10.5px] font-semibold">Dikirim dari {product.city}</p>
                      <p className="mt-0.5 text-[9.5px] leading-snug text-muted">
                        Berat {weightKg} kg · kurir J&T, SiCepat, Anteraja
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-2xl bg-cream/60 p-3">
                    <RotateCcw size={15} className="mt-0.5 shrink-0 text-muted" />
                    <div>
                      <p className="text-[10.5px] font-semibold">Komplain 2 × 24 jam</p>
                      <p className="mt-0.5 text-[9.5px] leading-snug text-muted">
                        Dana tetap di escrow sampai kamu konfirmasi.
                      </p>
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-[10px] text-muted">
                  Pickup di {product.pickup}. Detail ongkir dihitung saat checkout.
                </p>
              </section>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="flex items-center gap-1.5 text-[10px] text-muted transition hover:text-clay"
              >
                <Flag size={11} /> Laporkan iklan
              </button>
              <span className="flex items-center gap-1.5 text-[9.5px] text-muted">
                <BadgeCheck size={12} className="text-olive" /> Listing diperiksa manual
              </span>
            </div>

            <div className="mt-4 rounded-2xl border border-line/70 px-4 py-3">
              <p className="text-[10px] font-semibold">Jangan bertransaksi di luar Sirkula</p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
                Transfer langsung atau COD di luar platform tidak tercakup perlindungan escrow.
                Laporkan penjual yang meminta pembayaran pribadi.
              </p>
            </div>
          </div>
        </div>
      </div>

      {similar.length > 0 ? (
        <section className="container-x mt-16 border-t border-ink/10 pt-10 sm:mt-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Mungkin kamu suka</p>
              <h2 className="mt-2 text-[26px] font-bold tracking-[-0.045em] sm:text-[32px]">
                Barang lain dengan cerita serupa.
              </h2>
            </div>
            <Link
              href={`/jelajah?kategori=${product.category}`}
              className="hidden items-center gap-1.5 text-[11px] font-semibold sm:flex"
            >
              Lihat semua <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
            {similar.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Mobile buy bar */}
      <div className="fixed inset-x-3 bottom-3 z-[70] flex items-center gap-2 rounded-full border border-ink/10 bg-paper/95 p-2 pl-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.35)] backdrop-blur-xl lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="text-[9px] text-muted">Harga</p>
          <p className="truncate text-[13.5px] font-bold tracking-[-0.03em]">
            {formatIDR(accepted?.amount ?? product.price)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const result = addToCart(product.id);
            toast(result.message, { tone: result.ok ? "success" : "info" });
          }}
          disabled={!isActive}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition hover:border-ink"
          aria-label="Masukkan keranjang"
        >
          <ShoppingBag size={15} />
        </button>
        <button type="button" onClick={openChat} disabled={!isActive} className="btn btn-outline btn-sm h-10">
          Tawar
        </button>
        <button type="button" onClick={buyNow} disabled={!isActive} className="btn btn-honey btn-sm h-10 px-5">
          Beli
        </button>
      </div>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Laporkan iklan ini"
        description="Tim moderasi akan meninjau laporanmu dalam 1 × 24 jam. Identitasmu tetap rahasia."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportOpen(false)} className="btn btn-outline">
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                setReportOpen(false);
                setReportNote("");
                toast("Laporan diterima", {
                  description: "Tim moderasi akan meninjau listing ini.",
                  tone: "info",
                });
              }}
              className="btn btn-ink"
            >
              Kirim laporan
            </button>
          </div>
        }
      >
        <p className="label">Alasan</p>
        <div className="space-y-2">
          {["Barang palsu atau replika", "Foto tidak sesuai barang", "Indikasi penipuan", "Barang terlarang", "Lainnya"].map(
            (reason) => (
              <label
                key={reason}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-[12px] transition",
                  reportReason === reason ? "border-ink bg-cream" : "border-line hover:border-ink/30",
                )}
              >
                <input
                  type="radio"
                  name="report"
                  checked={reportReason === reason}
                  onChange={() => setReportReason(reason)}
                  className="accent-ink"
                />
                {reason}
              </label>
            ),
          )}
        </div>
        <label className="label mt-4">Catatan tambahan</label>
        <textarea
          value={reportNote}
          onChange={(e) => setReportNote(e.target.value)}
          placeholder="Ceritakan singkat apa yang kamu temukan…"
          className="field-area"
        />
      </Modal>
    </div>
  );
}
