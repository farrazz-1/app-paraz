"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronRight,
  ImagePlus,
  Info,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { categories } from "@/lib/data";
import { CATEGORY_NAME, CONDITION_META } from "@/lib/catalog";
import { cn, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import type { CategoryId, ConditionId, ProductDraft } from "@/lib/types";

const PHOTO_LIBRARY: Record<CategoryId, { src: string; label: string }[]> = {
  elektronik: [
    { src: "/images/produk/kamera-fujifilm.jpg", label: "Kamera mirrorless" },
    { src: "/images/produk/kamera-lensa.jpg", label: "Lensa kamera" },
    { src: "/images/produk/kamera-dslr.jpg", label: "Kamera DSLR" },
    { src: "/images/produk/headphone-sony.jpg", label: "Headphone over-ear" },
    { src: "/images/produk/macbook-air.jpg", label: "Laptop tipis" },
    { src: "/images/produk/iphone-12.jpg", label: "Ponsel" },
  ],
  fashion: [
    { src: "/images/produk/jaket-kulit.jpg", label: "Jaket kulit" },
    { src: "/images/produk/tas-ransel.jpg", label: "Tas ransel" },
    { src: "/images/produk/jam-tangan.jpg", label: "Jam tangan" },
    { src: "/images/produk/nike-airmax.jpg", label: "Sneakers" },
    { src: "/images/produk/sneakers-merah.jpg", label: "Sepatu" },
    { src: "/images/produk/hero-fashion.jpg", label: "Potret fashion" },
  ],
  furnitur: [
    { src: "/images/produk/kursi-lounge.jpg", label: "Kursi lounge" },
    { src: "/images/produk/meja-kerja.jpg", label: "Meja kerja" },
    { src: "/images/produk/sofa-hijau.jpg", label: "Sofa" },
    { src: "/images/produk/lampu-meja.jpg", label: "Lampu meja" },
    { src: "/images/produk/interior-putih.jpg", label: "Sudut ruangan" },
    { src: "/images/produk/hero-room.jpg", label: "Ruang tamu" },
  ],
  hobi: [
    { src: "/images/produk/buku-arsitektur.jpg", label: "Buku desain" },
    { src: "/images/produk/gitar-akustik.jpg", label: "Gitar akustik" },
    { src: "/images/produk/kamera-lensa.jpg", label: "Lensa" },
    { src: "/images/produk/rak-butik.jpg", label: "Rak koleksi" },
    { src: "/images/produk/coffee.jpg", label: "Alat seduh kopi" },
  ],
  rumah: [
    { src: "/images/produk/keramik-set.jpg", label: "Set keramik" },
    { src: "/images/produk/piring-keramik.jpg", label: "Piring keramik" },
    { src: "/images/produk/lampu-meja.jpg", label: "Lampu meja" },
    { src: "/images/produk/coffee.jpg", label: "Peralatan minum" },
    { src: "/images/produk/interior-putih.jpg", label: "Sudut rumah" },
  ],
  olahraga: [
    { src: "/images/produk/sepeda-fixie.jpg", label: "Sepeda" },
    { src: "/images/produk/nike-airmax.jpg", label: "Sepatu lari" },
    { src: "/images/produk/sneakers-merah.jpg", label: "Sneakers" },
    { src: "/images/produk/tas-ransel.jpg", label: "Tas olahraga" },
    { src: "/images/produk/headphone-kuning.jpg", label: "Headphone" },
  ],
};

const CITIES = ["Jakarta Selatan", "Jakarta", "Bandung", "Yogyakarta", "Surabaya", "Denpasar", "Semarang", "Medan"];
const STEPS = ["Detail barang", "Foto & kondisi", "Harga & kirim"];

function initialDraft(source?: ReturnType<typeof useAppStore.getState>["products"][number]): ProductDraft {
  if (source) {
    return {
      title: source.title,
      category: source.category,
      condition: source.condition,
      price: source.price,
      description: source.description,
      minusNotes: source.minusNotes,
      completeness: source.completeness,
      images: source.images,
      negotiable: source.negotiable,
      minOffer: source.minOffer,
      weightGram: source.weightGram,
      city: source.city,
      pickup: source.pickup,
      brand: source.specs.find((s) => s.label === "Merek")?.value ?? "",
      size: source.specs.find((s) => s.label === "Ukuran")?.value ?? "",
    };
  }
  return {
    title: "",
    category: "furnitur",
    condition: "sangat-baik",
    price: 0,
    description: "",
    minusNotes: "",
    completeness: "",
    images: [],
    negotiable: true,
    minOffer: undefined,
    weightGram: 1000,
    city: "Jakarta Selatan",
    pickup: "",
    brand: "",
    size: "",
  };
}

export function ListingForm() {
  const router = useRouter();
  const params = useSearchParams();
  const products = useAppStore((s) => s.products);
  const createListing = useAppStore((s) => s.createListing);
  const sourceId = params.get("dari");
  const source = products.find((p) => p.id === sourceId);

  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<ProductDraft>(() => initialDraft(source));
  const [priceText, setPriceText] = useState(() => (source ? String(source.price) : ""));
  const [minOfferText, setMinOfferText] = useState(() => (source?.minOffer ? String(source.minOffer) : ""));
  const [weightText, setWeightText] = useState(() => String(source?.weightGram ?? 1000));
  const [noMinus, setNoMinus] = useState(() => Boolean(source && /tidak ada minus/i.test(source.minusNotes)));

  const photoOptions = PHOTO_LIBRARY[draft.category];
  const images = draft.images;
  const price = Number(priceText || 0);
  const minOffer = Number(minOfferText || 0);
  const weightGram = Number(weightText || 0);

  const completion = useMemo(() => {
    const fields = [
      draft.title.trim().length >= 10,
      draft.description.trim().length >= 30,
      draft.minusNotes.trim().length >= 6,
      draft.completeness.trim().length >= 3,
      images.length >= 3,
      price >= 10_000,
      weightGram >= 100,
      draft.city.trim().length > 2,
      draft.pickup.trim().length > 3,
    ];
    return Math.round((fields.filter(Boolean).length / fields.length) * 100);
  }, [draft, images.length, price, weightGram]);

  function update<K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function togglePhoto(src: string) {
    setDraft((current) => {
      const selected = current.images.includes(src);
      if (selected) {
        return { ...current, images: current.images.filter((item) => item !== src) };
      }
      if (current.images.length >= 10) {
        toast("Maksimal 10 foto per listing", { tone: "info" });
        return current;
      }
      return { ...current, images: [...current.images, src] };
    });
  }

  function validate(target: number) {
    if (target > 0) {
      if (draft.title.trim().length < 10) return "Judul minimal 10 karakter agar mudah ditemukan.";
      if (draft.description.trim().length < 30) return "Tulis deskripsi minimal 30 karakter.";
      if (!noMinus && draft.minusNotes.trim().length < 6) return "Jelaskan minus barang, atau centang “tidak ada minus”.";
      if (draft.completeness.trim().length < 3) return "Tulis kelengkapan barang.";
      if (noMinus) update("minusNotes", "Tidak ada minus.");
    }
    if (target > 1) {
      if (images.length < 3) return "Pilih minimal 3 foto agar pembeli bisa melihat kondisi barang.";
    }
    if (target > 2) {
      if (price < 10_000) return "Masukkan harga minimal Rp 10.000.";
      if (draft.negotiable && minOffer > 0 && minOffer >= price) return "Batas bawah nego harus lebih rendah dari harga.";
      if (weightGram < 100) return "Masukkan estimasi berat paket minimal 100 gram.";
      if (draft.city.trim().length < 3) return "Pilih kota pengiriman.";
      if (draft.pickup.trim().length < 4) return "Tulis lokasi pickup atau detail area.";
    }
    return null;
  }

  function next() {
    const error = validate(step + 1);
    if (error) {
      toast(error, { tone: "error" });
      return;
    }
    setStep((current) => Math.min(2, current + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submit() {
    const error = validate(3);
    if (error) {
      toast(error, { tone: "error" });
      return;
    }
    const id = createListing({
      ...draft,
      price,
      weightGram,
      minOffer: draft.negotiable && minOffer > 0 ? minOffer : undefined,
      minusNotes: noMinus ? "Tidak ada minus." : draft.minusNotes,
    });
    toast("Listing masuk antrean moderasi", {
      description: "Review manual biasanya kurang dari 30 menit. Kami kabari lewat pesan.",
      tone: "success",
    });
    router.push(`/jual?baru=${id}`);
  }

  return (
    <div className="container-x pb-28 pt-5 sm:pt-8 lg:pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[10px] text-muted">
          <Link href="/jual" className="transition hover:text-ink">
            Ruang penjual
          </Link>
          <ChevronRight size={11} />
          <span className="text-ink">{source ? "Perbaiki listing" : "Listing baru"}</span>
        </div>
        <Link href="/jual" className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-muted hover:text-ink">
          <ArrowLeft size={12} /> Simpan & keluar
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-5 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow flex items-center gap-1.5">
            <Sparkles size={11} className="text-clay" /> Kurasi manual
          </p>
          <h1 className="display mt-3 text-[44px] leading-[0.96] sm:text-[58px]">
            {source ? "Perbaiki ceritanya." : "Mulai cerita baru."}
          </h1>
          <p className="mt-2 max-w-lg text-[11.5px] leading-relaxed text-muted">
            {source
              ? "Ubah detail yang diminta moderator. Setelah dikirim, listing masuk antrean review ulang."
              : "Isi detail dengan jujur. Listing yang lengkap dan jujur lebih cepat tayang dan lebih dipercaya."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-sand">
            <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${completion}%` }} />
          </div>
          <span className="text-[9px] font-semibold text-muted">{completion}% lengkap</span>
        </div>
      </div>

      {/* Stepper */}
      <div className="mt-5 flex items-center gap-1.5 sm:gap-2">
        {STEPS.map((label, index) => {
          const done = step > index;
          const active = step === index;
          return (
            <div key={label} className="flex flex-1 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (index < step) {
                    setStep(index);
                    return;
                  }
                  const error = validate(index);
                  if (error) toast(error, { tone: "error" });
                  else setStep(index);
                }}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-3 py-2 text-left transition sm:px-4",
                  active ? "border-ink bg-ink text-paper" : done ? "border-olive/30 bg-olive-soft/60 text-olive" : "border-line bg-paper/50 text-muted",
                )}
              >
                <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full text-[8px] font-bold", active ? "bg-paper/15" : done ? "bg-paper" : "bg-cream")}>
                  {done ? <Check size={10} strokeWidth={3} /> : index + 1}
                </span>
                <span className="hidden text-[9.5px] font-semibold sm:block">{label}</span>
                <span className="text-[9.5px] font-semibold sm:hidden">{index + 1}</span>
              </button>
              {index < STEPS.length - 1 ? <span className={cn("h-px flex-1", done ? "bg-olive/30" : "bg-line")} /> : null}
            </div>
          );
        })}
      </div>

      <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_330px] lg:gap-9">
        <div>
          {step === 0 ? (
            <div className="space-y-4">
              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <p className="eyebrow">01 · Tentang barang</p>
                <label className="label mt-4">Judul listing</label>
                <div className="relative">
                  <input
                    value={draft.title}
                    onChange={(e) => update("title", e.target.value)}
                    maxLength={80}
                    placeholder="Contoh: Kursi kayu jati 1960-an, kondisi kokoh"
                    className="field mt-1.5 pr-14"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-muted">{draft.title.length}/80</span>
                </div>
                <p className="mt-1.5 text-[9px] text-muted">Sebut jenis barang, material, ukuran, atau ciri khas. Hindari huruf kapital semua.</p>

                <p className="label mt-5">Kategori</p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => update("category", cat.id)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition",
                        draft.category === cat.id ? "border-ink bg-cream" : "border-line/80 hover:border-ink/30",
                      )}
                    >
                      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-sand">
                        <Image src={cat.image} alt="" fill sizes="36px" className="object-cover" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[10px] font-semibold">{cat.name}</span>
                        <span className="mt-0.5 block truncate text-[8px] text-muted">{cat.short}</span>
                      </span>
                    </button>
                  ))}
                </div>

                <label className="label mt-5">Deskripsi</label>
                <textarea
                  value={draft.description}
                  onChange={(e) => update("description", e.target.value)}
                  maxLength={1200}
                  placeholder="Ceritakan kondisi, alasan dijual, dan hal yang perlu diketahui pembeli. Semakin jujur, semakin cepat dipercaya."
                  className="field-area mt-1.5 min-h-[130px]"
                />
                <p className="mt-1.5 text-right text-[9px] text-muted">{draft.description.length}/1200</p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Merek / brand <span className="font-normal normal-case tracking-normal text-muted">(opsional)</span></label>
                    <input
                      value={draft.brand}
                      onChange={(e) => update("brand", e.target.value)}
                      placeholder="Contoh: IKEA, Sony, lokal"
                      className="field mt-1.5"
                    />
                  </div>
                  <div>
                    <label className="label">Ukuran / dimensi <span className="font-normal normal-case tracking-normal text-muted">(opsional)</span></label>
                    <input
                      value={draft.size}
                      onChange={(e) => update("size", e.target.value)}
                      placeholder="Contoh: 42, 120 × 60 cm"
                      className="field mt-1.5"
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <p className="eyebrow">Minus & kelengkapan</p>
                <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
                  Pembeli paling kecewa saat minus disembunyikan. Tulis apa adanya.
                </p>
                <div className="mt-4 flex items-start gap-3 rounded-2xl bg-cream/65 p-3.5">
                  <input
                    id="no-minus"
                    type="checkbox"
                    checked={noMinus}
                    onChange={(e) => {
                      setNoMinus(e.target.checked);
                      if (e.target.checked) update("minusNotes", "Tidak ada minus.");
                    }}
                    className="mt-0.5 accent-ink"
                  />
                  <label htmlFor="no-minus" className="text-[10.5px] font-medium">
                    Barang tidak punya minus
                    <span className="mt-0.5 block text-[9px] font-normal text-muted">Tetap wajib memotret semua sisi barang.</span>
                  </label>
                </div>
                {!noMinus ? (
                  <>
                    <label className="label mt-4">Catatan minus</label>
                    <textarea
                      value={draft.minusNotes}
                      onChange={(e) => update("minusNotes", e.target.value)}
                      placeholder="Contoh: ada lecet 2 cm di sudut kanan, tidak memengaruhi fungsi. Zipper berjalan normal."
                      className="field-area mt-1.5 min-h-[90px]"
                    />
                  </>
                ) : null}

                <label className="label mt-4">Kelengkapan</label>
                <input
                  value={draft.completeness}
                  onChange={(e) => update("completeness", e.target.value)}
                  placeholder="Contoh: kursi, bantal dudukan, dan kunci L"
                  className="field mt-1.5"
                />
              </section>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-4">
              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">02 · Foto barang</p>
                    <h2 className="mt-2 text-[18px] font-bold tracking-[-0.03em]">Tunjukkan kondisi apa adanya.</h2>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">
                      Wajib 3 foto, maksimal 10. Foto pertama jadi sampul. Untuk demo, pilih dari pustaka foto contoh.
                    </p>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold", images.length >= 3 ? "bg-olive-soft text-olive" : "bg-clay-soft text-clay")}>
                    {images.length}/10
                  </span>
                </div>

                {images.length > 0 ? (
                  <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                    {images.map((src, index) => (
                      <div key={src} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line">
                        <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                        <span className="absolute left-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-ink text-[7px] font-bold text-paper">{index + 1}</span>
                        <button
                          type="button"
                          onClick={() => togglePhoto(src)}
                          className="absolute right-0.5 top-0.5 grid h-4 w-4 place-items-center rounded-full bg-paper/90 text-ink"
                          aria-label="Hapus foto"
                        >
                          <X size={8} />
                        </button>
                      </div>
                    ))}
                    {images.length < 10 ? (
                      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-dashed border-line text-muted">
                        <Plus size={14} />
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {photoOptions.map((photo) => {
                    const selected = images.includes(photo.src);
                    const order = images.indexOf(photo.src) + 1;
                    return (
                      <button
                        key={photo.src}
                        type="button"
                        onClick={() => togglePhoto(photo.src)}
                        className={cn(
                          "group relative aspect-square overflow-hidden rounded-2xl border-2 transition",
                          selected ? "border-ink" : "border-transparent hover:border-ink/20",
                        )}
                      >
                        <Image src={photo.src} alt={photo.label} fill sizes="160px" className="object-cover transition duration-500 group-hover:scale-105" />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-2 pb-1.5 pt-5 text-left text-[8px] font-semibold text-paper">
                          {photo.label}
                        </span>
                        {selected ? (
                          <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[8px] font-bold text-paper">
                            {order}
                          </span>
                        ) : (
                          <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-paper/85 text-ink backdrop-blur">
                            <Plus size={11} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream/65 px-3.5 py-3 text-[9px] leading-relaxed text-muted">
                  <Camera size={13} className="mt-0.5 shrink-0" />
                  Mode demo menggunakan foto contoh agar data tetap tersimpan di perangkatmu. Di produksi,
                  kamu dapat mengunggah foto asli dari galeri.
                </div>
              </section>

              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <p className="eyebrow">Kondisi aktual</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(Object.keys(CONDITION_META) as ConditionId[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => update("condition", key)}
                      className={cn(
                        "rounded-2xl border p-3.5 text-left transition",
                        draft.condition === key ? "border-ink bg-ink text-paper" : "border-line/80 hover:border-ink/30",
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold">{CONDITION_META[key].label}</span>
                        <span className={cn("grid h-4 w-4 place-items-center rounded-full border", draft.condition === key ? "border-paper/40 bg-paper text-ink" : "border-line text-transparent")}>
                          <Check size={9} strokeWidth={3} />
                        </span>
                      </span>
                      <span className={cn("mt-1 block text-[9px] leading-relaxed", draft.condition === key ? "text-paper/55" : "text-muted")}>
                        {CONDITION_META[key].description}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <p className="eyebrow">03 · Harga</p>
                <label className="label mt-4">Harga yang kamu pasang</label>
                <div className="mt-1.5 flex h-14 items-center rounded-2xl border border-line bg-paper px-4 focus-within:border-ink">
                  <span className="text-[14px] font-semibold text-muted">Rp</span>
                  <input
                    value={price ? Number(priceText).toLocaleString("id-ID") : ""}
                    onChange={(e) => setPriceText(e.target.value.replace(/\D/g, ""))}
                    inputMode="numeric"
                    placeholder="0"
                    className="w-full bg-transparent px-2 text-[24px] font-bold tracking-[-0.04em] outline-none"
                    aria-label="Harga"
                  />
                </div>
                <p className="mt-2 text-[9px] text-muted">
                  Harga akhir yang dibayar pembeli sudah termasuk biaya layanan {useAppStore.getState().settings.feePercent}% dan ongkir.
                </p>

                <div className="mt-4 flex items-center justify-between rounded-2xl border border-line/80 bg-cream/55 p-4">
                  <div>
                    <p className="text-[11px] font-semibold">Terima penawaran?</p>
                    <p className="mt-0.5 text-[9px] text-muted">Pembeli bisa nego dalam batas yang kamu tentukan.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => update("negotiable", !draft.negotiable)}
                    className={cn("relative h-6 w-11 rounded-full transition", draft.negotiable ? "bg-olive" : "bg-sand")}
                    aria-label="Aktifkan nego"
                  >
                    <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-paper shadow-sm transition", draft.negotiable ? "left-[22px]" : "left-0.5")} />
                  </button>
                </div>

                {draft.negotiable ? (
                  <>
                    <label className="label mt-4">Batas bawah nego <span className="font-normal normal-case tracking-normal text-muted">(opsional)</span></label>
                    <div className="mt-1.5 flex h-11 items-center rounded-xl border border-line bg-paper px-4 focus-within:border-ink">
                      <span className="text-[11px] font-semibold text-muted">Rp</span>
                      <input
                        value={minOffer ? Number(minOfferText).toLocaleString("id-ID") : ""}
                        onChange={(e) => setMinOfferText(e.target.value.replace(/\D/g, ""))}
                        inputMode="numeric"
                        placeholder="Contoh: 1.800.000"
                        className="w-full bg-transparent px-2 text-[12px] font-semibold outline-none"
                        aria-label="Batas bawah nego"
                      />
                    </div>
                    <p className="mt-1.5 text-[9px] text-muted">Tawaran di bawah batas ini otomatis ditolak atau ditawar balik oleh sistem.</p>
                  </>
                ) : null}
              </section>

              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <p className="eyebrow">Pengiriman</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Kota pengiriman</label>
                    <select
                      value={draft.city}
                      onChange={(e) => update("city", e.target.value)}
                      className="field mt-1.5 appearance-none"
                    >
                      {CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Berat paket (gram)</label>
                    <input
                      value={weightText}
                      onChange={(e) => setWeightText(e.target.value.replace(/\D/g, ""))}
                      inputMode="numeric"
                      placeholder="Contoh: 1200"
                      className="field mt-1.5"
                    />
                  </div>
                </div>

                <label className="label mt-4">Lokasi pickup</label>
                <div className="relative mt-1.5">
                  <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    value={draft.pickup}
                    onChange={(e) => update("pickup", e.target.value)}
                    placeholder="Contoh: Kemang, Jakarta Selatan"
                    className="field pl-9"
                  />
                </div>
                <p className="mt-1.5 text-[9px] text-muted">Alamat detail tidak ditampilkan publik. Pembeli hanya melihat area pickup.</p>

                <div className="mt-4 flex items-start gap-2 rounded-xl bg-olive-soft/55 px-3.5 py-3 text-[9px] leading-relaxed text-olive">
                  <ShieldCheck size={13} className="mt-0.5 shrink-0" />
                  Ongkir dihitung otomatis oleh sistem di checkout. Kamu cukup memastikan berat dan dimensi
                  paket mendekati aslinya.
                </div>
              </section>

              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <p className="eyebrow">Sebelum dikirim</p>
                <div className="mt-3 space-y-2.5">
                  {[
                    { ok: draft.title.length >= 10, label: "Judul jelas dan deskripsi lengkap" },
                    { ok: images.length >= 3, label: `Minimal 3 foto (${images.length}/3)` },
                    { ok: !noMinus ? draft.minusNotes.length >= 6 : true, label: "Minus ditulis jujur" },
                    { ok: price >= 10_000, label: "Harga dan berat terisi" },
                    { ok: draft.pickup.length > 3, label: "Lokasi pickup diisi" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2.5">
                      <span className={cn("grid h-4 w-4 place-items-center rounded-full", item.ok ? "bg-olive text-paper" : "border border-line text-transparent")}>
                        <Check size={9} strokeWidth={3} />
                      </span>
                      <span className={cn("text-[10px]", item.ok ? "text-ink" : "text-muted")}>{item.label}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream/65 px-3.5 py-3 text-[9px] leading-relaxed text-muted">
                  <Info size={12} className="mt-0.5 shrink-0" />
                  Listing akan ditinjau manusia sebelum tayang. Kamu bisa memperbaiki jika moderator meminta revisi.
                </div>
              </section>
            </div>
          ) : null}

          <div className="mt-4 flex items-center justify-between gap-3">
            {step > 0 ? (
              <button type="button" onClick={() => setStep((s) => s - 1)} className="btn btn-outline">
                <ArrowLeft size={14} /> Kembali
              </button>
            ) : (
              <Link href="/jual" className="btn btn-ghost">
                Batal
              </Link>
            )}
            {step < 2 ? (
              <button type="button" onClick={next} className="btn btn-ink">
                Lanjut <ArrowRight size={14} />
              </button>
            ) : (
              <button type="button" onClick={submit} className="btn btn-ink">
                Kirim ke moderasi <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Live preview */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="eyebrow mb-3 flex items-center gap-1.5">
              <Sparkles size={11} /> Pratinjau listing
            </p>
            <div className="overflow-hidden rounded-[24px] border border-line/70 bg-paper p-3 shadow-soft">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-sand">
                {images[0] ? (
                  <Image src={images[0]} alt="" fill sizes="300px" className="object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-muted">
                    <ImagePlus size={28} opacity={0.4} />
                  </div>
                )}
                <span className="absolute left-2.5 top-2.5 rounded-full bg-paper/90 px-2 py-1 text-[8px] font-bold backdrop-blur">
                  {CONDITION_META[draft.condition].label}
                </span>
              </div>
              <div className="px-1 pb-1 pt-3">
                <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">{CATEGORY_NAME[draft.category]}</p>
                <p className="mt-1 line-clamp-2 min-h-[30px] text-[11.5px] font-semibold leading-snug">
                  {draft.title || "Judul listing akan muncul di sini"}
                </p>
                <p className="mt-1.5 text-[14px] font-bold tracking-[-0.03em]">
                  {price > 0 ? formatIDR(price) : "Rp —"}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[8px] text-muted">
                  <span className="flex items-center gap-1"><MapPin size={9} /> {draft.city}</span>
                  {draft.negotiable ? <span className="font-semibold text-clay">Bisa nego</span> : null}
                </div>
              </div>
            </div>
            <div className="mt-3 rounded-2xl border border-line/60 bg-paper/40 p-3.5 text-[8.5px] leading-relaxed text-muted">
              <Package size={12} className="mb-1.5 text-muted" />
              Berat {weightGram > 0 ? `${weightGram.toLocaleString("id-ID")} g` : "—"} · dikirim dari {draft.city}
            </div>
            {images.length < 3 ? (
              <div className="mt-3 flex items-start gap-2 rounded-2xl bg-clay-soft/60 p-3.5 text-[8.5px] leading-relaxed text-clay">
                <AlertCircle size={12} className="mt-0.5 shrink-0" />
                Perlu {3 - images.length} foto lagi agar bisa masuk moderasi.
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      {/* Mobile sticky action */}
      <div className="fixed inset-x-3 bottom-3 z-[70] flex items-center gap-2 rounded-full border border-ink/10 bg-paper/95 p-2 pl-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.35)] backdrop-blur-xl lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="text-[8px] text-muted">Langkah {step + 1} dari 3</p>
          <p className="truncate text-[11px] font-semibold">{STEPS[step]}</p>
        </div>
        {step < 2 ? (
          <button type="button" onClick={next} className="btn btn-ink btn-sm h-10 px-5">
            Lanjut
          </button>
        ) : (
          <button type="button" onClick={submit} className="btn btn-ink btn-sm h-10 px-4">
            Kirim
          </button>
        )}
      </div>
    </div>
  );
}
