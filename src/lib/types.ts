export type CategoryId =
  | "elektronik"
  | "fashion"
  | "furnitur"
  | "hobi"
  | "rumah"
  | "olahraga";

export type ConditionId = "seperti-baru" | "sangat-baik" | "baik" | "minus";

export type ProductStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "ACTIVE"
  | "NEEDS_REVISION"
  | "REJECTED"
  | "RESERVED"
  | "SOLD"
  | "ARCHIVED"
  | "TAKEDOWN";

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  image: string;
  description: string;
}

export interface Seller {
  id: string;
  name: string;
  city: string;
  joinedAt: string;
  rating: number;
  reviews: number;
  sold: number;
  responseRate: number;
  responseTime: string;
  verified: boolean;
  tone: string;
  bio: string;
}

export interface Product {
  id: string;
  title: string;
  category: CategoryId;
  condition: ConditionId;
  price: number;
  originalPrice?: number;
  city: string;
  sellerId: string;
  images: string[];
  description: string;
  minusNotes: string;
  completeness: string;
  specs: { label: string; value: string }[];
  weightGram: number;
  negotiable: boolean;
  minOffer?: number;
  status: ProductStatus;
  createdAt: string;
  views: number;
  likes: number;
  version: number;
  revisionNote?: string;
  pickup: string;
  soldAt?: string;
}

export type OrderStatus =
  | "WAITING_PAYMENT"
  | "PAID_IN_ESCROW"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "DISPUTED"
  | "RETURN_REQUIRED"
  | "RETURN_IN_TRANSIT"
  | "REFUNDED"
  | "CANCELLED";

export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "EXPIRED"
  | "FAILED"
  | "LATE_PAID_NEEDS_REFUND";

export interface OrderItem {
  productId: string;
  title: string;
  image: string;
  price: number;
  condition: ConditionId;
}

export interface OrderEvent {
  label: string;
  note?: string;
  at: string;
  state: "done" | "active" | "next" | "danger";
}

export interface Order {
  id: string;
  code: string;
  paymentRef: string;
  items: OrderItem[];
  sellerId: string;
  buyerName: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  subtotal: number;
  shipping: number;
  fee: number;
  total: number;
  courier: string;
  awb?: string;
  createdAt: string;
  paidAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  autoCompleteAt?: string;
  completedAt?: string;
  escrowStatus: "WAITING" | "HELD" | "FROZEN" | "RELEASED" | "REFUNDED";
  timeline: OrderEvent[];
  address: string;
  note?: string;
  offerAmount?: number;
  disputeId?: string;
}

export type OfferStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "COUNTERED"
  | "EXPIRED";

export interface Offer {
  id: string;
  amount: number;
  from: "buyer" | "seller";
  status: OfferStatus;
  at: string;
}

export interface Message {
  id: string;
  from: "buyer" | "seller" | "system";
  kind: "text" | "offer" | "system" | "image";
  text?: string;
  at: string;
  offer?: Offer;
  image?: string;
}

export interface AcceptedOffer {
  offerId: string;
  amount: number;
  expiresAt: string;
  checkedOut: boolean;
}

export interface Conversation {
  id: string;
  productId: string;
  sellerId: string;
  /** Nama pembeli yang tampil di inbox penjual. */
  buyerName?: string;
  messages: Message[];
  /** Jumlah pesan belum dibaca untuk pembeli. */
  unread: number;
  /** Jumlah pesan belum dibaca untuk penjual. */
  unreadSeller?: number;
  acceptedOffer?: AcceptedOffer;
}

export interface CartLine {
  productId: string;
  selected: boolean;
  addedAt: string;
}

export type WalletTxType =
  | "sale"
  | "refund"
  | "payout"
  | "fee"
  | "escrow"
  | "hold";

export interface WalletTx {
  id: string;
  title: string;
  amount: number;
  type: WalletTxType;
  status: "SELESAI" | "DIPROSES" | "DITAHAN";
  at: string;
  ref: string;
}

export interface Wallet {
  escrow: number;
  available: number;
  hold: number;
  transactions: WalletTx[];
}

export type PayoutStatus =
  | "PENDING_MAKER"
  | "PENDING_CHECKER"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED";

export interface Payout {
  id: string;
  sellerName: string;
  sellerId?: string;
  amount: number;
  bankMasked: string;
  requestedAt: string;
  status: PayoutStatus;
  maker?: string;
  makerAt?: string;
  checker?: string;
  completedAt?: string;
  risk?: string;
  fromUser?: boolean;
}

export type DisputeStatus =
  | "OPEN"
  | "PENDING_CHECKER"
  | "RESOLVED_RELEASE"
  | "RESOLVED_REFUND"
  | "RETURN_REQUIRED";

export interface DisputeEvidence {
  id: string;
  label: string;
  image?: string;
  note?: string;
}

export interface Dispute {
  id: string;
  code: string;
  orderId?: string;
  orderCode: string;
  title: string;
  image: string;
  amount: number;
  buyerName: string;
  sellerName: string;
  reason: string;
  description: string;
  openedAt: string;
  slaDueAt: string;
  status: DisputeStatus;
  priority: "normal" | "tinggi" | "kritis";
  evidence: DisputeEvidence[];
  chat: { from: "buyer" | "seller"; text: string; at: string }[];
  tracking: { label: string; at: string; done: boolean }[];
  maker?: string;
  makerDecision?: "RELEASE" | "REFUND" | "RETURN_REQUIRED";
  makerNote?: string;
  checkerRequired: boolean;
  checker?: string;
  resolvedAt?: string;
}

export interface KycSubmission {
  id: string;
  sellerId?: string;
  name: string;
  city: string;
  submittedAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  nikMasked: string;
  bankMasked: string;
  accountName: string;
  risk: "rendah" | "sedang" | "tinggi";
  note?: string;
}

export interface StaffUser {
  id: string;
  name: string;
  initials: string;
  role: "Super Admin" | "Moderator" | "CS / Dispute" | "Finance";
  email: string;
  status: "online" | "away" | "offline";
  shift: string;
}

export interface AuditLog {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
  risk?: boolean;
}

export interface AppUser {
  id: string;
  name: string;
  city: string;
  joinedAt: string;
  orders: number;
  disputes: number;
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  verified: boolean;
  spent: number;
}

export interface LedgerEntry {
  id: string;
  at: string;
  ref: string;
  description: string;
  debit: string;
  credit: string;
  amount: number;
  status: "MATCHED" | "PENDING" | "FLAGGED";
}

export interface AdminSettings {
  feePercent: number;
  payoutThreshold: number;
  disputeThreshold: number;
  autoCompleteHours: number;
  shipSlaHours: number;
  moderationSlaMinutes: number;
  bannedWords: string[];
  categoriesActive: CategoryId[];
}

export type SellerApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface SellerApplication {
  id: string;
  email: string;
  name: string;
  city: string;
  /** Alasan / rencana barang yang ingin dijual. */
  note?: string;
  status: SellerApplicationStatus;
  submittedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  decisionNote?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  initials: string;
  city: string;
  email: string;
  phone: string;
  joinedAt: string;
  rating: number;
  sold: number;
  verified: boolean;
  kycStatus: "BELUM" | "MENUNGGU" | "TERVERIFIKASI";
  bankName: string;
  bankMasked: string;
  addresses: { id: string; label: string; name: string; phone: string; detail: string; primary: boolean }[];
}

export interface ProductDraft {
  title: string;
  category: CategoryId;
  condition: ConditionId;
  price: number;
  description: string;
  minusNotes: string;
  completeness: string;
  images: string[];
  negotiable: boolean;
  minOffer?: number;
  weightGram: number;
  city: string;
  pickup: string;
  brand: string;
  size: string;
}

export interface CheckoutInput {
  items: { productId: string; price: number }[];
  address: string;
  courier: string;
  shipping: number;
  paymentMethod: string;
  note?: string;
}
