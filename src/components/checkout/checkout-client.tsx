"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  CreditCard,
  Landmark,
  LockKeyhole,
  MapPin,
  MessageSquare,
  Plus,
  QrCode,
  ShieldCheck,
  Tag,
  Truck,
  Wallet,
} from "lucide-react";
import { sellers } from "@/lib/data";
import { CONDITION_META } from "@/lib/catalog";
import { cn, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { Avatar, ConditionPill, EmptyState, Modal, Spinner, VerifiedMark } from "@/components/ui";

const COURIERS = [
  { id: "J&T Reguler", label: "J&T Reguler", eta: "2–4 hari", price: 18_000 },
  { id: "SiCepat REG", label: "SiCepat REG", eta: "2–3 hari", price: 16_000 },
  { id: "Anteraja Reguler", label: "Anteraja Reguler", eta: "2–4 hari", price: 15_000 },
  { id: "Instant (Same-day)", label: "Instant same-day", eta: "Hari ini", price: 35_000 },
];

const PAYMENTS = [
  { id: "QRIS", label: "QRIS", desc: "GoPay, OVO, Dana, mobile banking", icon: QrCode },
  { id: "BCA Virtual Account", label: "BCA Virtual Account", desc: "Transfer dari m-banking BCA", icon: Landmark },
  { id: "GoPay", label: "GoPay", desc: "Saldo GoPay · bebas biaya admin", icon: Wallet },
];

export function CheckoutClient() {
  const router = useRouter();
  const params = useSearchParams();
  const products = useAppStore((s) => s.products);
  const cart = useAppStore((s) => s.cart);
  const user = useAppStore((s) => s.user);
  const settings = useAppStore((s) => s.settings);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const payOrders = useAppStore((s) => s.payOrders);

  const directId = params.get("produk");
  const offerParam = Number(params.get("offer") ?? 0);
  const [addresses, setAddresses] = useState(user.addresses);
  const [addressId, setAddressId] = useState(user.addresses.find((a) => a.primary)?.id ?? user.addresses[0]?.id);
  const [courier, setCourier] = useState(COURIERS[0]);
  const [payment, setPayment] = useState(PAYMENTS[0].id);
  const [note, setNote] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [addressModal, setAddressModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: "", name: user.name, phone: user.phone, detail: "" });

  const items = useMemo(() => {
    const direct = directId ? products.find((p) => p.id === directId) : null;
    if (direct) {
      const offerValid = offerParam > 0 && offerParam <= direct.price;
      return [
        {
          product: direct,
          price: offerValid ? offerParam : direct.price,
          fromOffer: offerValid,
        },
      ];
    }
    return cart
      .filter((line) => line.selected)
      .map((line) => {
        const product = products.find((p) => p.id === line.productId);
        return product ? { product, price: product.price, fromOffer: false } : null;
      })
      .filter(Boolean) as { product: (typeof products)[number]; price: number; fromOffer: boolean }[];
  }, [cart, directId, offerParam, products]);

  const groups = useMemo(() => {
    const map = new Map<string, typeof items>();
    items.forEach((item) => {
      map.set(item.product.sellerId, [...(map.get(item.product.sellerId) ?? []), item]);
    });
    return Array.from(map.entries());
  }, [items]);

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const shipping = groups.length * courier.price;
  const fee = groups.reduce((sum, [, groupItems]) => {
    const groupSubtotal = groupItems.reduce((groupSum, item) => groupSum + item.price, 0);
    return sum + Math.max(1_000, Math.round((groupSubtotal * settings.feePercent) / 100));
  }, 0);
  const total = subtotal + shipping + fee;
  const address = addresses.find((a) => a.id === addressId);

  function addAddress() {
    if (!newAddress.label.trim() || !newAddress.detail.trim()) {
      toast("Lengkapi label dan alamat", { tone: "error" });
      return;
    }
    const id = `addr-local-${Date.now()}`;
    setAddresses((list) => [
      ...list,
      {
        id,
        label: newAddress.label,
        name: newAddress.name,
        phone: newAddress.phone,
        detail: newAddress.detail,
        primary: false,
      },
    ]);
    setAddressId(id);
    setAddressModal(false);
    setNewAddress({ label: "", name: user.name, phone: user.phone, detail: "" });
    toast("Alamat ditambahkan untuk checkout ini", { tone: "success" });
  }

  function submit() {
    if (!address) {
      toast("Pilih alamat pengiriman", { tone: "error" });
      return;
    }
    if (!agreed) {
      toast("Setujui ketentuan transaksi terlebih dahulu", { tone: "error" });
      return;
    }
    if (items.length === 0) return;

    setProcessing(true);
    const ids = placeOrder(
      {
        items: items.map((item) => ({ productId: item.product.id, price: item.price })),
        address: `${address.name} · ${address.phone} · ${address.detail}`,
        courier: courier.id,
        shipping: courier.price,
        paymentMethod: payment,
        note,
      },
      items.some((item) => item.fromOffer) ? "Harga hasil negosiasi" : undefined,
    );
    payOrders(ids);
    window.setTimeout(() => {
      router.push(`/checkout/sukses?ids=${ids.join(",")}`);
    }, 900);
  }

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <EmptyState
          title="Tidak ada barang untuk checkout."
          description="Pilih barang dari keranjang atau langsung beli dari halaman produk."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/keranjang" className="btn btn-outline">
                Buka keranjang
              </Link>
              <Link href="/jelajah" className="btn btn-ink">
                Jelajah barang
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-x pb-24 pt-5 sm:pt-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-[10px] text-muted">
          <Link href="/keranjang" className="transition hover:text-ink">
            Keranjang
          </Link>
          <ChevronRight size={11} />
          <span className="text-ink">Checkout</span>
        </div>
        <Link href="/keranjang" className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-muted hover:text-ink">
          <ArrowLeft size={12} /> Kembali
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-5 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow">Checkout aman</p>
          <h1 className="display mt-3 text-[48px] sm:text-[62px]">Satu langkah lagi.</h1>
        </div>
        <div className="flex items-center gap-1">
          {[
            { label: "Keranjang", done: true },
            { label: "Pembayaran", active: true },
            { label: "Selesai", done: false },
          ].map((step, index) => (
            <div key={step.label} className="flex items-center gap-1">
              <span
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-semibold",
                  step.active ? "bg-ink text-paper" : step.done ? "text-olive" : "text-muted",
                )}
              >
                <span
                  className={cn(
                    "grid h-4 w-4 place-items-center rounded-full text-[8px]",
                    step.active ? "bg-paper/15" : step.done ? "bg-olive-soft" : "bg-cream",
                  )}
                >
                  {step.done ? <Check size={9} strokeWidth={3} /> : index + 1}
                </span>
                {step.label}
              </span>
              {index < 2 ? <span className="h-px w-4 bg-line sm:w-6" /> : null}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_390px] lg:gap-10">
        <div className="space-y-4">
          {/* Address */}
          <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-paper">
                  <MapPin size={13} />
                </span>
                <div>
                  <h2 className="text-[13px] font-bold">Alamat pengiriman</h2>
                  <p className="mt-0.5 text-[9.5px] text-muted">Barang akan dikirim ke alamat ini</p>
                </div>
              </div>
              <button type="button" onClick={() => setAddressModal(true)} className="flex items-center gap-1 text-[10px] font-semibold hover:underline">
                <Plus size={12} /> Tambah
              </button>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {addresses.map((item) => (
                <label
                  key={item.id}
                  className={cn(
                    "relative cursor-pointer rounded-2xl border p-4 transition",
                    addressId === item.id ? "border-ink bg-cream/60" : "border-line/80 hover:border-ink/30",
                  )}
                >
                  <input
                    type="radio"
                    name="address"
                    className="sr-only"
                    checked={addressId === item.id}
                    onChange={() => setAddressId(item.id)}
                  />
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em]">{item.label}</span>
                    <span
                      className={cn(
                        "grid h-4 w-4 place-items-center rounded-full border",
                        addressId === item.id ? "border-ink bg-ink text-paper" : "border-line text-transparent",
                      )}
                    >
                      <Check size={9} strokeWidth={3} />
                    </span>
                  </span>
                  <p className="mt-2 text-[11px] font-semibold">{item.name}</p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{item.detail}</p>
                  <p className="mt-1.5 text-[9px] text-muted">{item.phone}</p>
                </label>
              ))}
            </div>
          </section>

          {/* Courier */}
          <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-paper">
                <Truck size={13} />
              </span>
              <div>
                <h2 className="text-[13px] font-bold">Metode pengiriman</h2>
                <p className="mt-0.5 text-[9.5px] text-muted">
                  {groups.length > 1 ? `${groups.length} paket dari ${groups.length} penjual` : "Paket dikirim dengan kurir terlacak"}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {COURIERS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setCourier(option)}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition",
                    courier.id === option.id ? "border-ink bg-cream/60" : "border-line/80 hover:border-ink/30",
                  )}
                >
                  <div>
                    <p className="text-[11px] font-semibold">{option.label}</p>
                    <p className="mt-0.5 text-[9px] text-muted">
                      {option.eta} · {groups.length > 1 ? "per paket" : "estimasi"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-bold">{formatIDR(option.price)}</p>
                    <span
                      className={cn(
                        "mt-1 inline-grid h-4 w-4 place-items-center rounded-full border",
                        courier.id === option.id ? "border-ink bg-ink text-paper" : "border-line text-transparent",
                      )}
                    >
                      <Check size={9} strokeWidth={3} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-paper">
                <CreditCard size={13} />
              </span>
              <div>
                <h2 className="text-[13px] font-bold">Metode pembayaran</h2>
                <p className="mt-0.5 text-[9.5px] text-muted">Dana langsung masuk escrow Sirkula</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {PAYMENTS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPayment(option.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition",
                    payment === option.id ? "border-ink bg-cream/60" : "border-line/80 hover:border-ink/30",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                      payment === option.id ? "bg-ink text-paper" : "bg-cream text-muted",
                    )}
                  >
                    <option.icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11.5px] font-semibold">{option.label}</span>
                    <span className="mt-0.5 block text-[9.5px] text-muted">{option.desc}</span>
                  </span>
                  <span
                    className={cn(
                      "grid h-4 w-4 place-items-center rounded-full border",
                      payment === option.id ? "border-ink bg-ink text-paper" : "border-line text-transparent",
                    )}
                  >
                    <Check size={9} strokeWidth={3} />
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream/70 px-3.5 py-3 text-[9.5px] leading-relaxed text-muted">
              <LockKeyhole size={13} className="mt-0.5 shrink-0" />
              Ini simulasi pembayaran. Tidak ada uang sungguhan yang ditagihkan. Di produksi,
              kamu akan diarahkan ke halaman pembayaran yang aman.
            </div>
          </section>

          {/* Note */}
          <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <MessageSquare size={14} className="text-muted" />
              <h2 className="text-[13px] font-bold">Catatan untuk penjual</h2>
              <span className="text-[9px] text-muted">opsional</span>
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: tolong pakai bubble wrap tambahan, jangan sertakan struk lama."
              className="field-area mt-3 min-h-[88px]"
            />
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[28px] border border-line/70 bg-paper p-5 shadow-soft sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold tracking-[-0.03em]">Pesananmu</h2>
              <span className="text-[9px] text-muted">
                {items.length} barang · {groups.length} penjual
              </span>
            </div>

            <div className="thin-scroll mt-4 max-h-[310px] space-y-4 overflow-y-auto pr-1">
              {groups.map(([sellerId, groupItems]) => {
                const seller = sellers.find((s) => s.id === sellerId);
                return (
                  <div key={sellerId}>
                    <div className="flex items-center gap-2">
                      <Avatar name={seller?.name ?? "Penjual"} tone={seller?.tone} size="xs" />
                      <p className="text-[10px] font-semibold">{seller?.name ?? "Penjual"}</p>
                      {seller?.verified ? <VerifiedMark className="text-[8px]" /> : null}
                    </div>
                    <div className="mt-2 space-y-2.5">
                      {groupItems.map(({ product, price, fromOffer }) => (
                        <div key={product.id} className="flex gap-2.5">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                            <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[10.5px] font-semibold">{product.title}</p>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <ConditionPill condition={product.condition} className="px-1.5 py-0 text-[7px]" />
                              {fromOffer ? (
                                <span className="flex items-center gap-0.5 text-[7.5px] font-semibold text-olive">
                                  <Tag size={8} /> nego
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <p className="shrink-0 text-[10.5px] font-bold">{formatIDR(price)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 border-t border-line/70 pt-4">
              <dl className="space-y-2.5 text-[11px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-semibold">{formatIDR(subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Ongkir {groups.length > 1 ? `${groups.length} paket` : ""}</dt>
                  <dd className="font-semibold">{formatIDR(shipping)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Biaya layanan</dt>
                  <dd className="font-semibold">{formatIDR(fee)}</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-end justify-between border-t border-line/70 pt-4">
                <span className="text-[12px] font-semibold">Total bayar</span>
                <span className="text-[26px] font-bold tracking-[-0.05em]">{formatIDR(total)}</span>
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-cream/55 p-3">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-ink"
              />
              <span className="text-[9px] leading-relaxed text-muted">
                Saya setuju dengan ketentuan Sirkula dan memahami dana ditahan di escrow sampai
                barang diterima.
              </span>
            </label>

            <button type="button" onClick={submit} disabled={processing || !agreed} className="btn btn-ink mt-4 w-full">
              {processing ? (
                <>
                  <Spinner /> Memproses…
                </>
              ) : (
                <>
                  Bayar {formatIDR(total)} <ArrowRight size={15} />
                </>
              )}
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[8.5px] text-muted">
              <ShieldCheck size={11} className="text-olive" /> Pembayaran dilindungi escrow
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2.5 rounded-[22px] border border-line/60 bg-butter/45 p-4 text-[9.5px] leading-relaxed text-ink/70">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#8a6a24]" />
            <p>
              Jika barang tidak sesuai, ajukan komplain dalam 2 × 24 jam setelah diterima.
              Dana tetap aman sampai sengketa selesai.
            </p>
          </div>
        </aside>
      </div>

      <Modal
        open={addressModal}
        onClose={() => setAddressModal(false)}
        title="Tambah alamat pengiriman"
        description="Alamat ini hanya tersimpan untuk sesi checkout demo."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddressModal(false)} className="btn btn-outline">
              Batal
            </button>
            <button type="button" onClick={addAddress} className="btn btn-ink">
              Simpan alamat
            </button>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Label</label>
            <input
              value={newAddress.label}
              onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
              placeholder="Rumah / Kantor"
              className="field mt-1.5"
            />
          </div>
          <div>
            <label className="label">Nama penerima</label>
            <input
              value={newAddress.name}
              onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
              className="field mt-1.5"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Nomor telepon</label>
            <input
              value={newAddress.phone}
              onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
              className="field mt-1.5"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Alamat lengkap</label>
            <textarea
              value={newAddress.detail}
              onChange={(e) => setNewAddress({ ...newAddress, detail: e.target.value })}
              placeholder="Jalan, nomor, kelurahan, kota, kode pos"
              className="field-area mt-1.5 min-h-[90px]"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
