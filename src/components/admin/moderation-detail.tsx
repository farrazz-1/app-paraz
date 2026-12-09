"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  Clock3,
  Eye,
  Heart,
  ImageOff,
  Info,
  MapPin,
  Package,
  Sparkles,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { sellers } from "@/lib/data";
import {
  CATEGORY_NAME,
  CONDITION_META,
  PRODUCT_STATUS_META,
  REJECT_TEMPLATES,
  REVISION_TEMPLATES,
} from "@/lib/catalog";
import { cn, formatIDR, relativeTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { Avatar, Countdown, StatusPill, VerifiedMark } from "@/components/ui";

type Decision = "approve" | "revision" | "reject";

const DECISIONS: { id: Decision; label: string; hint: string; tone: string }[] = [
  { id: "approve", label: "Setujui & tayangkan", hint: "Listing langsung aktif di katalog.", tone: "olive" },
  { id: "revision", label: "Minta revisi", hint: "Penjual bisa memperbaiki dan mengirim ulang.", tone: "butter" },
  { id: "reject", label: "Tolak permanen", hint: "Listing tidak bisa dikirim ulang.", tone: "clay" },
];

export function ModerationDetail({ id }: { id: string }) {
  const router = useRouter();
  const products = useAppStore((s) => s.products);
  const settings = useAppStore((s) => s.settings);
  const claims = useAppStore((s) => s.claims);
  const claimListing = useAppStore((s) => s.claimListing);
  const releaseClaim = useAppStore((s) => s.releaseClaim);
  const decideListing = useAppStore((s) => s.decideListing);

  const product = products.find((p) => p.id === id);
  const seller = sellers.find((s) => s.id === product?.sellerId);
  const [active, setActive] = useState(0);
  const [decision, setDecision] = useState<Decision>("approve");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const claim = product ? claims[product.id] : undefined;

  const checks = useMemo(() => {
    if (!product) return [];
    const text = `${product.title} ${product.description} ${product.minusNotes}`.toLowerCase();
    const contactHit = /(0\d{2,3}[\s-]?\d{3,4}[\s-]?\d{3,4})|(wa\.me)|(whatsapp)|(@[a-z0-9_.]{3,})|(https?:\/\/)/i.test(text);
    const bannedHit = settings.bannedWords.filter((word) => text.includes(word.toLowerCase()));
    const photos = product.images.length;
    const minus = product.minusNotes.trim().toLowerCase();
    return [
      {
        id: "photos",
        ok: photos >= 3,
        label: `Foto memadai (${photos}/3)`,
        note: photos >= 3 ? "Sudah menunjukkan lebih dari satu sisi barang." : "Minta penjual menambah foto.",
      },
      {
        id: "minus",
        ok: minus.length >= 6 && !minus.includes("tidak ada minus") ? true : minus.includes("tidak ada minus"),
        label: "Minus diisi jujur",
        note: minus.length >= 6 ? "Ada catatan minus / pernyataan tanpa minus." : "Catatan minus terlalu pendek.",
      },
      {
        id: "desc",
        ok: product.description.length >= 80,
        label: "Deskripsi cukup detail",
        note: `${product.description.length} karakter.`,
      },
      {
        id: "contact",
        ok: !contactHit,
        label: "Tidak ada kontak di luar platform",
        note: contactHit ? "Terdeteksi nomor/tautan. Hapus sebelum tayang." : "Tidak ditemukan nomor atau tautan.",
      },
      {
        id: "banned",
        ok: bannedHit.length === 0,
        label: "Bebas kata terlarang",
        note: bannedHit.length > 0 ? `Terdeteksi: ${bannedHit.join(", ")}` : `${settings.bannedWords.length} kata diperiksa.`,
      },
      {
        id: "price",
        ok: product.price >= 10_000 && product.price <= 50_000_000,
        label: "Harga dalam rentang wajar",
        note: formatIDR(product.price),
      },
    ];
  }, [product, settings.bannedWords]);

  if (!product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-[24px] border border-line/70 bg-paper px-6 text-center">
        <Sparkles size={22} className="text-muted" />
        <h2 className="display mt-3 text-[34px]">Listing tidak ditemukan.</h2>
        <p className="mt-2 text-[10.5px] text-muted">Data demo mungkin sudah direset.</p>
        <Link href="/admin/moderasi" className="btn btn-ink btn-sm mt-4 h-9">
          Buka antrean moderasi
        </Link>
      </div>
    );
  }

  const status = PRODUCT_STATUS_META[product.status];
  const condition = CONDITION_META[product.condition];
  const sellerName = seller?.name ?? "Penjual baru";
  const canDecide = product.status === "PENDING_REVIEW" || product.status === "NEEDS_REVISION";
  const templates = decision === "reject" ? REJECT_TEMPLATES : REVISION_TEMPLATES;

  function submit() {
    if (!product) return;
    if (decision !== "approve" && !reason) {
      toast("Pilih alasan terlebih dahulu", { tone: "error" });
      return;
    }
    decideListing(
      product.id,
      decision,
      decision === "approve" ? "Checklist manual lengkap" : reason,
      note.trim(),
    );
    toast(
      decision === "approve"
        ? "Listing disetujui dan tayang"
        : decision === "revision"
          ? "Revisi diminta ke penjual"
          : "Listing ditolak permanen",
      {
        description:
          decision === "approve"
            ? "Status berubah menjadi aktif dan tercatat di audit log."
            : "Alasan tersimpan dan notifikasi dikirim ke penjual.",
        tone: decision === "approve" ? "success" : "info",
      },
    );
    setConfirmOpen(false);
    router.push("/admin/moderasi");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-[9px] text-muted">
          <Link href="/admin/moderasi" className="transition hover:text-ink">
            Moderasi listing
          </Link>
          <ChevronRight size={10} />
          <span className="font-mono text-ink">{product.id.toUpperCase()}</span>
        </div>
        <Link href="/admin/moderasi" className="inline-flex items-center gap-1.5 text-[9px] font-semibold text-muted hover:text-ink">
          <ArrowLeft size={11} /> Kembali ke antrean
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-cream px-2 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.1em] text-muted">
              {CATEGORY_NAME[product.category]}
            </span>
            <span className={cn("rounded-full px-2 py-0.5 text-[7.5px] font-bold", condition.tone)}>{condition.label}</span>
            <span className="rounded-full bg-cream px-2 py-0.5 text-[7.5px] text-muted">v{product.version}</span>
            <StatusPill label={status.label} tone={status.tone} dot={status.dot} className="px-2 py-0.5 text-[7.5px]" />
          </div>
          <h2 className="mt-2 max-w-2xl text-[20px] font-bold leading-tight tracking-[-0.035em] sm:text-[24px]">{product.title}</h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-muted">
            <span className="text-[13px] font-bold tracking-[-0.02em] text-ink">{formatIDR(product.price)}</span>
            <span className="flex items-center gap-1"><Eye size={10} /> {product.views}</span>
            <span className="flex items-center gap-1"><Heart size={10} /> {product.likes}</span>
            <span className="flex items-center gap-1"><Clock3 size={10} /> diajukan {relativeTime(product.createdAt)}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {claim ? (
            <div className="flex items-center gap-2 rounded-full border border-[#b98527]/30 bg-butter/60 px-3 py-2 text-[8.5px] font-semibold text-[#8a6a24]">
              Lease kamu · <Countdown target={claim.expiresAt} compact className="text-[8.5px]" />
              <button type="button" onClick={() => releaseClaim(product.id)} className="underline underline-offset-2">
                lepas
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                claimListing(product.id);
                toast("Lease review diambil", { description: "15 menit untuk menyelesaikan review ini.", tone: "success" });
              }}
              className="rounded-full border border-line px-3 py-2 text-[8.5px] font-semibold text-muted transition hover:border-ink hover:text-ink"
            >
              Ambil lease review
            </button>
          )}
          <span className="rounded-full border border-olive/25 bg-olive-soft px-3 py-2 text-[8.5px] font-semibold text-olive">
            SLA 30 menit
          </span>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="overflow-hidden rounded-[22px] border border-line/70 bg-paper">
            <div className="grid gap-0 md:grid-cols-[1fr_290px]">
              <div className="relative aspect-[4/3] bg-sand md:aspect-auto md:min-h-[330px]">
                {product.images[active] ? (
                  <Image
                    src={product.images[active]}
                    alt={product.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 60vw"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="grid h-full place-items-center text-muted"><ImageOff size={30} /></div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-ink/75 px-2.5 py-1 text-[8px] font-semibold text-paper backdrop-blur">
                  Foto {active + 1} / {product.images.length}
                </span>
              </div>
              <div className="flex gap-2 overflow-x-auto p-2.5 md:flex-col md:overflow-y-auto">
                {product.images.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setActive(index)}
                    className={cn(
                      "relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition md:h-[96px] md:w-full",
                      active === index ? "border-ink" : "border-transparent opacity-70 hover:opacity-100",
                    )}
                    aria-label={`Lihat foto ${index + 1}`}
                  >
                    <Image src={src} alt="" fill sizes="120px" className="object-cover" />
                    <span className="absolute left-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-ink/70 text-[7px] font-bold text-paper">
                      {index + 1}
                    </span>
                  </button>
                ))}
                {product.images.length === 0 ? (
                  <div className="grid h-16 w-full place-items-center rounded-xl bg-cream text-[8px] text-muted">Tanpa foto</div>
                ) : null}
              </div>
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[12px] font-bold">Detail barang</h3>
              <span className="text-[8px] text-muted">Dikirim dari {product.city}</span>
            </div>
            <p className="mt-3 text-[10.5px] leading-[1.8] text-ink/75">{product.description}</p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-clay-soft/45 p-3.5">
                <div className="flex items-center gap-1.5 text-clay">
                  <AlertTriangle size={11} />
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em]">Minus yang dilaporkan</p>
                </div>
                <p className="mt-1.5 text-[9.5px] leading-relaxed text-ink/70">{product.minusNotes}</p>
              </div>
              <div className="rounded-2xl bg-olive-soft/45 p-3.5">
                <div className="flex items-center gap-1.5 text-olive">
                  <Package size={11} />
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em]">Kelengkapan</p>
                </div>
                <p className="mt-1.5 text-[9.5px] leading-relaxed text-ink/70">{product.completeness}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line/60 pt-4 sm:grid-cols-4">
              {product.specs.map((spec) => (
                <div key={spec.label}>
                  <p className="text-[7.5px] uppercase tracking-[0.1em] text-muted">{spec.label}</p>
                  <p className="mt-0.5 text-[9.5px] font-semibold">{spec.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-2 border-t border-line/60 pt-4 text-[9px] text-muted sm:grid-cols-3">
              <span className="flex items-center gap-1.5"><MapPin size={11} /> {product.pickup}</span>
              <span className="flex items-center gap-1.5"><Truck size={11} /> {product.weightGram.toLocaleString("id-ID")} gram</span>
              <span className="flex items-center gap-1.5"><Tag size={11} /> {product.negotiable ? "Bisa nego" : "Harga pas"}{product.minOffer ? ` · min ${formatIDR(product.minOffer)}` : ""}</span>
            </div>
          </section>

        </div>

        <aside className="space-y-4 xl:sticky xl:top-[84px] xl:self-start">
          <section className="rounded-[22px] border border-line/70 bg-paper p-4">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Penjual</p>
            <div className="mt-3 flex items-center gap-2.5">
              <Avatar name={sellerName} tone={seller?.tone} size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-[11px] font-bold">{sellerName}</p>
                  {seller?.verified ? <VerifiedMark className="text-[8px]" /> : null}
                </div>
                <p className="mt-0.5 text-[8.5px] text-muted">{seller?.city ?? product.city} · sejak {seller?.joinedAt ?? "—"}</p>
                <p className="mt-0.5 text-[8px] text-muted">
                  {seller ? `${seller.sold} terjual · ${seller.responseRate}% respons` : "Penjual baru di demo"}
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-cream/70 p-2.5">
                <p className="text-[7px] uppercase tracking-[0.1em] text-muted">Listing</p>
                <p className="mt-0.5 text-[12px] font-bold">{products.filter((p) => p.sellerId === product.sellerId).length}</p>
              </div>
              <div className="rounded-xl bg-cream/70 p-2.5">
                <p className="text-[7px] uppercase tracking-[0.1em] text-muted">Sejak</p>
                <p className="mt-0.5 text-[12px] font-bold">{seller?.joinedAt?.split(" ")[1] ?? "2026"}</p>
              </div>
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4">
            <div className="flex items-center justify-between">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Pemeriksaan otomatis</p>
              <span className="text-[7.5px] text-muted">{checks.filter((c) => c.ok).length}/{checks.length}</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {checks.map((check) => (
                <div key={check.id} className="flex items-start gap-2">
                  <span className={cn("mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full", check.ok ? "bg-olive text-paper" : "bg-clay-soft text-clay")}>
                    {check.ok ? <Check size={9} strokeWidth={3} /> : <X size={9} strokeWidth={3} />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9px] font-medium">{check.label}</p>
                    <p className="mt-0.5 text-[7.5px] leading-relaxed text-muted">{check.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[22px] border border-line/70 bg-paper p-4">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Keputusan</p>
            {canDecide ? (
              <>
                <div className="mt-3 space-y-1.5">
                  {DECISIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setDecision(option.id);
                        setReason("");
                        setNote("");
                      }}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition",
                        decision === option.id ? "border-ink bg-cream/60" : "border-line/70 hover:border-ink/25",
                      )}
                    >
                      <span className={cn(
                        "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                        decision === option.id ? "border-ink bg-ink text-paper" : "border-line text-transparent",
                      )}>
                        <Check size={9} strokeWidth={3} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[9.5px] font-semibold">{option.label}</span>
                        <span className="mt-0.5 block text-[7.5px] leading-relaxed text-muted">{option.hint}</span>
                      </span>
                    </button>
                  ))}
                </div>

                {decision !== "approve" ? (
                  <div className="mt-3">
                    <p className="text-[7.5px] font-bold uppercase tracking-[0.1em] text-muted">Alasan</p>
                    <div className="mt-1.5 space-y-1">
                      {templates.map((template) => (
                        <button
                          key={template}
                          type="button"
                          onClick={() => setReason(template)}
                          className={cn(
                            "block w-full rounded-lg px-2.5 py-1.5 text-left text-[8px] leading-relaxed transition",
                            reason === template ? "bg-ink text-paper" : "bg-cream/70 text-muted hover:text-ink",
                          )}
                        >
                          {template}
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Catatan tambahan untuk penjual…"
                      className="field-area mt-2 min-h-[64px] text-[9px]"
                    />
                  </div>
                ) : (
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-olive-soft/60 px-2.5 py-2.5 text-[7.5px] leading-relaxed text-olive">
                    <Info size={10} className="mt-0.5 shrink-0" />
                    Pastikan foto menampilkan barang yang sama dan minus sudah sesuai. Aksi ini masuk audit log.
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (decision !== "approve" && !reason) {
                      toast("Pilih alasan keputusan", { tone: "error" });
                      return;
                    }
                    setConfirmOpen(true);
                  }}
                  className={cn("btn mt-3 h-9 w-full text-[9.5px]", decision === "approve" ? "btn-ink" : decision === "reject" ? "btn-clay" : "btn-outline")}
                >
                  {DECISIONS.find((d) => d.id === decision)?.label}
                </button>
              </>
            ) : (
              <div className="mt-3 rounded-xl bg-cream/60 p-3 text-[8.5px] leading-relaxed text-muted">
                Listing ini sudah diputuskan (status {status.label}). Keputusan sebelumnya tercatat di audit log.
                <Link href="/admin/moderasi" className="mt-2 flex items-center gap-1 font-semibold text-ink">
                  Kembali ke antrean <ArrowLeft size={10} />
                </Link>
              </div>
            )}
          </section>
        </aside>
      </div>

      {confirmOpen ? (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[3px]" onClick={() => setConfirmOpen(false)} role="presentation">
          <div className="w-full max-w-md rounded-[24px] border border-line/70 bg-paper p-5 shadow-[0_30px_90px_-20px_rgba(20,18,14,0.5)]" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="flex items-start gap-3">
              <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", decision === "approve" ? "bg-olive-soft text-olive" : decision === "reject" ? "bg-clay-soft text-clay" : "bg-butter text-[#8a6a24]")}>
                {decision === "approve" ? <Check size={16} /> : <AlertTriangle size={16} />}
              </span>
              <div>
                <p className="text-[13px] font-bold">
                  {decision === "approve" ? "Setujui listing ini?" : decision === "revision" ? "Minta revisi listing?" : "Tolak listing permanen?"}
                </p>
                <p className="mt-1 text-[9px] leading-relaxed text-muted">
                  {decision === "approve"
                    ? "Listing akan langsung tayang dan bisa dibeli. Pastikan seluruh checklist sudah kamu periksa."
                    : "Penjual akan menerima notifikasi berisi alasan. Tindakan ini tidak bisa dibatalkan."}
                </p>
              </div>
            </div>
            <div className="mt-3 rounded-xl bg-cream/60 p-3 text-[9px]">
              <p className="font-semibold">{product.title}</p>
              <p className="mt-0.5 text-muted">{formatIDR(product.price)} · {sellerName}</p>
              {reason ? <p className="mt-1.5 text-muted">Alasan: {reason}</p> : null}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmOpen(false)} className="btn btn-outline btn-sm h-8">Batal</button>
              <button type="button" onClick={submit} className={cn("btn btn-sm h-8", decision === "approve" ? "btn-ink" : decision === "reject" ? "btn-clay" : "btn-ink")}>
                Ya, lanjutkan
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
