"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Minus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { sellers } from "@/lib/data";
import { CATEGORY_NAME, CONDITION_META } from "@/lib/catalog";
import { cn, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { Avatar, ConditionPill, EmptyState, VerifiedMark } from "@/components/ui";

export function CartClient() {
  const router = useRouter();
  const cart = useAppStore((s) => s.cart);
  const products = useAppStore((s) => s.products);
  const settings = useAppStore((s) => s.settings);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const toggleCartItem = useAppStore((s) => s.toggleCartItem);
  const liked = useAppStore((s) => s.liked);
  const [note, setNote] = useState("");

  const lines = useMemo(
    () =>
      cart
        .map((line) => {
          const product = products.find((p) => p.id === line.productId);
          const seller = sellers.find((s) => s.id === product?.sellerId);
          return { line, product, seller };
        })
        .filter((entry) => entry.product),
    [cart, products],
  );

  const groups = useMemo(() => {
    const map = new Map<string, typeof lines>();
    lines.forEach((entry) => {
      const key = entry.product!.sellerId;
      map.set(key, [...(map.get(key) ?? []), entry]);
    });
    return Array.from(map.entries());
  }, [lines]);

  const selected = lines.filter((entry) => entry.line.selected);
  const subtotal = selected.reduce((sum, entry) => sum + (entry.product?.price ?? 0), 0);
  const sellerCount = new Set(selected.map((entry) => entry.product?.sellerId)).size;
  const shippingEstimate = sellerCount * 18_000;
  const fee = selected.length > 0 ? Math.max(1_000, Math.round((subtotal * settings.feePercent) / 100)) : 0;
  const total = subtotal + shippingEstimate + fee;
  const allSelected = lines.length > 0 && lines.every((entry) => entry.line.selected);

  function toggleAll() {
    lines.forEach((entry) => {
      if (entry.line.selected !== !allSelected) toggleCartItem(entry.product!.id);
    });
  }

  function goCheckout() {
    if (selected.length === 0) {
      toast("Pilih minimal satu barang untuk checkout", { tone: "error" });
      return;
    }
    router.push("/checkout");
  }

  if (lines.length === 0) {
    return (
      <div className="container-x pb-20 pt-10 sm:pt-14">
        <div className="mx-auto max-w-xl">
          <p className="eyebrow text-center">Keranjang</p>
          <h1 className="display mt-4 text-center text-[52px] sm:text-[66px]">Masih kosong.</h1>
          <p className="mx-auto mt-4 max-w-sm text-center text-[13px] leading-relaxed text-muted">
            Barang yang kamu simpan akan muncul di sini. Mulai dari satu barang yang ingin
            diberi babak baru.
          </p>
          <div className="mt-8">
            <EmptyState
              icon={<ShoppingBag size={22} />}
              title="Belum ada barang di keranjang"
              description="Jelajah kurasi minggu ini, atau lihat lagi barang yang kamu simpan."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Link href="/jelajah" className="btn btn-ink">
                    Mulai jelajah <ArrowRight size={15} />
                  </Link>
                  <Link href="/favorit" className="btn btn-outline">
                    <Heart size={15} /> Favorit
                  </Link>
                </div>
              }
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x pb-24 pt-6 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-7">
        <div>
          <p className="eyebrow">Keranjang · {lines.length} barang</p>
          <h1 className="display mt-3 text-[46px] sm:text-[62px]">Lanjutkan cerita.</h1>
        </div>
        <Link href="/jelajah" className="inline-flex items-center gap-2 text-[11px] font-semibold text-muted hover:text-ink">
          <ArrowLeft size={13} /> Lanjut jelajah
        </Link>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_370px] xl:grid-cols-[1fr_400px] lg:gap-10">
        <div>
          <div className="flex items-center justify-between rounded-2xl border border-line/70 bg-paper/55 px-4 py-3">
            <button type="button" onClick={toggleAll} className="flex items-center gap-2.5 text-[11px] font-semibold">
              <span
                className={cn(
                  "grid h-5 w-5 place-items-center rounded-md border transition",
                  allSelected ? "border-ink bg-ink text-paper" : "border-line text-transparent",
                )}
              >
                <Check size={11} strokeWidth={3} />
              </span>
              Pilih semua
            </button>
            <span className="text-[10px] text-muted">Dijual oleh {groups.length} penjual</span>
          </div>

          <div className="mt-4 space-y-4">
            {groups.map(([sellerId, entries]) => {
              const seller = sellers.find((s) => s.id === sellerId);
              const groupSelected = entries.filter((entry) => entry.line.selected).length;
              return (
                <section key={sellerId} className="overflow-hidden rounded-[26px] border border-line/70 bg-paper/60">
                  <header className="flex items-center justify-between gap-3 border-b border-line/60 px-4 py-3.5 sm:px-5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar name={seller?.name ?? "Penjual"} tone={seller?.tone} size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-[12px] font-bold">{seller?.name ?? "Penjual"}</p>
                          {seller?.verified ? <VerifiedMark className="hidden sm:inline-flex" /> : null}
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-muted">
                          <Truck size={10} /> Dikirim dari {seller?.city ?? "Indonesia"}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-cream px-2.5 py-1 text-[9px] text-muted">
                      {groupSelected}/{entries.length} dipilih
                    </span>
                  </header>

                  <div className="divide-y divide-line/60">
                    {entries.map(({ line, product }) => {
                      if (!product) return null;
                      return (
                        <article
                          key={product.id}
                          className={cn(
                            "flex gap-3.5 p-4 transition sm:gap-4 sm:p-5",
                            !line.selected && "opacity-55",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => toggleCartItem(product.id)}
                            className={cn(
                              "mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition",
                              line.selected ? "border-ink bg-ink text-paper" : "border-line text-transparent",
                            )}
                            aria-label={line.selected ? "Batalkan pilihan" : "Pilih barang"}
                          >
                            <Check size={11} strokeWidth={3} />
                          </button>

                          <Link
                            href={`/produk/${product.id}`}
                            className="relative h-[92px] w-[78px] shrink-0 overflow-hidden rounded-2xl bg-sand sm:h-[110px] sm:w-[96px]"
                          >
                            <Image
                              src={product.images[0]}
                              alt={product.title}
                              fill
                              sizes="96px"
                              className="object-cover transition duration-500 hover:scale-105"
                            />
                          </Link>

                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                                  {CATEGORY_NAME[product.category]}
                                </p>
                                <Link
                                  href={`/produk/${product.id}`}
                                  className="mt-1 block text-[12.5px] font-semibold leading-snug hover:underline sm:text-[13.5px]"
                                >
                                  {product.title}
                                </Link>
                                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                  <ConditionPill condition={product.condition} className="px-2 py-0.5 text-[8.5px]" />
                                  <span className="text-[9.5px] text-muted">{product.city}</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  removeFromCart(product.id);
                                  toast("Barang dihapus dari keranjang", { tone: "info" });
                                }}
                                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-clay"
                                aria-label={`Hapus ${product.title}`}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
                              <span className="text-[10px] leading-relaxed text-muted">
                                + estimasi ongkir di checkout
                              </span>
                              <p className="text-[14px] font-bold tracking-[-0.03em]">{formatIDR(product.price)}</p>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  <footer className="flex items-center gap-2 border-t border-line/60 bg-cream/35 px-4 py-2.5 text-[9.5px] text-muted">
                    <ShieldCheck size={12} className="text-olive" />
                    Dana ditahan escrow sampai kamu konfirmasi barang tiba.
                  </footer>
                </section>
              );
            })}
          </div>

          <div className="mt-5 rounded-[22px] border border-line/70 bg-paper/45 px-4 py-3">
            <label htmlFor="cart-note" className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
              Catatan untuk penjual <span className="font-normal normal-case tracking-normal">(opsional)</span>
            </label>
            <input
              id="cart-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: tolong packing bubble wrap tambahan"
              className="mt-2 h-10 w-full border-b border-line bg-transparent text-[12px] outline-none placeholder:text-muted/60 focus:border-ink"
            />
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[28px] border border-line/70 bg-paper p-5 shadow-soft sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold tracking-[-0.03em]">Ringkasan</h2>
              <span className="rounded-full bg-cream px-2.5 py-1 text-[9px] font-semibold text-muted">
                {selected.length} barang
              </span>
            </div>

            <dl className="mt-5 space-y-3 text-[11.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-semibold">{formatIDR(subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">
                  Ongkir estimasi {sellerCount > 1 ? `· ${sellerCount} paket` : ""}
                </dt>
                <dd className="font-semibold">{formatIDR(shippingEstimate)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Biaya layanan ({settings.feePercent}%)</dt>
                <dd className="font-semibold">{formatIDR(fee)}</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-end justify-between border-t border-line/70 pt-4">
              <span className="text-[12px] font-semibold">Total</span>
              <span className="text-[25px] font-bold tracking-[-0.05em]">{formatIDR(total)}</span>
            </div>

            <button
              type="button"
              onClick={goCheckout}
              disabled={selected.length === 0}
              className="btn btn-ink mt-5 w-full"
            >
              Checkout ({selected.length}) <ArrowRight size={15} />
            </button>

            <div className="mt-4 flex items-start gap-2 rounded-2xl bg-olive-soft/50 px-3.5 py-3 text-[9.5px] leading-relaxed text-olive">
              <ShieldCheck size={14} className="mt-0.5 shrink-0" />
              <p>
                Pembayaranmu disimpan di rekening bersama. Penjual baru menerima dana setelah
                barang sampai dan kamu konfirmasi.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line/60 pt-4 text-center">
              {[
                { icon: ShieldCheck, label: "Escrow" },
                { icon: Truck, label: "Terlacak" },
                { icon: Heart, label: "Dikurasi" },
              ].map((item) => (
                <div key={item.label}>
                  <item.icon size={14} className="mx-auto text-muted" strokeWidth={1.6} />
                  <p className="mt-1 text-[8.5px] text-muted">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {liked.length > 0 ? (
            <div className="mt-4 rounded-[22px] border border-line/70 bg-paper/45 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">Disimpan sebelumnya</p>
              <div className="mt-3 flex items-center -space-x-2">
                {liked.slice(0, 4).map((id) => {
                  const product = products.find((p) => p.id === id);
                  if (!product) return null;
                  return (
                    <Link
                      key={id}
                      href={`/produk/${id}`}
                      className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-paper bg-sand"
                    >
                      <Image src={product.images[0]} alt="" fill sizes="40px" className="object-cover" />
                    </Link>
                  );
                })}
                <Link href="/favorit" className="pl-4 text-[10px] font-semibold underline underline-offset-4">
                  Lihat favorit
                </Link>
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      <div className="mt-8 flex items-center justify-between rounded-2xl border border-line/60 bg-paper/40 px-4 py-3 text-[9.5px] text-muted lg:hidden">
        <span>{selected.length} dipilih · {sellerCount} paket</span>
        <span className="font-bold text-ink">{formatIDR(total)}</span>
      </div>
    </div>
  );
}
