"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, MessageCircle, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/format";
import { useAppStore, selectCartCount, selectUnread } from "@/lib/store";
import { Avatar } from "./ui";
import { Logo } from "./logo";
import { HeaderSearchButton, SearchDialog } from "./search-dialog";
import { useAuthSession } from "@/lib/use-auth-session";

const NAV = [
  { href: "/jelajah", label: "Jelajah" },
  { href: "/jual", label: "Jual" },
  { href: "/chat", label: "Pesan" },
  { href: "/#cara-kerja", label: "Cara kerja" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const cartCount = useAppStore(selectCartCount);
  const unread = useAppStore(selectUnread);
  const user = useAppStore((s) => s.user);
  const session = useAuthSession();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-[80] border-b border-ink/8 bg-bone/85 backdrop-blur-xl">
        <div className="container-x flex h-[68px] items-center justify-between gap-4">
          <Logo />

          <nav className="hidden items-center gap-0.5 rounded-full border border-line/70 bg-paper/45 p-1 lg:flex">
            {NAV.map((item) => {
              const active =
                item.href === "/#cara-kerja" ? false : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-4 py-2 text-[12px] font-semibold transition-colors",
                    active
                      ? "bg-ink text-paper"
                      : "text-muted hover:bg-paper/80 hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <div className="hidden md:block">
              <HeaderSearchButton onClick={() => setSearchOpen(true)} />
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-paper/70 md:hidden"
              aria-label="Cari barang"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
            </button>

            <Link
              href="/chat"
              className="relative hidden h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-paper/70 sm:grid"
              aria-label="Pesan"
            >
              <MessageCircle size={18} strokeWidth={1.7} />
              {unread > 0 ? (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-bone bg-clay" />
              ) : null}
            </Link>

            <Link
              href="/favorit"
              className="relative hidden h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-paper/70 sm:grid"
              aria-label="Favorit"
            >
              <Heart size={18} strokeWidth={1.7} />
            </Link>

            <Link
              href="/keranjang"
              className="relative grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-paper/70"
              aria-label={`Keranjang, ${cartCount} barang`}
            >
              <ShoppingBag size={18} strokeWidth={1.7} />
              {cartCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-clay px-1 text-[9px] font-bold text-paper">
                  {cartCount}
                </span>
              ) : null}
            </Link>

            <Link
              href="/akun"
              className="ml-0.5 hidden rounded-full transition hover:opacity-80 sm:block"
              aria-label="Akun saya"
            >
              <Avatar name={session?.name ?? user.name} src={session?.avatarUrl} tone="#17150f" size="sm" />
            </Link>
          </div>
        </div>
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
