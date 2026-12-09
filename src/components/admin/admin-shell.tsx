"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Bell,
  BookOpenCheck,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  FileSearch,
  Gauge,
  Landmark,
  Menu,
  PanelLeftClose,
  ScrollText,
  Settings2,
  ShieldCheck,
  Store,
  Users,
  UserRound,
  X,
} from "lucide-react";
import { cn } from "@/lib/format";
import { getSession } from "@/lib/auth";
import { useAppStore } from "@/lib/store";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui";
import { Logo } from "@/components/logo";
import { useAuthSession } from "@/lib/use-auth-session";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";

const NAV = [
  {
    section: "Operasi",
    items: [
      { href: "/admin", label: "Ringkasan", icon: Gauge },
      { href: "/admin/moderasi", label: "Moderasi listing", icon: BookOpenCheck, badge: "moderation" as const },
      { href: "/admin/sengketa", label: "Sengketa", icon: AlertTriangle, badge: "disputes" as const },
    ],
  },
  {
    section: "Kepercayaan",
    items: [
      { href: "/admin/kyc", label: "Verifikasi KYC", icon: BadgeCheck, badge: "kyc" as const },
      { href: "/admin/penjual", label: "Izin penjual", icon: Store, badge: "sellers" as const },
      { href: "/admin/pengguna", label: "Pengguna", icon: Users },
    ],
  },
  {
    section: "Keuangan",
    items: [
      { href: "/admin/payout", label: "Pencairan dana", icon: Banknote, badge: "payouts" as const },
      { href: "/admin/ledger", label: "Ledger & rekonsiliasi", icon: Landmark },
    ],
  },
  {
    section: "Sistem",
    items: [
      { href: "/admin/audit", label: "Audit log", icon: ScrollText, badge: "risk" as const },
      { href: "/admin/pengaturan", label: "Pengaturan", icon: Settings2 },
      { href: "/admin/profil", label: "Profil & keamanan", icon: UserRound },
    ],
  },
];

const PAGE_TITLES: { match: string; title: string; section: string }[] = [
  { match: "/admin/moderasi", title: "Moderasi listing", section: "Operasi" },
  { match: "/admin/sengketa", title: "Sengketa pembeli", section: "Operasi" },
  { match: "/admin/kyc", title: "Verifikasi identitas", section: "Kepercayaan" },
  { match: "/admin/penjual", title: "Izin berjualan", section: "Kepercayaan" },
  { match: "/admin/pengguna", title: "Pengguna platform", section: "Kepercayaan" },
  { match: "/admin/payout", title: "Pencairan dana", section: "Keuangan" },
  { match: "/admin/ledger", title: "Ledger & rekonsiliasi", section: "Keuangan" },
  { match: "/admin/audit", title: "Audit log", section: "Sistem" },
  { match: "/admin/profil", title: "Profil & keamanan", section: "Sistem" },
  { match: "/admin/pengaturan", title: "Pengaturan platform", section: "Sistem" },
  { match: "/admin", title: "Ringkasan operasi", section: "Operasi" },
];

export function AdminGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "allowed" | "denied">("checking");

  useEffect(() => {
    const session = getSession();
    if (!session) {
      router.replace("/masuk");
      return;
    }
    if (session.role === "admin") {
      setStatus("allowed");
      return;
    }
    router.replace("/");
  }, [router]);

  if (status === "allowed") return <>{children}</>;

  if (status === "denied") {
    return (
      <div className="grid min-h-dvh place-items-center bg-bone px-6">
        <div className="w-full max-w-sm rounded-[26px] border border-line/70 bg-paper p-7 text-center shadow-soft">
          <Logo className="mx-auto" href={null} />
          <p className="eyebrow mt-6">Konsol pengelola</p>
          <h1 className="display mt-2 text-[30px] leading-[1.02]">
            Khusus <span className="italic text-clay">pengelola.</span>
          </h1>
          <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
            Akun yang sedang masuk tidak punya akses ke konsol staf. Masuk dengan akun pengelola
            untuk memberi izin berjualan, memoderasi listing, atau memproses pencairan.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <Link href="/masuk" className="btn btn-ink btn-lg w-full">
              Masuk sebagai pengelola
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-bone px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <Logo href="/admin" />
        <p className="text-[10.5px] text-muted">Memeriksa akses pengelola…</p>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const session = useAuthSession();
  const staffName = session?.name ?? "Citra Halim";
  const staffPhoto = session?.avatarUrl;
  const products = useAppStore((s) => s.products);
  const disputes = useAppStore((s) => s.disputes);
  const payouts = useAppStore((s) => s.payouts);
  const kycSubmissions = useAppStore((s) => s.kycSubmissions);
  const sellerApplications = useAppStore((s) => s.sellerApplications);
  const auditLogs = useAppStore((s) => s.auditLogs);

  useEffect(() => setMobileOpen(false), [pathname]);
  const badges = useMemo(
    () => ({
      moderation: products.filter((p) => p.status === "PENDING_REVIEW").length,
      disputes: disputes.filter((d) => d.status === "OPEN" || d.status === "PENDING_CHECKER").length,
      payouts: payouts.filter((p) => p.status === "PENDING_MAKER" || p.status === "PENDING_CHECKER").length,
      kyc: kycSubmissions.filter((k) => k.status === "PENDING").length,
      sellers: sellerApplications.filter((a) => a.status === "PENDING").length,
      risk: auditLogs.filter((a) => a.risk).length,
    }),
    [auditLogs, disputes, kycSubmissions, payouts, products, sellerApplications],
  );

  const page = PAGE_TITLES.find((item) => pathname === item.match || (item.match !== "/admin" && pathname.startsWith(item.match))) ?? PAGE_TITLES[PAGE_TITLES.length - 1];

  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col bg-ink text-paper lg:flex">
        <div className="flex h-[72px] items-center justify-between border-b border-paper/10 px-5">
          <Logo light href="/admin" />
          <span className="rounded-full border border-paper/15 px-2 py-1 text-[7.5px] font-bold uppercase tracking-[0.12em] text-paper/45">
            Admin
          </span>
        </div>

        <div className="thin-scroll flex-1 overflow-y-auto px-3 py-5">
          {NAV.map((group) => (
            <div key={group.section} className="mb-5">
              <p className="px-3 pb-2 text-[7.5px] font-bold uppercase tracking-[0.18em] text-paper/30">{group.section}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                  const badge = "badge" in item && item.badge ? badges[item.badge] : 0;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[10.5px] font-semibold transition",
                        active ? "bg-paper text-ink" : "text-paper/55 hover:bg-paper/8 hover:text-paper",
                      )}
                    >
                      <item.icon size={14} strokeWidth={1.8} className={active ? "text-ink" : "text-paper/40"} />
                      <span className="flex-1">{item.label}</span>
                      {badge > 0 ? (
                        <span className={cn("grid h-4 min-w-4 place-items-center rounded-full px-1 text-[8px] font-bold", active ? "bg-clay text-paper" : "bg-paper/15 text-paper/75")}>
                          {badge}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-paper/10 p-3">
          <Link href="/admin/profil" aria-label="Buka profil dan keamanan" className="flex items-center gap-2.5 rounded-xl bg-paper/6 p-2.5 transition hover:bg-paper/10">
            <Avatar name={staffName} src={staffPhoto} tone="#b4512f" size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-bold">{staffName}</p>
              <p className="mt-0.5 text-[8px] text-paper/40">Admin platform</p>
            </div>
            <ChevronRight size={12} className="text-paper/45" />
          </Link>
          <AdminLogoutButton className="mt-1.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[9px] font-semibold text-paper/55 transition hover:bg-paper/8 hover:text-paper" />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-50 border-b border-ink/10 bg-bone/88 backdrop-blur-xl">
          <div className="flex h-[64px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button type="button" onClick={() => setMobileOpen(true)} className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink lg:hidden" aria-label="Buka menu admin">
              <Menu size={17} />
            </button>
            <div className="hidden sm:block">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">{page.section}</p>
              <h1 className="mt-0.5 text-[13px] font-bold tracking-[-0.02em]">{page.title}</h1>
            </div>
            <div className="sm:hidden">
              <span className="text-[11px] font-bold tracking-[-0.03em]">sirkula<span className="text-clay">.</span></span>
              <span className="ml-1.5 rounded-full bg-ink px-1.5 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.1em] text-paper">Admin</span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-line/70 bg-paper/50 px-3 py-1.5 text-[8.5px] font-medium text-muted md:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7d9060]" />
                Semua sistem normal
              </span>
              <span className="hidden items-center gap-1.5 text-[9px] text-muted xl:flex">
                <CalendarDays size={12} /> Sen, 7 Des 2026
              </span>
              <button type="button" className="relative grid h-9 w-9 place-items-center rounded-full border border-line/70 bg-paper/50 text-muted transition hover:text-ink" aria-label="Notifikasi staf">
                <Bell size={15} />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-clay" />
              </button>
              <div className="hidden h-5 w-px bg-line sm:block" />
              <Link href="/admin/profil" aria-label="Buka profil dan keamanan" className="flex shrink-0 items-center gap-2 rounded-full transition hover:opacity-80">
                <Avatar name={staffName} src={staffPhoto} tone="#b4512f" size="sm" />
                <div className="hidden xl:block">
                  <p className="text-[9.5px] font-semibold">{staffName}</p>
                  <p className="text-[7.5px] text-muted">Admin platform</p>
                </div>
              </Link>
            </div>
          </div>
        </header>

        <main className="px-3 py-4 sm:px-5 sm:py-6 lg:px-8 lg:py-7">{children}</main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 px-4 py-4 text-[8px] text-muted sm:px-6 lg:px-8">
          <span>Sirkula Ops · data demo tersimpan lokal</span>
          <span className="flex items-center gap-1"><ShieldCheck size={10} /> Audit aktif · maker-checker untuk aksi sensitif</span>
        </footer>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[140] bg-ink/45 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} role="presentation">
          <div className="flex h-full w-[280px] flex-col bg-ink text-paper" onClick={(e) => e.stopPropagation()}>
            <div className="flex h-[64px] items-center justify-between border-b border-paper/10 px-5">
              <Logo light href="/admin" />
              <button type="button" onClick={() => setMobileOpen(false)} className="grid h-8 w-8 place-items-center rounded-full border border-paper/15 text-paper/60" aria-label="Tutup menu">
                <X size={15} />
              </button>
            </div>
            <div className="thin-scroll flex-1 overflow-y-auto px-3 py-4">
              {NAV.map((group) => (
                <div key={group.section} className="mb-4">
                  <p className="px-3 pb-1.5 text-[7px] font-bold uppercase tracking-[0.18em] text-paper/30">{group.section}</p>
                  {group.items.map((item) => {
                    const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                    const badge = "badge" in item && item.badge ? badges[item.badge] : 0;
                    return (
                      <Link key={item.href} href={item.href} className={cn("flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[10.5px] font-semibold", active ? "bg-paper text-ink" : "text-paper/60")}>
                        <item.icon size={14} /> {item.label}
                        {badge > 0 ? <span className="ml-auto rounded-full bg-clay px-1.5 py-0.5 text-[8px] text-paper">{badge}</span> : null}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="border-t border-paper/10 p-3">
              <Link href="/admin/profil" aria-label="Buka profil dan keamanan" className="flex items-center gap-2.5 rounded-xl bg-paper/6 p-2.5 transition hover:bg-paper/10">
                <Avatar name={staffName} src={staffPhoto} tone="#b4512f" size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] font-bold">{staffName}</p>
                  <p className="mt-0.5 text-[8px] text-paper/40">Admin platform</p>
                </div>
                <ChevronRight size={12} className="text-paper/45" />
              </Link>
              <AdminLogoutButton className="mt-1.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-3 text-left text-[10.5px] font-semibold text-paper/65 transition hover:bg-paper/8 hover:text-paper" />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AdminPageHeader({
  kicker,
  title,
  description,
  action,
}: {
  kicker: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-muted">{kicker}</p>
        <h2 className="display mt-2 text-[34px] leading-[0.98] sm:text-[42px]">{title}</h2>
        {description ? <p className="mt-2 max-w-xl text-[10.5px] leading-relaxed text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
