"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, MessageCircle, Plus, User } from "lucide-react";
import { cn } from "@/lib/format";
import { useAppStore, selectUnread } from "@/lib/store";

const HIDE_PREFIXES = ["/produk/", "/chat", "/checkout", "/jual/baru"];
const HIDE_EXACT = ["/jual/baru"];

export function MobileNav() {
  const pathname = usePathname();
  const unread = useAppStore(selectUnread);

  const hidden =
    HIDE_PREFIXES.some((prefix) => pathname.startsWith(prefix)) || HIDE_EXACT.includes(pathname);
  if (hidden) return null;

  const items = [
    { href: "/", label: "Beranda", icon: Home },
    { href: "/jelajah", label: "Jelajah", icon: Compass },
    { href: "/chat", label: "Pesan", icon: MessageCircle, badge: unread },
    { href: "/akun", label: "Akun", icon: User },
  ];

  return (
    <nav
      className="fixed inset-x-3 bottom-3 z-[90] flex h-[62px] items-center justify-around rounded-full bg-ink/95 px-1.5 text-paper shadow-[0_18px_45px_-12px_rgba(0,0,0,0.55)] backdrop-blur-xl md:hidden"
      aria-label="Navigasi utama"
    >
      {items.slice(0, 2).map((item) => (
        <NavItem key={item.href} {...item} active={pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))} />
      ))}

      <Link
        href="/jual/baru"
        className="mx-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-paper text-ink transition hover:scale-105"
        aria-label="Pasang listing baru"
      >
        <Plus size={20} strokeWidth={2.2} />
      </Link>

      {items.slice(2).map((item) => (
        <NavItem key={item.href} {...item} active={pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))} />
      ))}
    </nav>
  );
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  badge = 0,
}: {
  href: string;
  label: string;
  icon: typeof Home;
  active?: boolean;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative flex h-10 items-center justify-center rounded-full text-[12px] font-semibold transition-all",
        active ? "gap-2 bg-paper px-4 text-ink" : "w-10 text-paper/75 hover:text-paper",
      )}
      aria-label={label}
      aria-current={active ? "page" : undefined}
    >
      <Icon size={18} strokeWidth={active ? 2 : 1.7} />
      {active ? <span>{label}</span> : null}
      {badge > 0 && !active ? (
        <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-clay" />
      ) : null}
    </Link>
  );
}
