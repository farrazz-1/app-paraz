import type {
  CategoryId,
  ConditionId,
  DisputeStatus,
  OrderStatus,
  PayoutStatus,
  ProductStatus,
} from "./types";

export const CONDITION_META: Record<
  ConditionId,
  { label: string; short: string; description: string; tone: string }
> = {
  "seperti-baru": {
    label: "Seperti baru",
    short: "Seperti baru",
    description: "Hampir tidak ada tanda pemakaian. Fungsi 100%.",
    tone: "bg-olive-soft text-olive",
  },
  "sangat-baik": {
    label: "Sangat baik",
    short: "Sangat baik",
    description: "Pemakaian ringan, semua fungsi normal.",
    tone: "bg-olive-soft text-olive",
  },
  baik: {
    label: "Baik",
    short: "Baik",
    description: "Ada bekas pakai wajar yang terlihat, fungsi normal.",
    tone: "bg-butter text-ink/70",
  },
  minus: {
    label: "Ada minus",
    short: "Ada minus",
    description: "Ada cacat fisik/fungsi yang wajib dijelaskan & difoto.",
    tone: "bg-clay-soft text-clay",
  },
};

export const CATEGORY_NAME: Record<CategoryId, string> = {
  elektronik: "Elektronik",
  fashion: "Fashion",
  furnitur: "Furnitur",
  hobi: "Hobi & Buku",
  rumah: "Rumah Tangga",
  olahraga: "Olahraga",
};

export const PRODUCT_STATUS_META: Record<
  ProductStatus,
  { label: string; tone: string; dot: string }
> = {
  DRAFT: { label: "Draft", tone: "bg-ink/5 text-muted", dot: "bg-muted" },
  PENDING_REVIEW: {
    label: "Menunggu review",
    tone: "bg-butter text-[#8a6a24]",
    dot: "bg-[#b98527]",
  },
  ACTIVE: { label: "Aktif", tone: "bg-olive-soft text-olive", dot: "bg-olive" },
  NEEDS_REVISION: {
    label: "Perlu revisi",
    tone: "bg-clay-soft text-clay",
    dot: "bg-clay",
  },
  REJECTED: { label: "Ditolak", tone: "bg-clay-soft text-clay", dot: "bg-clay" },
  RESERVED: {
    label: "Direservasi",
    tone: "bg-butter text-[#8a6a24]",
    dot: "bg-[#b98527]",
  },
  SOLD: { label: "Terjual", tone: "bg-ink text-paper", dot: "bg-paper" },
  ARCHIVED: { label: "Diarsipkan", tone: "bg-ink/5 text-muted", dot: "bg-muted" },
  TAKEDOWN: { label: "Takedown", tone: "bg-clay-soft text-clay", dot: "bg-clay" },
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; tone: string; dot: string }
> = {
  WAITING_PAYMENT: {
    label: "Menunggu bayar",
    tone: "bg-butter text-[#8a6a24]",
    dot: "bg-[#b98527]",
  },
  PAID_IN_ESCROW: {
    label: "Dana di escrow",
    tone: "bg-olive-soft text-olive",
    dot: "bg-olive",
  },
  SHIPPED: {
    label: "Dalam pengiriman",
    tone: "bg-[#e4e9ee] text-[#45616f]",
    dot: "bg-[#5c7b8a]",
  },
  DELIVERED: {
    label: "Sudah tiba",
    tone: "bg-butter text-[#8a6a24]",
    dot: "bg-[#b98527]",
  },
  COMPLETED: {
    label: "Selesai",
    tone: "bg-ink text-paper",
    dot: "bg-paper",
  },
  DISPUTED: {
    label: "Sengketa",
    tone: "bg-clay-soft text-clay",
    dot: "bg-clay",
  },
  RETURN_REQUIRED: {
    label: "Wajib retur",
    tone: "bg-clay-soft text-clay",
    dot: "bg-clay",
  },
  RETURN_IN_TRANSIT: {
    label: "Retur dikirim",
    tone: "bg-[#e4e9ee] text-[#45616f]",
    dot: "bg-[#5c7b8a]",
  },
  REFUNDED: {
    label: "Dana dikembalikan",
    tone: "bg-ink/5 text-muted",
    dot: "bg-muted",
  },
  CANCELLED: {
    label: "Dibatalkan",
    tone: "bg-ink/5 text-muted",
    dot: "bg-muted",
  },
};

export const PAYOUT_STATUS_META: Record<
  PayoutStatus,
  { label: string; tone: string; dot: string }
> = {
  PENDING_MAKER: {
    label: "Menunggu maker",
    tone: "bg-butter text-[#8a6a24]",
    dot: "bg-[#b98527]",
  },
  PENDING_CHECKER: {
    label: "Menunggu checker",
    tone: "bg-clay-soft text-clay",
    dot: "bg-clay",
  },
  PROCESSING: {
    label: "Diproses",
    tone: "bg-[#e4e9ee] text-[#45616f]",
    dot: "bg-[#5c7b8a]",
  },
  COMPLETED: {
    label: "Selesai",
    tone: "bg-olive-soft text-olive",
    dot: "bg-olive",
  },
  FAILED: {
    label: "Gagal",
    tone: "bg-clay-soft text-clay",
    dot: "bg-clay",
  },
};

export const DISPUTE_STATUS_META: Record<
  DisputeStatus,
  { label: string; tone: string; dot: string }
> = {
  OPEN: {
    label: "Investigasi",
    tone: "bg-butter text-[#8a6a24]",
    dot: "bg-[#b98527]",
  },
  PENDING_CHECKER: {
    label: "Menunggu checker",
    tone: "bg-clay-soft text-clay",
    dot: "bg-clay",
  },
  RESOLVED_RELEASE: {
    label: "Dana dilepas",
    tone: "bg-olive-soft text-olive",
    dot: "bg-olive",
  },
  RESOLVED_REFUND: {
    label: "Dana direfund",
    tone: "bg-[#e4e9ee] text-[#45616f]",
    dot: "bg-[#5c7b8a]",
  },
  RETURN_REQUIRED: {
    label: "Wajib retur",
    tone: "bg-clay-soft text-clay",
    dot: "bg-clay",
  },
};

export const REVISION_TEMPLATES = [
  "Foto barang kurang jelas / belum mewakili kondisi.",
  "Catatan minus wajib diisi lebih detail.",
  "Judul atau kategori tidak sesuai.",
  "Harga tidak wajar / indikasi barang baru.",
  "Foto mengandung kontak di luar platform.",
];

export const REJECT_TEMPLATES = [
  "Indikasi barang palsu / replika.",
  "Barang masuk daftar terlarang.",
  "Foto bukan milik penjual / diambil dari internet.",
  "Detail kondisi tidak jujur dan berulang.",
  "Listing melanggar ketentuan platform.",
];

export const DISPUTE_REASONS = [
  "Barang tidak sesuai deskripsi",
  "Barang rusak saat diterima",
  "Barang tidak diterima",
  "Jumlah / kelengkapan kurang",
  "Lainnya",
];
