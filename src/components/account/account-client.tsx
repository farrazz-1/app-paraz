"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  ExternalLink,
  Heart,
  KeyRound,
  Landmark,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
  Wallet,
} from "lucide-react";
import { cn, formatIDR } from "@/lib/format";
import { selectUnread, useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { isAdminSession, signOut } from "@/lib/auth";
import { Modal, VerifiedMark } from "@/components/ui";
import { ProfilePhotoEditor, PasswordChangeForm } from "@/components/account/profile-security-settings";
import { useAuthSession } from "@/lib/use-auth-session";

export function AccountClient() {
  const router = useRouter();
  const adminSession = isAdminSession();
  const session = useAuthSession();
  const user = useAppStore((s) => s.user);
  const accountName = session?.name ?? user.name;
  const accountEmail = session?.email ?? user.email;
  const orders = useAppStore((s) => s.orders);
  const liked = useAppStore((s) => s.liked);
  const wallet = useAppStore((s) => s.wallet);
  const unread = useAppStore(selectUnread);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const [tab, setTab] = useState<"profil" | "alamat" | "keamanan">("profil");
  const [editOpen, setEditOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [name, setName] = useState(user.name);
  const [city, setCity] = useState(user.city);
  const [notifications, setNotifications] = useState({ offer: true, order: true, promo: false });
  const [defaultAddress, setDefaultAddress] = useState(user.addresses.find((a) => a.primary)?.id ?? "");

  const activeOrders = orders.filter((o) =>
    ["WAITING_PAYMENT", "PAID_IN_ESCROW", "SHIPPED", "DELIVERED", "DISPUTED"].includes(o.status),
  ).length;

  function handleSignOut() {
    signOut();
    router.replace("/masuk");
  }

  return (
    <div className="container-x pb-24 pt-6 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6">
        <div>
          <p className="eyebrow">Akun</p>
          <h1 className="display mt-3 text-[46px] sm:text-[60px]">Halo, {accountName.split(" ")[0]}.</h1>
        </div>
        <Link href="/jual" className="btn btn-outline btn-sm h-9">
          Buka ruang penjual <ArrowUpRight size={13} />
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[300px_1fr] lg:gap-9">
        <aside>
          <div className="rounded-[26px] border border-line/70 bg-paper p-5 text-center shadow-soft">
            <div className="relative mx-auto w-fit">
              <ProfilePhotoEditor compact name={accountName} />
              {user.verified ? (
                <span className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full border-2 border-paper bg-olive text-paper">
                  <Check size={12} strokeWidth={3} />
                </span>
              ) : null}
            </div>
            <h2 className="mt-3 text-[16px] font-bold tracking-[-0.03em]">{accountName}</h2>
            <p className="mt-1 flex items-center justify-center gap-1 text-[9.5px] text-muted">
              <MapPin size={10} /> {user.city}
            </p>
            <div className="mt-3 flex items-center justify-center gap-3 text-[9.5px] text-muted">
              <span className="flex items-center gap-1"><Star size={10} className="fill-[#b98527] text-[#b98527]" /> {user.rating}</span>
              <span className="h-2.5 w-px bg-line" />
              <span>{user.sold} terjual</span>
              <span className="h-2.5 w-px bg-line" />
              <span>Sejak {user.joinedAt}</span>
            </div>
            <button type="button" onClick={() => setEditOpen(true)} className="btn btn-outline btn-sm mt-4 h-8 w-full text-[9.5px]">
              <Pencil size={11} /> Ubah profil
            </button>
          </div>

          <div className="mt-3 rounded-[22px] border border-olive/20 bg-olive-soft/55 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-olive" />
              <p className="text-[10.5px] font-bold text-olive">Identitas terverifikasi</p>
            </div>
            <p className="mt-1.5 text-[9px] leading-relaxed text-olive/75">
              KYC dan rekening sudah cocok. Kamu bisa menjual dan mencairkan saldo tanpa batas tambahan.
            </p>
            <p className="mt-2 font-mono text-[8.5px] text-olive/60">NIK 3171 •••• •••• 2098</p>
          </div>

          <nav className="mt-3 rounded-[22px] border border-line/70 bg-paper/55 p-1.5">
            {[
              { id: "profil" as const, label: "Profil & preferensi", icon: UserRound },
              { id: "alamat" as const, label: "Alamat & rekening", icon: MapPin },
              { id: "keamanan" as const, label: "Keamanan akun", icon: KeyRound },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[10.5px] font-semibold transition",
                  tab === item.id ? "bg-ink text-paper" : "text-muted hover:bg-cream hover:text-ink",
                )}
              >
                <item.icon size={14} /> {item.label}
                <ChevronRight size={11} className="ml-auto opacity-50" />
              </button>
            ))}
          </nav>

          {adminSession ? (
            <div className="mt-3 rounded-[22px] border border-line/60 bg-paper/40 p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted">Mode pengelola</p>
              <p className="mt-1.5 text-[9px] leading-relaxed text-muted">Lihat antrean moderasi, sengketa, dan finance sebagai staf Sirkula.</p>
              <Link href="/admin" className="mt-2.5 inline-flex items-center gap-1 text-[9.5px] font-semibold underline underline-offset-4">
                Buka konsol staf <ExternalLink size={10} />
              </Link>
            </div>
          ) : null}
        </aside>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: "Pesanan aktif", value: activeOrders, href: "/pesanan", icon: Package },
              { label: "Favorit", value: liked.length, href: "/favorit", icon: Heart },
              { label: "Saldo siap tarik", value: formatIDR(wallet.available), href: "/dompet", icon: Wallet },
              { label: "Pesan", value: unread, href: "/chat", icon: MessageCircle },
            ].map((stat) => (
              <Link key={stat.label} href={stat.href} className="rounded-[20px] border border-line/60 bg-paper/55 p-4 transition hover:border-ink/25">
                <stat.icon size={15} className="text-muted" />
                <p className="mt-3 truncate text-[16px] font-bold tracking-[-0.03em]">{stat.value}</p>
                <p className="mt-0.5 text-[8.5px] text-muted">{stat.label}</p>
              </Link>
            ))}
          </div>

          {tab === "profil" ? (
            <>
              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="eyebrow">Profil</p>
                    <h2 className="mt-1.5 text-[17px] font-bold tracking-[-0.03em]">Informasi dasar</h2>
                  </div>
                  <button type="button" onClick={() => setEditOpen(true)} className="text-[9.5px] font-semibold underline underline-offset-4">
                    Ubah
                  </button>
                </div>
                <div className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  {[
                    { label: "Nama lengkap", value: accountName },
                    { label: "Kota", value: user.city },
                    { label: "Email", value: accountEmail, verified: true },
                    { label: "Telepon", value: user.phone, verified: true },
                    { label: "Bergabung", value: user.joinedAt },
                    { label: "ID pengguna", value: "SRK-USR-2098" },
                  ].map((field) => (
                    <div key={field.label}>
                      <p className="text-[8.5px] uppercase tracking-[0.1em] text-muted">{field.label}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-[11.5px] font-medium">
                        {field.value}
                        {field.verified ? <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-olive-soft text-olive"><Check size={8} strokeWidth={3} /></span> : null}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <p className="eyebrow">Notifikasi</p>
                <h2 className="mt-1.5 text-[17px] font-bold tracking-[-0.03em]">Yang ingin kamu dengar.</h2>
                <div className="mt-4 divide-y divide-line/60">
                  {[
                    { key: "offer" as const, title: "Tawaran & pesan", body: "Saat penjual membalas nego atau mengirim pesan baru." },
                    { key: "order" as const, title: "Update pesanan", body: "Pembayaran, pengiriman, paket tiba, dan pengingat konfirmasi." },
                    { key: "promo" as const, title: "Kurasi mingguan", body: "Barang pilihan kurator dan cerita komunitas. Maks. 1× seminggu." },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-2.5">
                        <Bell size={13} className="mt-0.5 text-muted" />
                        <div>
                          <p className="text-[10.5px] font-semibold">{item.title}</p>
                          <p className="mt-0.5 text-[9px] leading-relaxed text-muted">{item.body}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNotifications((current) => ({ ...current, [item.key]: !current[item.key] }))}
                        className={cn("relative h-5 w-9 shrink-0 rounded-full transition", notifications[item.key] ? "bg-olive" : "bg-sand")}
                        aria-label={`Atur notifikasi ${item.title}`}
                      >
                        <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-paper transition", notifications[item.key] ? "left-[18px]" : "left-0.5")} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="flex flex-col justify-between gap-3 rounded-[22px] border border-line/60 bg-cream/45 p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5">
                  <RotateCcw size={15} className="mt-0.5 text-muted" />
                  <div>
                    <p className="text-[10.5px] font-semibold">Mulai ulang data demo</p>
                    <p className="mt-0.5 text-[9px] leading-relaxed text-muted">Kembalikan listing, pesanan, sengketa, dan dompet ke kondisi awal.</p>
                  </div>
                </div>
                <button type="button" onClick={() => setResetOpen(true)} className="btn btn-outline btn-sm h-8 shrink-0 text-[9px]">
                  Reset demo
                </button>
              </section>

              <section className="flex flex-col justify-between gap-3 rounded-[22px] border border-line/60 bg-paper/40 p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5">
                  <LogOut size={15} className="mt-0.5 text-muted" />
                  <div>
                    <p className="text-[10.5px] font-semibold">Sesi akun</p>
                  <p className="mt-0.5 text-[9px] leading-relaxed text-muted">Masuk sebagai {accountEmail}. Keluar untuk kembali ke layar masuk.</p>
                  </div>
                </div>
                <button type="button" onClick={handleSignOut} className="btn btn-outline btn-sm h-8 shrink-0 text-[9px]">
                  Keluar
                </button>
              </section>
            </>
          ) : null}

          {tab === "alamat" ? (
            <>
              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="eyebrow">Alamat</p>
                    <h2 className="mt-1.5 text-[17px] font-bold tracking-[-0.03em]">Ke mana barang dikirim.</h2>
                  </div>
                  <button type="button" onClick={() => toast("Form alamat baru akan tersedia di versi lengkap", { tone: "info" })} className="btn btn-outline btn-sm h-8 text-[9px]">Tambah</button>
                </div>
                <div className="mt-4 space-y-2.5">
                  {user.addresses.map((address) => (
                    <label key={address.id} className={cn("flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition", defaultAddress === address.id ? "border-ink bg-cream/55" : "border-line/80 hover:border-ink/25")}>
                      <input type="radio" name="default-address" checked={defaultAddress === address.id} onChange={() => { setDefaultAddress(address.id); toast(`Alamat ${address.label} jadi utama`, { tone: "success" }); }} className="mt-1 accent-ink" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-paper px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em]">{address.label}</span>
                          {defaultAddress === address.id ? <span className="text-[8px] font-semibold text-olive">Utama</span> : null}
                        </div>
                        <p className="mt-1.5 text-[11px] font-semibold">{address.name} · {address.phone}</p>
                        <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{address.detail}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </section>

              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="eyebrow">Rekening</p>
                    <h2 className="mt-1.5 text-[17px] font-bold tracking-[-0.03em]">Tujuan pencairan.</h2>
                  </div>
                  <button type="button" onClick={() => toast("Perubahan rekening memerlukan verifikasi ulang", { tone: "info" })} className="text-[9.5px] font-semibold underline underline-offset-4">Ganti</button>
                </div>
                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-cream/60 p-4">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-paper"><Landmark size={19} className="text-muted" /></span>
                  <div>
                    <p className="text-[12px] font-bold">{user.bankName}</p>
                    <p className="mt-0.5 text-[10.5px] text-muted">{user.bankMasked}</p>
                    <p className="mt-0.5 text-[9px] text-muted">a.n. {user.name}</p>
                  </div>
                  <span className="ml-auto flex items-center gap-1 rounded-full bg-olive-soft px-2.5 py-1 text-[8px] font-bold text-olive"><Check size={9} /> Cocok</span>
                </div>
                <p className="mt-3 flex items-start gap-1.5 text-[8.5px] leading-relaxed text-muted">
                  <ShieldCheck size={11} className="mt-0.5 shrink-0" />
                  Nama rekening harus sama dengan KTP. Perubahan rekening akan membekukan pencairan sementara selama verifikasi.
                </p>
              </section>
            </>
          ) : null}

          {tab === "keamanan" ? (
            <>
              <PasswordChangeForm />
              <section className="rounded-[26px] border border-line/70 bg-paper/65 p-5 sm:p-6">
                <p className="eyebrow">Keamanan</p>
                <h2 className="mt-1.5 text-[17px] font-bold tracking-[-0.03em]">Perlindungan lainnya.</h2>
                <div className="mt-4 divide-y divide-line/60">
                  {[
                    { icon: ShieldCheck, title: "Verifikasi dua langkah", body: "Aktif via aplikasi authenticator", action: "Kelola" },
                    { icon: CreditCard, title: "Perangkat tepercaya", body: "2 perangkat · Chrome Jakarta, Safari Bandung", action: "Cabut" },
                  ].map((item) => (
                    <div key={item.title} className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream"><item.icon size={15} className="text-muted" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10.5px] font-semibold">{item.title}</p>
                        <p className="mt-0.5 text-[9px] text-muted">{item.body}</p>
                      </div>
                      <button type="button" onClick={() => toast("Pengaturan keamanan demo", { tone: "info" })} className="shrink-0 text-[9px] font-semibold underline underline-offset-4">{item.action}</button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-[26px] border border-clay/20 bg-clay-soft/35 p-5">
                <p className="text-[10.5px] font-bold text-clay">Transaksi di luar platform tidak dilindungi</p>
                <p className="mt-1.5 text-[9px] leading-relaxed text-muted">
                  Sirkula tidak pernah meminta transfer pribadi, OTP, atau kata sandi. Laporkan jika ada
                  pihak yang meminta data tersebut.
                </p>
                <Link href="/chat" className="mt-3 inline-flex items-center gap-1 text-[9px] font-semibold underline underline-offset-4">
                  Hubungi dukungan <ArrowUpRight size={10} />
                </Link>
              </section>
            </>
          ) : null}
        </div>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Ubah profil"
        description="Perubahan pada demo ini hanya berlaku sampai halaman dimuat ulang."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditOpen(false)} className="btn btn-outline">Batal</button>
            <button
              type="button"
              onClick={() => {
                setEditOpen(false);
                toast("Profil diperbarui", { description: `${name || user.name} · ${city || user.city}`, tone: "success" });
              }}
              className="btn btn-ink"
            >
              Simpan
            </button>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Nama</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="field mt-1.5" />
          </div>
          <div>
            <label className="label">Kota</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="field mt-1.5" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Email</label>
                    <input value={accountEmail} readOnly className="field mt-1.5 opacity-60" />
          </div>
        </div>
      </Modal>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset semua data demo?"
        description="Listing, pesanan, tawaran, sengketa, dan saldo akan kembali ke kondisi awal."
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setResetOpen(false)} className="btn btn-outline">Batal</button>
            <button
              type="button"
              onClick={() => {
                resetDemo();
                setResetOpen(false);
                toast("Data demo direset", { tone: "info" });
              }}
              className="btn btn-clay"
            >
              <RotateCcw size={13} /> Reset sekarang
            </button>
          </div>
        }
      >
        <div className="flex items-start gap-2 rounded-xl bg-clay-soft/50 p-3.5 text-[9.5px] leading-relaxed text-clay">
          <Sparkles size={13} className="mt-0.5 shrink-0" />
          Data yang dibuat di sesi ini akan hilang. Kamu bisa memulai alur demo dari awal kapan saja.
        </div>
      </Modal>
    </div>
  );
}
