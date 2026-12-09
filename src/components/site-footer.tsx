import Link from "next/link";
import { Instagram, Send } from "lucide-react";
import { Logo } from "./logo";

const footerLinks = [
  {
    title: "Jelajah",
    links: [
      { label: "Semua barang", href: "/jelajah" },
      { label: "Elektronik", href: "/jelajah?kategori=elektronik" },
      { label: "Furnitur", href: "/jelajah?kategori=furnitur" },
      { label: "Fashion", href: "/jelajah?kategori=fashion" },
      { label: "Hobi & buku", href: "/jelajah?kategori=hobi" },
    ],
  },
  {
    title: "Jual barang",
    links: [
      { label: "Pasang listing", href: "/jual/baru" },
      { label: "Ruang penjual", href: "/jual" },
      { label: "Dompet & pencairan", href: "/dompet" },
      { label: "Verifikasi identitas", href: "/akun" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { label: "Cara kerja escrow", href: "/#cara-kerja" },
      { label: "Kebijakan retur", href: "/#cara-kerja" },
      { label: "Panduan keamanan", href: "/#cara-kerja" },
      { label: "Laporkan iklan", href: "/#cara-kerja" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-ink/10 pb-28 pt-14 sm:mt-28 md:pb-10">
      <div className="container-x">
        <div className="grid gap-10 py-14 md:grid-cols-[1.45fr_repeat(3,1fr)] lg:gap-16">
          <div>
            <Logo />
            <p className="mt-4 max-w-[250px] text-[12px] leading-relaxed text-muted">
              Marketplace barang bekas terkurasi dari orang ke orang. Aman lewat escrow, terkurasi
              manual.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <a
                href="#"
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition hover:border-ink hover:text-ink"
                aria-label="Instagram Sirkula"
              >
                <Instagram size={15} />
              </a>
              <a
                href="#"
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition hover:border-ink hover:text-ink"
                aria-label="Saluran Sirkula"
              >
                <Send size={15} />
              </a>
              <span className="ml-2 text-[10px] text-muted">Jakarta, Indonesia</span>
            </div>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title}>
              <p className="eyebrow mb-4">{group.title}</p>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[12px] text-muted transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-ink/10 py-6 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Sirkula. Dibuat untuk ekonomi sirkular.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>Privasi</span>
            <span>Ketentuan</span>
            <Link href="/admin" className="font-semibold text-ink/70 transition hover:text-ink">
              App Pengelola ↗
            </Link>
            <span className="rounded-full border border-line px-2 py-1 text-[9px] uppercase tracking-[0.12em]">
              Demo · data lokal
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
