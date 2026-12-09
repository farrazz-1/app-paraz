"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  adminSettings,
  auditLogs as seedAudit,
  appUsers as seedAppUsers,
  conversations as seedConversations,
  disputes as seedDisputes,
  isoIn,
  kycSubmissions as seedKyc,
  ledgerEntries as seedLedger,
  sellerApplications as seedSellerApplications,
  orders as seedOrders,
  payouts as seedPayouts,
  products as seedProducts,
  sellers as seedSellers,
  userProfile as seedUser,
  wallet as seedWallet,
} from "./data";
import { getSession, getViewerRole } from "./auth";
import { code, uid } from "./format";
import type {
  AdminSettings,
  AppUser,
  AuditLog,
  CartLine,
  CheckoutInput,
  Conversation,
  Dispute,
  DisputeStatus,
  KycSubmission,
  LedgerEntry,
  Order,
  OrderEvent,
  Payout,
  Product,
  ProductDraft,
  SellerApplication,
  UserProfile,
  Wallet,
} from "./types";

const STAFF_NAME = "Citra Halim";
const CHECKER_NAME = "Arif Santoso";

function activeStaffName() {
  return getSession()?.name ?? STAFF_NAME;
}

type Decision = "approve" | "revision" | "reject";
type PayoutAction = "maker" | "checker" | "complete" | "fail";

interface ModerationClaim {
  by: string;
  expiresAt: string;
}

interface AppState {
  products: Product[];
  cart: CartLine[];
  liked: string[];
  conversations: Conversation[];
  orders: Order[];
  wallet: Wallet;
  user: UserProfile;
  payouts: Payout[];
  disputes: Dispute[];
  kycSubmissions: KycSubmission[];
  sellerApplications: SellerApplication[];
  auditLogs: AuditLog[];
  appUsers: AppUser[];
  settings: AdminSettings;
  ledger: LedgerEntry[];
  claims: Record<string, ModerationClaim>;

  addToCart: (productId: string) => { ok: boolean; message: string };
  removeFromCart: (productId: string) => void;
  toggleCartItem: (productId: string) => void;
  clearSelectedCart: () => void;
  toggleWishlist: (productId: string) => boolean;

  ensureConversation: (productId: string) => string;
  markConversationRead: (conversationId: string) => void;
  sendMessage: (conversationId: string, text: string) => void;
  sendOffer: (conversationId: string, amount: number) => void;
  respondToOffer: (
    conversationId: string,
    messageId: string,
    action: "accept" | "reject" | "counter",
    counterAmount?: number,
  ) => void;

  placeOrder: (input: CheckoutInput, offerNote?: string) => string[];
  payOrders: (orderIds: string[]) => void;
  confirmReceipt: (orderId: string) => void;
  openDispute: (orderId: string, reason: string, note: string) => string;

  createListing: (draft: ProductDraft) => string;
  claimListing: (productId: string) => void;
  releaseClaim: (productId: string) => void;
  decideListing: (productId: string, decision: Decision, reason: string, note: string) => void;

  decideKyc: (kycId: string, decision: "approve" | "reject", note?: string) => void;

  applyForSeller: (input: { name: string; city: string; note: string }) => void;
  decideSellerApplication: (id: string, decision: "approve" | "reject", note: string) => void;

  submitDisputeDecision: (disputeId: string, decision: "RELEASE" | "REFUND" | "RETURN_REQUIRED", note: string) => void;
  checkDispute: (disputeId: string, approve: boolean) => void;

  requestPayout: (amount: number) => { ok: boolean; message: string };
  decidePayout: (payoutId: string, action: PayoutAction) => void;

  markLedgerMatched: (entryId: string) => void;
  setUserStatus: (userId: string, status: AppUser["status"]) => void;
  updateSettings: (patch: Partial<AdminSettings>) => void;
  resetDemo: () => void;
}

function initialState() {
  return {
    products: seedProducts.map((p) => ({ ...p })),
    cart: [] as CartLine[],
    liked: ["p4", "p9"] as string[],
    conversations: seedConversations.map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m })) })),
    orders: seedOrders.map((o) => ({ ...o })),
    wallet: { ...seedWallet, transactions: seedWallet.transactions.map((t) => ({ ...t })) },
    user: { ...seedUser, addresses: seedUser.addresses.map((a) => ({ ...a })) },
    payouts: seedPayouts.map((p) => ({ ...p })),
    disputes: seedDisputes.map((d) => ({ ...d })),
    kycSubmissions: seedKyc.map((k) => ({ ...k })),
    sellerApplications: seedSellerApplications.map((a) => ({ ...a })),
    auditLogs: seedAudit.map((a) => ({ ...a })),
    appUsers: seedAppUsers.map((u) => ({ ...u })),
    settings: { ...adminSettings, bannedWords: [...adminSettings.bannedWords], categoriesActive: [...adminSettings.categoriesActive] },
    ledger: seedLedger.map((l) => ({ ...l })),
    claims: {} as Record<string, ModerationClaim>,
  };
}

function log(
  logs: AuditLog[],
  action: string,
  target: string,
  detail: string,
  risk = false,
): AuditLog[] {
  return [
    {
      id: uid("audit"),
      at: new Date().toISOString(),
      actor: activeStaffName(),
      action,
      target,
      detail,
      risk,
    },
    ...logs,
  ];
}

function pushEvent(timeline: OrderEvent[], event: OrderEvent): OrderEvent[] {
  return [...timeline.map((t) => (t.state === "active" ? { ...t, state: "done" as const } : t)), event];
}

function applyDisputeResult(
  d: Dispute,
  decision: "RELEASE" | "REFUND" | "RETURN_REQUIRED",
  orders: Order[],
): { dispute: Dispute; orders: Order[] } {
  const resolvedAt = new Date().toISOString();
  const status: DisputeStatus =
    decision === "RELEASE"
      ? "RESOLVED_RELEASE"
      : decision === "REFUND"
        ? "RESOLVED_REFUND"
        : "RETURN_REQUIRED";

  const nextOrders = orders.map((o) => {
    if (o.id !== d.orderId) return o;
    if (decision === "RELEASE") {
      return {
        ...o,
        status: "COMPLETED" as const,
        escrowStatus: "RELEASED" as const,
        completedAt: resolvedAt,
        timeline: pushEvent(o.timeline, {
          label: "Sengketa selesai",
          note: "CS memutuskan dana dilepas ke penjual",
          at: resolvedAt,
          state: "done" as const,
        }),
      };
    }
    if (decision === "REFUND") {
      return {
        ...o,
        status: "REFUNDED" as const,
        escrowStatus: "REFUNDED" as const,
        completedAt: resolvedAt,
        timeline: pushEvent(o.timeline, {
          label: "Dana dikembalikan",
          note: "Refund diproses ke saldo pembeli",
          at: resolvedAt,
          state: "done" as const,
        }),
      };
    }
    return {
      ...o,
      status: "RETURN_REQUIRED" as const,
      timeline: pushEvent(o.timeline, {
        label: "Wajib retur barang",
        note: "CS meminta pembeli mengirim barang kembali",
        at: resolvedAt,
        state: "active" as const,
      }),
    };
  });

  return {
    dispute: { ...d, status, resolvedAt, checker: d.checkerRequired ? CHECKER_NAME : undefined },
    orders: nextOrders,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState(),

      addToCart: (productId) => {
        const state = get();
        const product = state.products.find((p) => p.id === productId);
        if (!product || product.status !== "ACTIVE") {
          return { ok: false, message: "Barang ini sudah tidak tersedia." };
        }
        if (state.cart.some((c) => c.productId === productId)) {
          return { ok: false, message: "Barang sudah ada di keranjang." };
        }
        set({
          cart: [...state.cart, { productId, selected: true, addedAt: new Date().toISOString() }],
        });
        return { ok: true, message: "Ditambahkan ke keranjang." };
      },

      removeFromCart: (productId) =>
        set((s) => ({ cart: s.cart.filter((c) => c.productId !== productId) })),

      toggleCartItem: (productId) =>
        set((s) => ({
          cart: s.cart.map((c) => (c.productId === productId ? { ...c, selected: !c.selected } : c)),
        })),

      clearSelectedCart: () =>
        set((s) => ({ cart: s.cart.filter((c) => !c.selected) })),

      toggleWishlist: (productId) => {
        const liked = get().liked.includes(productId);
        set((s) => ({
          liked: liked ? s.liked.filter((id) => id !== productId) : [...s.liked, productId],
        }));
        return !liked;
      },

      ensureConversation: (productId) => {
        const state = get();
        const product = state.products.find((p) => p.id === productId);
        const existing = state.conversations.find((c) => c.productId === productId);
        if (existing) return existing.id;
        const id = uid("conv");
        const conversation: Conversation = {
          id,
          productId,
          sellerId: product?.sellerId ?? "",
          buyerName: state.user.name,
          unread: 0,
          unreadSeller: 0,
          messages: [
            {
              id: uid("msg"),
              from: "system",
              kind: "system",
              text: "Transaksi hanya melalui Sirkula. Jangan transfer langsung ke penjual.",
              at: new Date().toISOString(),
            },
          ],
        };
        set({ conversations: [conversation, ...state.conversations] });
        return id;
      },

      markConversationRead: (conversationId) => {
        const sellerView = getViewerRole() === "seller";
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? sellerView
                ? { ...c, unreadSeller: 0 }
                : { ...c, unread: 0 }
              : c,
          ),
        }));
      },

      sendMessage: (conversationId, text) => {
        const clean = text.trim();
        if (!clean) return;
        const sellerView = getViewerRole() === "seller";
        const buyerName = getSession()?.name;
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  ...(sellerView
                    ? { unreadSeller: 0, unread: c.unread + 1 }
                    : { unread: 0, unreadSeller: (c.unreadSeller ?? 0) + 1, buyerName: buyerName ?? c.buyerName }),
                  messages: [
                    ...c.messages,
                    {
                      id: uid("msg"),
                      from: sellerView ? "seller" : "buyer",
                      kind: "text",
                      text: clean,
                      at: new Date().toISOString(),
                    },
                  ],
                }
              : c,
          ),
        }));
      },

      sendOffer: (conversationId, amount) => {
        const sellerView = getViewerRole() === "seller";
        const from = sellerView ? "seller" : "buyer";
        const buyerName = getSession()?.name;
        set((s) => ({
          conversations: s.conversations.map((c) => {
            if (c.id !== conversationId) return c;
            const nextMessages = c.messages.map((m) =>
              m.offer && m.offer.status === "PENDING"
                ? { ...m, offer: { ...m.offer, status: "COUNTERED" as const } }
                : m,
            );
            return {
              ...c,
              ...(sellerView
                ? { unreadSeller: 0, unread: c.unread + 1 }
                : { unread: 0, unreadSeller: (c.unreadSeller ?? 0) + 1, buyerName: buyerName ?? c.buyerName }),
              acceptedOffer: undefined,
              messages: [
                ...nextMessages,
                {
                  id: uid("msg"),
                  from,
                  kind: "offer",
                  text: `Tawar ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount)}`,
                  at: new Date().toISOString(),
                  offer: {
                    id: uid("offer"),
                    amount,
                    from,
                    status: "PENDING",
                    at: new Date().toISOString(),
                  },
                },
              ],
            };
          }),
        }));
      },

      respondToOffer: (conversationId, messageId, action, counterAmount) => {
        const now = new Date().toISOString();
        const sellerView = getViewerRole() === "seller";
        const from = sellerView ? "seller" : "buyer";
        const seen = sellerView
          ? { unreadSeller: 0, unread: 1 }
          : { unread: 0, unreadSeller: 1 };
        set((s) => ({
          conversations: s.conversations.map((c) => {
            if (c.id !== conversationId) return c;
            const target = c.messages.find((m) => m.id === messageId);
            if (!target?.offer) return c;

            if (action === "accept") {
              return {
                ...c,
                ...seen,
                acceptedOffer: {
                  offerId: target.offer.id,
                  amount: target.offer.amount,
                  expiresAt: isoIn(24),
                  checkedOut: false,
                },
                messages: [
                  ...c.messages.map((m) => {
                    if (m.id === messageId && m.offer) {
                      return { ...m, offer: { ...m.offer, status: "ACCEPTED" as const } };
                    }
                    if (m.offer && m.offer.status === "PENDING") {
                      return { ...m, offer: { ...m.offer, status: "EXPIRED" as const } };
                    }
                    return m;
                  }),
                  {
                    id: uid("msg"),
                    from: "system",
                    kind: "system",
                    text: sellerView
                      ? "Penawaran diterima. Harga terkunci 24 jam untuk checkout pembeli."
                      : "Penawaran diterima. Harga terkunci 24 jam — selesaikan checkout sebelum masa berlaku berakhir.",
                    at: now,
                  },
                ],
              };
            }

            if (action === "reject") {
              return {
                ...c,
                ...seen,
                messages: [
                  ...c.messages.map((m) =>
                    m.id === messageId && m.offer
                      ? { ...m, offer: { ...m.offer, status: "REJECTED" as const } }
                      : m,
                  ),
                  {
                    id: uid("msg"),
                    from: "system",
                    kind: "system",
                    text: sellerView
                      ? "Kamu menolak penawaran pembeli. Percakapan tetap bisa dilanjutkan."
                      : "Kamu menolak penawaran penjual. Percakapan tetap bisa dilanjutkan.",
                    at: now,
                  },
                ],
              };
            }

            const amount = Math.max(1_000, Math.round((counterAmount ?? target.offer.amount) / 1_000) * 1_000);
            return {
              ...c,
              ...seen,
              acceptedOffer: undefined,
              messages: [
                ...c.messages.map((m) =>
                  m.id === messageId && m.offer
                    ? { ...m, offer: { ...m.offer, status: "COUNTERED" as const } }
                    : m,
                ),
                {
                  id: uid("msg"),
                  from,
                  kind: "offer",
                  text: `Tawar ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount)}`,
                  at: now,
                  offer: {
                    id: uid("offer"),
                    amount,
                    from,
                    status: "PENDING",
                    at: now,
                  },
                },
              ],
            };
          }),
        }));
      },

      placeOrder: (input, offerNote) => {
        const state = get();
        const groups = new Map<string, { product: Product; price: number }[]>();

        for (const item of input.items) {
          const product = state.products.find((p) => p.id === item.productId);
          if (!product) continue;
          const list = groups.get(product.sellerId) ?? [];
          list.push({ product, price: item.price });
          groups.set(product.sellerId, list);
        }

        const paymentRef = code("PAY");
        const createdAt = new Date().toISOString();
        const created: Order[] = [];

        groups.forEach((items, sellerId) => {
          const subtotal = items.reduce((sum, i) => sum + i.price, 0);
          const fee = Math.max(1_000, Math.round((subtotal * state.settings.feePercent) / 100));
          const shipping = items.length > 0 ? input.shipping : 0;
          const order: Order = {
            id: uid("order"),
            code: code("SRK"),
            paymentRef,
            items: items.map((i) => ({
              productId: i.product.id,
              title: i.product.title,
              image: i.product.images[0],
              price: i.price,
              condition: i.product.condition,
            })),
            sellerId,
            buyerName: state.user.name,
            status: "WAITING_PAYMENT",
            paymentStatus: "PENDING",
            paymentMethod: input.paymentMethod,
            subtotal,
            shipping,
            fee,
            total: subtotal + shipping + fee,
            courier: input.courier,
            createdAt,
            escrowStatus: "WAITING",
            address: input.address,
            note: input.note ?? offerNote,
            timeline: [
              {
                label: "Pesanan dibuat",
                note: "Stok dikunci selama 30 menit",
                at: createdAt,
                state: "done",
              },
              { label: "Menunggu pembayaran", at: createdAt, state: "active" },
              { label: "Pembayaran diterima", at: "—", state: "next" },
              { label: "Paket dikirim", at: "—", state: "next" },
              { label: "Paket tiba", at: "—", state: "next" },
              { label: "Pesanan selesai", at: "—", state: "next" },
            ],
          };
          created.push(order);
        });

        const purchasedIds = input.items.map((i) => i.productId);
        set((s) => ({
          orders: [...created, ...s.orders],
          products: s.products.map((p) =>
            purchasedIds.includes(p.id)
              ? { ...p, status: "SOLD" as const, soldAt: new Date().toISOString(), version: p.version + 1 }
              : p,
          ),
          cart: s.cart.filter((c) => !purchasedIds.includes(c.productId)),
          conversations: s.conversations.map((c) => {
            if (!purchasedIds.includes(c.productId) || !c.acceptedOffer) return c;
            return { ...c, acceptedOffer: { ...c.acceptedOffer, checkedOut: true } };
          }),
        }));

        return created.map((o) => o.id);
      },

      payOrders: (orderIds) => {
        const paidAt = new Date().toISOString();
        set((s) => ({
          orders: s.orders.map((o) => {
            if (!orderIds.includes(o.id)) return o;
            const withPaid = pushEvent(
              o.timeline.filter((t) => t.label !== "Menunggu pembayaran"),
              {
                label: "Pembayaran diterima",
                note: "Dana ditahan aman di escrow hingga barang diterima",
                at: paidAt,
                state: "active",
              },
            );
            return {
              ...o,
              status: "PAID_IN_ESCROW" as const,
              paymentStatus: "PAID" as const,
              paidAt,
              escrowStatus: "HELD" as const,
              timeline: withPaid,
            };
          }),
          wallet: {
            ...s.wallet,
            escrow: s.wallet.escrow + s.orders.filter((o) => orderIds.includes(o.id)).reduce((sum, o) => sum + o.total, 0),
          },
        }));
      },

      confirmReceipt: (orderId) => {
        const at = new Date().toISOString();
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: "COMPLETED" as const,
                  escrowStatus: "RELEASED" as const,
                  completedAt: at,
                  timeline: pushEvent(o.timeline, {
                    label: "Pesanan selesai",
                    note: "Kamu mengonfirmasi barang diterima. Dana diteruskan ke penjual.",
                    at,
                    state: "done" as const,
                  }),
                }
              : o,
          ),
        }));
      },

      openDispute: (orderId, reason, note) => {
        const state = get();
        const order = state.orders.find((o) => o.id === orderId);
        if (!order) return "";
        const openedAt = new Date().toISOString();
        const item = order.items[0];
        const conversation = state.conversations.find((c) => c.productId === item?.productId);
        const dispute: Dispute = {
          id: uid("dispute"),
          code: code("DSP"),
          orderId: order.id,
          orderCode: order.code,
          title: item?.title ?? "Pesanan",
          image: item?.image ?? "",
          amount: order.subtotal,
          buyerName: state.user.name,
          sellerName: seedSellers.find((s) => s.id === order.sellerId)?.name ?? "Penjual",
          reason,
          description: note,
          openedAt,
          slaDueAt: isoIn(48),
          status: "OPEN",
          priority: order.subtotal >= 3_000_000 ? "tinggi" : "normal",
          evidence: [{ id: uid("ev"), label: "Catatan pembeli", note }],
          chat: conversation
            ? conversation.messages.flatMap((m) =>
                m.from === "system" ? [] : [{ from: m.from, text: m.text ?? "", at: m.at }],
              )
            : [],
          tracking: order.timeline.map((t) => ({ label: t.label, at: t.at, done: t.state === "done" })),
          checkerRequired: order.subtotal >= state.settings.disputeThreshold,
        };
        set((s) => ({
          disputes: [dispute, ...s.disputes],
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: "DISPUTED" as const,
                  escrowStatus: "FROZEN" as const,
                  disputeId: dispute.id,
                  timeline: pushEvent(o.timeline, {
                    label: "Komplain diajukan",
                    note: "Escrow & payout dibekukan. CS akan menghubungi kedua pihak.",
                    at: openedAt,
                    state: "active" as const,
                  }),
                }
              : o,
          ),
          auditLogs: log(
            s.auditLogs,
            "OPEN_DISPUTE",
            `Dispute ${dispute.code}`,
            `Dibuka oleh pembeli · ${reason}`,
            true,
          ),
        }));
        return dispute.code;
      },

      createListing: (draft) => {
        const id = uid("listing");
        const createdAt = new Date().toISOString();
        const product: Product = {
          id,
          title: draft.title,
          category: draft.category,
          condition: draft.condition,
          price: draft.price,
          city: draft.city,
          sellerId: "me",
          images: draft.images,
          description: draft.description,
          minusNotes: draft.minusNotes || "Tidak ada minus.",
          completeness: draft.completeness || "Sesuai foto.",
          specs: [
            { label: "Merek", value: draft.brand || "Tidak dicantumkan" },
            { label: "Ukuran", value: draft.size || "Tidak dicantumkan" },
            { label: "Berat", value: `${draft.weightGram} gram` },
          ],
          weightGram: draft.weightGram,
          negotiable: draft.negotiable,
          minOffer: draft.negotiable ? draft.minOffer : undefined,
          status: "PENDING_REVIEW",
          createdAt,
          views: 0,
          likes: 0,
          version: 1,
          pickup: draft.pickup,
        };
        set((s) => ({
          products: [product, ...s.products],
          auditLogs: log(
            s.auditLogs,
            "SUBMIT_LISTING",
            `Listing ${id}`,
            `${draft.title} · masuk antrean pre-moderation`,
          ),
        }));
        return id;
      },

      claimListing: (productId) => {
        set((s) => ({
          claims: {
            ...s.claims,
            [productId]: { by: activeStaffName(), expiresAt: isoIn(0.25) },
          },
          auditLogs: log(s.auditLogs, "CLAIM_QUEUE", `Moderasi ${productId}`, "Lease 15 menit"),
        }));
      },

      releaseClaim: (productId) =>
        set((s) => {
          const next = { ...s.claims };
          delete next[productId];
          return { claims: next };
        }),

      decideListing: (productId, decision, reason, note) => {
        const statusMap = {
          approve: "ACTIVE",
          revision: "NEEDS_REVISION",
          reject: "REJECTED",
        } as const;
        set((s) => {
          const product = s.products.find((p) => p.id === productId);
          const nextStatus = statusMap[decision];
          const nextClaims = { ...s.claims };
          delete nextClaims[productId];
          return {
            products: s.products.map((p) =>
              p.id === productId
                ? {
                    ...p,
                    status: nextStatus,
                    version: p.version + 1,
                    revisionNote:
                      decision === "approve"
                        ? undefined
                        : [reason, note].filter(Boolean).join(" — "),
                  }
                : p,
            ),
            claims: nextClaims,
            auditLogs: log(
              s.auditLogs,
              decision === "approve" ? "APPROVE_LISTING" : decision === "revision" ? "REQUEST_REVISION" : "REJECT_LISTING",
              `Listing ${productId}`,
              `${product?.title ?? "Listing"} · ${[reason, note].filter(Boolean).join(" — ") || "Disetujui"}`,
              decision !== "approve",
            ),
          };
        });
      },

      decideKyc: (kycId, decision, note) => {
        set((s) => {
          const kyc = s.kycSubmissions.find((k) => k.id === kycId);
          return {
            kycSubmissions: s.kycSubmissions.map((k) =>
              k.id === kycId
                ? {
                    ...k,
                    status: decision === "approve" ? "APPROVED" : "REJECTED",
                    note: note ?? k.note,
                  }
                : k,
            ),
            auditLogs: log(
              s.auditLogs,
              decision === "approve" ? "APPROVE_KYC" : "REJECT_KYC",
              `KYC ${kycId}`,
              `${kyc?.name ?? "Pemohon"} · ${note ?? (decision === "approve" ? "Dokumen cocok" : "Dokumen tidak valid")}`,
              true,
            ),
          };
        });
      },

      applyForSeller: ({ name, city, note }) => {
        const session = getSession();
        if (!session) return;
        const state = get();
        const existing = state.sellerApplications.find((a) => a.email === session.email);
        if (existing && (existing.status === "PENDING" || existing.status === "APPROVED")) return;
        const application: SellerApplication = {
          id: uid("seller"),
          email: session.email,
          name: name.trim() || session.name,
          city: city.trim() || "Jakarta",
          note: note.trim() || undefined,
          status: "PENDING",
          submittedAt: new Date().toISOString(),
        };
        set((s) => ({
          sellerApplications: [application, ...s.sellerApplications],
          auditLogs: log(
            s.auditLogs,
            "APPLY_SELLER",
            `Izin jual ${application.email}`,
            `${application.name} · ${application.city}`,
          ),
        }));
      },

      decideSellerApplication: (id, decision, note) => {
        set((s) => {
          const target = s.sellerApplications.find((a) => a.id === id);
          if (!target || target.status !== "PENDING") return {};
          return {
            sellerApplications: s.sellerApplications.map((a) =>
              a.id === id
                ? {
                    ...a,
                    status: decision === "approve" ? ("APPROVED" as const) : ("REJECTED" as const),
                    decidedAt: new Date().toISOString(),
                    decidedBy: activeStaffName(),
                    decisionNote: note.trim() || undefined,
                  }
                : a,
            ),
            auditLogs: log(
              s.auditLogs,
              decision === "approve" ? "APPROVE_SELLER" : "REJECT_SELLER",
              `Izin jual ${target.email}`,
              `${target.name} · ${note.trim() || (decision === "approve" ? "Disetujui" : "Ditolak")}`,
              decision !== "approve",
            ),
          };
        });
      },

      submitDisputeDecision: (disputeId, decision, note) => {
        set((s) => {
          const dispute = s.disputes.find((d) => d.id === disputeId);
          if (!dispute) return {};
          if (dispute.checkerRequired) {
            return {
              disputes: s.disputes.map((d) =>
                d.id === disputeId
                  ? {
                      ...d,
                      status: "PENDING_CHECKER" as const,
                      maker: activeStaffName(),
                      makerDecision: decision,
                      makerNote: note,
                    }
                  : d,
              ),
              auditLogs: log(
                s.auditLogs,
                "SUBMIT_DISPUTE_DECISION",
                `Dispute ${dispute.code}`,
                `${decision} · menunggu checker · ${note}`,
                true,
              ),
            };
          }
          const result = applyDisputeResult({ ...dispute, maker: activeStaffName(), makerDecision: decision, makerNote: note }, decision, s.orders);
          return {
            disputes: s.disputes.map((d) => (d.id === disputeId ? result.dispute : d)),
            orders: result.orders,
            auditLogs: log(
              s.auditLogs,
              "RESOLVE_DISPUTE",
              `Dispute ${dispute.code}`,
              `${decision} · ${note}`,
              true,
            ),
          };
        });
      },

      checkDispute: (disputeId, approve) => {
        set((s) => {
          const dispute = s.disputes.find((d) => d.id === disputeId);
          if (!dispute || !dispute.makerDecision) return {};
          if (!approve) {
            return {
              disputes: s.disputes.map((d) =>
                d.id === disputeId
                  ? { ...d, status: "OPEN" as const, maker: undefined, makerDecision: undefined, makerNote: undefined }
                  : d,
              ),
              auditLogs: log(
                s.auditLogs,
                "REJECT_DISPUTE_CHECKER",
                `Dispute ${dispute.code}`,
                "Dikembalikan ke maker untuk investigasi ulang",
                true,
              ),
            };
          }
          const result = applyDisputeResult(
            { ...dispute, checker: CHECKER_NAME },
            dispute.makerDecision,
            s.orders,
          );
          return {
            disputes: s.disputes.map((d) => (d.id === disputeId ? result.dispute : d)),
            orders: result.orders,
            auditLogs: log(
              s.auditLogs,
              "APPROVE_DISPUTE_CHECKER",
              `Dispute ${dispute.code}`,
              `Keputusan ${dispute.makerDecision} disetujui checker · ${CHECKER_NAME}`,
              true,
            ),
          };
        });
      },

      requestPayout: (amount) => {
        const state = get();
        if (amount <= 0) return { ok: false, message: "Nominal tidak valid." };
        if (amount > state.wallet.available) {
          return { ok: false, message: "Saldo siap tarik tidak mencukupi." };
        }
        if (state.user.kycStatus !== "TERVERIFIKASI") {
          return { ok: false, message: "Selesaikan verifikasi identitas terlebih dahulu." };
        }
        const pending = state.payouts.find(
          (p) => p.fromUser && (p.status === "PENDING_MAKER" || p.status === "PENDING_CHECKER" || p.status === "PROCESSING"),
        );
        if (pending) {
          return { ok: false, message: "Masih ada pencairan yang sedang diproses." };
        }
        const id = uid("payout");
        const payout: Payout = {
          id,
          sellerName: state.user.name,
          sellerId: "me",
          amount,
          bankMasked: state.user.bankMasked,
          requestedAt: new Date().toISOString(),
          status: "PENDING_MAKER",
          fromUser: true,
        };
        set((s) => ({
          payouts: [payout, ...s.payouts],
          wallet: {
            ...s.wallet,
            available: s.wallet.available - amount,
            hold: s.wallet.hold + amount,
            transactions: [
              {
                id: uid("tx"),
                title: `Pencairan ke ${s.user.bankMasked}`,
                amount: -amount,
                type: "payout",
                status: "DIPROSES",
                at: new Date().toISOString(),
                ref: id,
              },
              ...s.wallet.transactions,
            ],
          },
          auditLogs: log(
            s.auditLogs,
            "REQUEST_PAYOUT",
            `Payout ${id}`,
            `${amount} · ${state.user.bankMasked}`,
          ),
        }));
        return { ok: true, message: "Permintaan pencairan dikirim." };
      },

      decidePayout: (payoutId, action) => {
        set((s) => {
          const payout = s.payouts.find((p) => p.id === payoutId);
          if (!payout) return {};
          const now = new Date().toISOString();

          if (action === "maker" && payout.status === "PENDING_MAKER") {
            const requiresChecker = payout.amount > s.settings.payoutThreshold;
            return {
              payouts: s.payouts.map((p) =>
                p.id === payoutId
                  ? {
                      ...p,
                      status: requiresChecker ? ("PENDING_CHECKER" as const) : ("PROCESSING" as const),
                      maker: activeStaffName(),
                      makerAt: now,
                    }
                  : p,
              ),
              auditLogs: log(
                s.auditLogs,
                "APPROVE_PAYOUT",
                `Payout ${payoutId}`,
                requiresChecker
                  ? `Diajukan ke checker · ${payout.amount}`
                  : `Disetujui maker · ${payout.amount}`,
                requiresChecker,
              ),
            };
          }

          if (action === "checker" && payout.status === "PENDING_CHECKER") {
            return {
              payouts: s.payouts.map((p) =>
                p.id === payoutId
                  ? { ...p, status: "PROCESSING" as const, checker: CHECKER_NAME }
                  : p,
              ),
              auditLogs: log(
                s.auditLogs,
                "APPROVE_PAYOUT_CHECKER",
                `Payout ${payoutId}`,
                `Disetujui checker · ${payout.amount}`,
                true,
              ),
            };
          }

          if (action === "complete" && payout.status === "PROCESSING") {
            return {
              payouts: s.payouts.map((p) =>
                p.id === payoutId
                  ? { ...p, status: "COMPLETED" as const, completedAt: now }
                  : p,
              ),
              wallet: payout.fromUser
                ? {
                    ...s.wallet,
                    hold: Math.max(0, s.wallet.hold - payout.amount),
                    transactions: s.wallet.transactions.map((t) =>
                      t.ref === payoutId ? { ...t, status: "SELESAI" as const } : t,
                    ),
                  }
                : s.wallet,
              auditLogs: log(
                s.auditLogs,
                "COMPLETE_PAYOUT",
                `Payout ${payoutId}`,
                `Disbursement selesai · ${payout.amount}`,
              ),
            };
          }

          if (action === "fail" && (payout.status === "PENDING_MAKER" || payout.status === "PENDING_CHECKER" || payout.status === "PROCESSING")) {
            return {
              payouts: s.payouts.map((p) =>
                p.id === payoutId ? { ...p, status: "FAILED" as const, completedAt: now } : p,
              ),
              wallet: payout.fromUser
                ? {
                    ...s.wallet,
                    available: s.wallet.available + payout.amount,
                    hold: Math.max(0, s.wallet.hold - payout.amount),
                    transactions: s.wallet.transactions.map((t) =>
                      t.ref === payoutId ? { ...t, status: "DITAHAN" as const } : t,
                    ),
                  }
                : s.wallet,
              auditLogs: log(
                s.auditLogs,
                "FAIL_PAYOUT",
                `Payout ${payoutId}`,
                "Disbursement gagal · dana dikembalikan ke saldo",
                true,
              ),
            };
          }

          return {};
        });
      },

      markLedgerMatched: (entryId) =>
        set((s) => ({
          ledger: s.ledger.map((l) =>
            l.id === entryId ? { ...l, status: "MATCHED" as const } : l,
          ),
          auditLogs: log(s.auditLogs, "RECONCILE_LEDGER", `Ledger ${entryId}`, "Ditandai cocok dengan mutasi gateway"),
        })),

      setUserStatus: (userId, status) =>
        set((s) => ({
          appUsers: s.appUsers.map((u) => (u.id === userId ? { ...u, status } : u)),
          auditLogs: log(
            s.auditLogs,
            status === "BANNED" ? "BAN_USER" : status === "SUSPENDED" ? "SUSPEND_USER" : "REACTIVATE_USER",
            `User ${userId}`,
            `Status diubah menjadi ${status}`,
            status !== "ACTIVE",
          ),
        })),

      updateSettings: (patch) =>
        set((s) => ({
          settings: { ...s.settings, ...patch },
          auditLogs: log(
            s.auditLogs,
            "CHANGE_CONFIG",
            "Konfigurasi platform",
            Object.keys(patch).join(", "),
            true,
          ),
        })),

      resetDemo: () => set(initialState()),
    }),
    {
      name: "sirkula-demo-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

export const selectUnread = (state: AppState) => {
  const session = getSession();
  if (session?.sellerId) {
    return state.conversations.reduce(
      (sum, c) => sum + (c.sellerId === session.sellerId ? (c.unreadSeller ?? 0) : 0),
      0,
    );
  }
  return state.conversations.reduce((sum, c) => sum + c.unread, 0);
};

export const selectCartCount = (state: AppState) => state.cart.length;

export const selectActiveProducts = (state: AppState) =>
  state.products.filter((p) => p.status === "ACTIVE");
