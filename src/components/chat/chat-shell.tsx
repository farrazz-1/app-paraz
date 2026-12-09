"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import { sellers } from "@/lib/data";
import { getSession, getViewerRole, type ViewerRole } from "@/lib/auth";
import { cn, formatIDR, formatTime } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import type { Conversation, Message } from "@/lib/types";
import { Countdown } from "@/components/ui";

export function ChatShell() {
  const router = useRouter();
  const params = useSearchParams();
  const conversations = useAppStore((s) => s.conversations);
  const products = useAppStore((s) => s.products);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const sendOffer = useAppStore((s) => s.sendOffer);
  const respondToOffer = useAppStore((s) => s.respondToOffer);
  const markRead = useAppStore((s) => s.markConversationRead);

  const role: ViewerRole = getViewerRole();
  const isSeller = role === "seller";
  const sellerId = getSession()?.sellerId;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [counterFor, setCounterFor] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const autoSelected = useRef(false);

  const visibleConversations = useMemo(
    () => (isSeller ? conversations.filter((c) => c.sellerId === sellerId) : conversations),
    [conversations, isSeller, sellerId],
  );
  const selected = visibleConversations.find((c) => c.id === selectedId) ?? null;
  const selectedProduct = products.find((p) => p.id === selected?.productId);
  const selectedSeller = sellers.find((s) => s.id === selected?.sellerId);
  const threadName = isSeller ? (selected?.buyerName ?? "Pembeli") : selectedSeller?.name;

  function unreadOf(conversation: Conversation) {
    return isSeller ? (conversation.unreadSeller ?? 0) : conversation.unread;
  }

  useEffect(() => {
    const fromQuery = params.get("c");
    if (fromQuery && visibleConversations.some((c) => c.id === fromQuery)) {
      setSelectedId(fromQuery);
      return;
    }
    if (!autoSelected.current && typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches) {
      autoSelected.current = true;
      const first = visibleConversations[0];
      if (first) {
        setSelectedId(first.id);
        router.replace(`/chat?c=${first.id}`, { scroll: false });
      }
    }
  }, [params, visibleConversations, router]);

  useEffect(() => {
    if (!selectedId) return;
    markRead(selectedId);
  }, [selectedId, markRead]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [selectedId, selected?.messages.length]);

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleConversations
      .map((conv) => {
        const product = products.find((p) => p.id === conv.productId);
        const seller = sellers.find((s) => s.id === conv.sellerId);
        const last = [...conv.messages].reverse()[0];
        return { conv, product, seller, last };
      })
      .filter(({ conv, product, seller }) => {
        if (!q) return true;
        return (
          product?.title.toLowerCase().includes(q) ||
          seller?.name.toLowerCase().includes(q) ||
          conv.buyerName?.toLowerCase().includes(q)
        );
      });
  }, [visibleConversations, products, search]);

  function selectConversation(id: string) {
    setSelectedId(id);
    setDraft("");
    setOfferOpen(false);
    setCounterFor(null);
    router.replace(`/chat?c=${id}`, { scroll: false });
  }

  function talk() {
    if (!selected || !draft.trim()) return;
    sendMessage(selected.id, draft);
    setDraft("");
  }

  function submitOffer() {
    if (!selected || !selectedProduct) return;
    const amount = Number(offerAmount.replace(/\D/g, ""));
    if (!amount || amount < 10_000) {
      toast("Masukkan nominal tawaran yang valid", { tone: "error" });
      return;
    }
    if (amount > selectedProduct.price) {
      toast("Tawaran tidak boleh melebihi harga listing", { tone: "error" });
      return;
    }
    if (counterFor) {
      respondToOffer(selected.id, counterFor, "counter", amount);
      setCounterFor(null);
    } else {
      sendOffer(selected.id, amount);
    }
    setOfferAmount("");
    setOfferOpen(false);
    toast("Penawaran terkirim", {
      description: isSeller
        ? "Tunggu jawaban pembeli, ya."
        : "Tunggu balasan penjual sebentar, ya.",
    });
  }

  const accepted = selected?.acceptedOffer;

  return (
    <div className="container-x pb-6 pt-4 sm:pt-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="eyebrow flex items-center gap-1.5">
            <ShieldCheck size={11} className="text-olive" /> Nego aman · dilindungi escrow
          </p>
          <h1 className="mt-1.5 text-[26px] font-bold tracking-[-0.045em] sm:text-[32px]">Pesan</h1>
        </div>
        <span className="hidden rounded-full border border-line px-3 py-1.5 text-[9px] font-medium text-muted sm:block">
          {visibleConversations.filter((c) => unreadOf(c) > 0).length} percakapan baru
        </span>
      </div>

      <div className="grid h-[calc(100dvh-120px)] min-h-[560px] max-h-[820px] overflow-hidden rounded-[26px] border border-line/80 bg-paper shadow-soft lg:grid-cols-[340px_1fr] xl:grid-cols-[370px_1fr]">
        {/* Conversation list */}
        <aside
          className={cn(
            "h-full min-h-0 flex-col border-line/80 lg:flex lg:border-r",
            selectedId ? "hidden" : "flex",
          )}
        >
          <div className="border-b border-line/70 p-4">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari percakapan…"
                className="field h-10 rounded-full pl-9 text-[12px]"
                aria-label="Cari percakapan"
              />
            </div>
          </div>
          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto p-2">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-[11px] text-muted">Tidak ada percakapan yang cocok.</div>
            ) : (
              filteredConversations.map(({ conv, product, seller, last }) => {
                const isActive = conv.id === selectedId;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => selectConversation(conv.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-2xl p-3 text-left transition",
                      isActive ? "bg-ink text-paper" : "hover:bg-cream",
                    )}
                  >
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                      {product ? (
                        <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-[11.5px] font-bold">
                          {isSeller ? (conv.buyerName ?? "Pembeli") : (seller?.name ?? "Penjual")}
                        </span>
                        <span className={cn("shrink-0 text-[8.5px]", isActive ? "text-paper/45" : "text-muted")}>
                          {last ? formatTime(last.at) : ""}
                        </span>
                      </span>
                      <span className={cn("mt-0.5 block truncate text-[9.5px]", isActive ? "text-paper/55" : "text-muted")}>
                        {product?.title}
                      </span>
                      <span className="mt-1 flex items-center justify-between gap-2">
                        <span className={cn("line-clamp-1 text-[10px]", isActive ? "text-paper/75" : "text-ink/65")}>
                          {last?.text ?? "Mulai percakapan"}
                        </span>
                        {unreadOf(conv) > 0 ? (
                          <span className="grid h-4 min-w-4 shrink-0 place-items-center rounded-full bg-clay px-1 text-[8px] font-bold text-paper">
                            {unreadOf(conv)}
                          </span>
                        ) : conv.acceptedOffer ? (
                          <span className={cn("shrink-0 rounded-full px-1.5 py-0.5 text-[7.5px] font-bold", isActive ? "bg-paper/15 text-butter" : "bg-olive-soft text-olive")}>
                            Deal
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
          <div className="border-t border-line/60 p-3.5 text-center text-[9px] text-muted">
            Semua pesan dimoderasi sistem · transaksi hanya via Sirkula
          </div>
        </aside>

        {/* Thread */}
        <section className={cn("h-full min-h-0 flex-col", selectedId ? "flex" : "hidden lg:flex")}>
          {selected && selectedProduct ? (
            <>
              <div className="flex shrink-0 items-center gap-3 border-b border-line/70 px-3.5 py-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(null);
                    router.replace("/chat", { scroll: false });
                  }}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-ink lg:hidden"
                  aria-label="Kembali ke daftar pesan"
                >
                  <ArrowLeft size={15} />
                </button>
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-sand">
                  <Image src={selectedProduct.images[0]} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-[12px] font-bold">{threadName}</p>
                    <span className="h-1 w-1 rounded-full bg-olive" />
                    <span className="hidden text-[8.5px] text-muted sm:inline">{isSeller ? "Pembeli" : "Penjual"}</span>
                  </div>
                  <p className="mt-0.5 truncate text-[9.5px] text-muted">
                    {selectedProduct.title} · {formatIDR(selectedProduct.price)}
                  </p>
                </div>
                <Link
                  href={`/produk/${selectedProduct.id}`}
                  className="hidden shrink-0 items-center gap-1 rounded-full border border-line px-3 py-2 text-[9px] font-semibold transition hover:border-ink sm:flex"
                >
                  Lihat barang <ArrowUpRight size={11} />
                </Link>
              </div>

              <div ref={scrollRef} className="thin-scroll min-h-0 flex-1 overflow-y-auto px-3.5 py-5 sm:px-5">
                <div className="mx-auto mb-5 flex max-w-sm items-center gap-2 rounded-2xl bg-olive-soft/60 px-3.5 py-2.5 text-[9.5px] leading-snug text-olive">
                  <ShieldCheck size={14} className="shrink-0" />
                  Jangan bertransaksi di luar Sirkula. Pembayaran hanya lewat checkout escrow.
                </div>

                <div className="space-y-2.5">
                  {selected.messages.map((message, index) =>
                    message.kind === "system" ? (
                      <div key={message.id} className="py-2 text-center">
                        <span className="inline-flex max-w-[85%] items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-[8.5px] leading-snug text-muted">
                          <Check size={9} /> {message.text}
                        </span>
                      </div>
                    ) : message.kind === "offer" ? (
                      <OfferMessage
                        key={message.id}
                        message={message}
                        role={role}
                        canAct={
                          !accepted &&
                          message.offer?.from === (isSeller ? "buyer" : "seller") &&
                          message.offer.status === "PENDING" &&
                          index ===
                            selected.messages.map((m) => m.kind === "offer").lastIndexOf(true)
                        }
                        onAccept={() => {
                          if (!message.offer) return;
                          respondToOffer(selected.id, message.id, "accept");
                          toast("Penawaran diterima", {
                            description: isSeller
                              ? "Pembeli akan melanjutkan checkout."
                              : "Harga terkunci 24 jam. Lanjutkan checkout.",
                          });
                        }}
                        onReject={() => {
                          respondToOffer(selected.id, message.id, "reject");
                          toast("Penawaran ditolak", { tone: "info" });
                        }}
                        onCounter={() => {
                          if (!message.offer) return;
                          setCounterFor(message.id);
                          setOfferAmount(String(Math.max(10_000, message.offer.amount - 50_000)));
                          setOfferOpen(true);
                        }}
                      />
                    ) : (
                      <TextMessage key={message.id} message={message} role={role} />
                    ),
                  )}
                </div>
              </div>

              {accepted ? (
                <div className="shrink-0 border-t border-olive/20 bg-olive-soft/50 px-3.5 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-olive/25 bg-paper/70 px-3.5 py-2.5">
                    <div>
                      <p className="flex items-center gap-1.5 text-[10px] font-bold text-olive">
                        <Tag size={11} /> Harga disepakati {formatIDR(accepted.amount)}
                      </p>
                      <Countdown target={accepted.expiresAt} compact className="mt-0.5 text-[9px] text-muted" />
                    </div>
                    {isSeller ? (
                      <span className="rounded-full bg-paper/70 px-3 py-2 text-[9px] font-semibold text-olive">
                        Menunggu pembeli checkout
                      </span>
                    ) : (
                      <Link
                        href={`/checkout?produk=${selectedProduct.id}&offer=${accepted.amount}`}
                        className="btn btn-ink btn-sm h-9"
                      >
                        Checkout <ChevronRight size={12} />
                      </Link>
                    )}
                  </div>
                </div>
              ) : null}

              {/* Composer */}
              <div className="shrink-0 border-t border-line/70 bg-paper p-2.5 sm:p-3.5">
                {offerOpen ? (
                  <div className="mb-2 rounded-2xl border border-line bg-cream/60 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold">
                        {counterFor
                          ? isSeller
                            ? "Tawar balik ke pembeli"
                            : "Tawar balik ke penjual"
                          : "Ajukan penawaranmu"}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setOfferOpen(false);
                          setCounterFor(null);
                          setOfferAmount("");
                        }}
                        className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-paper"
                        aria-label="Tutup penawaran"
                      >
                        <X size={12} />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex h-10 flex-1 items-center rounded-full border border-line bg-paper px-3.5">
                        <span className="text-[11px] font-semibold text-muted">Rp</span>
                        <input
                          value={offerAmount ? Number(offerAmount).toLocaleString("id-ID") : ""}
                          onChange={(e) => setOfferAmount(e.target.value.replace(/\D/g, ""))}
                          inputMode="numeric"
                          placeholder="0"
                          className="w-full bg-transparent px-2 text-[13px] font-bold outline-none"
                          aria-label="Nominal tawaran"
                          autoFocus
                        />
                      </div>
                      <button type="button" onClick={submitOffer} className="btn btn-ink h-10 px-4">
                        Kirim
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {[0.95, 0.9, 0.85].map((pct) => {
                        const value = Math.round((selectedProduct.price * pct) / 10_000) * 10_000;
                        return (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setOfferAmount(String(value))}
                            className="rounded-full bg-paper px-2.5 py-1 text-[8.5px] font-medium text-muted transition hover:text-ink"
                          >
                            {Math.round((1 - pct) * 100)}% · {formatIDR(value)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                <form
                  className="flex items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    talk();
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      const base = Number(offerAmount) || selectedProduct.price;
                      setOfferAmount(String(Math.round((base * 0.9) / 10_000) * 10_000));
                      setOfferOpen((v) => !v);
                      setCounterFor(null);
                    }}
                    className={cn(
                      "grid h-10 w-10 shrink-0 place-items-center rounded-full border transition",
                      offerOpen ? "border-ink bg-ink text-paper" : "border-line text-ink hover:border-ink",
                    )}
                    aria-label="Ajukan penawaran"
                  >
                    <Tag size={15} />
                  </button>
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Tulis pesan atau tanyakan kondisi barang…"
                    className="h-11 min-w-0 flex-1 rounded-full border border-line bg-paper px-4 text-[12px] outline-none focus:border-ink"
                    aria-label="Pesan"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-paper transition disabled:opacity-30"
                    aria-label="Kirim pesan"
                  >
                    <Send size={15} />
                  </button>
                </form>
                <p className="mt-2 text-center text-[8px] text-muted">
                  Sirkula tidak pernah meminta transfer di luar checkout.
                </p>
              </div>
            </>
          ) : (
            <div className="grid h-full place-items-center p-8">
              <div className="max-w-xs text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream">
                  <MessageCircle size={25} fontWeight={300} />
                </span>
                <p className="mt-4 font-serif text-2xl">Mulai dari satu pertanyaan.</p>
                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  Pilih percakapan untuk bertanya kondisi barang, nego harga, atau mengatur
                  pengiriman.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function TextMessage({ message, role }: { message: Message; role: ViewerRole }) {
  const mine = role === "seller" ? message.from === "seller" : message.from === "buyer";
  return (
    <div className={cn("flex items-end gap-2", mine ? "justify-end" : "justify-start")}>
      {!mine ? (
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-olive-soft text-[8px] font-bold text-olive">
          {role === "seller" ? "B" : "P"}
        </span>
      ) : null}
      <div
        className={cn(
          "max-w-[78%] rounded-[18px] px-3.5 py-2.5 text-[11.5px] leading-[1.6] sm:max-w-[70%]",
          mine
            ? "rounded-br-md bg-ink text-paper"
            : "rounded-bl-md border border-line/60 bg-cream text-ink",
        )}
      >
        <p>{message.text}</p>
        <p className={cn("mt-1 text-right text-[8px]", mine ? "text-paper/40" : "text-muted/70")}>
          {formatTime(message.at)}
        </p>
      </div>
    </div>
  );
}

function OfferMessage({
  message,
  role,
  canAct,
  onAccept,
  onReject,
  onCounter,
}: {
  message: Message;
  role: ViewerRole;
  canAct: boolean;
  onAccept: () => void;
  onReject: () => void;
  onCounter: () => void;
}) {
  if (!message.offer) return null;
  const offer = message.offer;
  const mine = role === "seller" ? offer.from === "seller" : offer.from === "buyer";
  const hint =
    offer.from === "seller"
      ? mine
        ? "Pembeli bisa menerima, menolak, atau menawar balik."
        : "Harga terkunci 24 jam setelah kamu terima."
      : mine
        ? "Penjual bisa menerima, menolak, atau menawar balik."
        : "Kamu bisa menerima, menolak, atau menawar balik.";
  const statusLabel: Record<string, string> = {
    PENDING: "Menunggu jawaban",
    ACCEPTED: "Disetujui",
    REJECTED: "Ditolak",
    COUNTERED: "Dibalas",
    EXPIRED: "Kedaluwarsa",
  };

  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "w-[86%] max-w-[350px] overflow-hidden rounded-[22px] border",
          mine ? "border-ink/10 bg-ink text-paper" : "border-line bg-paper",
        )}
      >
        <div className="flex items-center justify-between gap-3 px-4 pt-3.5">
          <span
            className={cn(
              "flex items-center gap-1.5 text-[8.5px] font-bold uppercase tracking-[0.1em]",
              mine ? "text-paper/50" : "text-muted",
            )}
          >
            <Tag size={11} />
            {mine ? "Tawaranmu" : offer.from === "seller" ? "Tawaran penjual" : "Tawaran pembeli"}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[8px] font-bold",
              offer.status === "ACCEPTED"
                ? "bg-olive-soft text-olive"
                : offer.status === "REJECTED" || offer.status === "EXPIRED"
                  ? mine
                    ? "bg-paper/10 text-paper/50"
                    : "bg-cream text-muted"
                  : mine
                    ? "bg-paper/10 text-butter"
                    : "bg-butter text-[#8a6a24]",
            )}
          >
            {statusLabel[offer.status]}
          </span>
        </div>
        <div className="px-4 pb-3.5 pt-2">
          <p className={cn("font-serif text-[30px] leading-none", mine ? "text-butter" : "text-ink")}>
            {formatIDR(offer.amount)}
          </p>
          <p className={cn("mt-2 text-[9.5px] leading-snug", mine ? "text-paper/45" : "text-muted")}>
            {hint}
          </p>
        </div>
        {canAct ? (
          <div className="flex gap-1.5 border-t border-line/60 p-2">
            <button type="button" onClick={onAccept} className="btn btn-ink btn-sm h-9 flex-1">
              Terima
            </button>
            <button type="button" onClick={onCounter} className="btn btn-outline btn-sm h-9 flex-1 px-2">
              Tawar balik
            </button>
            <button
              type="button"
              onClick={onReject}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-clay"
              aria-label="Tolak penawaran"
            >
              <X size={14} />
            </button>
          </div>
        ) : offer.status === "ACCEPTED" ? (
          <div className="flex items-center gap-1.5 border-t border-line/60 bg-olive-soft/50 px-4 py-2.5 text-[9px] font-semibold text-olive">
            <Check size={11} strokeWidth={3} />
            {role === "seller" ? "Harga sepakat · menunggu checkout pembeli" : "Harga sepakat · lanjutkan checkout"}
          </div>
        ) : null}
      </div>
    </div>
  );
}
