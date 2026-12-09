import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { CONDITION_META } from "@/lib/catalog";
import { cn, formatIDR } from "@/lib/format";
import type { Product } from "@/lib/types";

export function EditorialSpotlight({ featured }: { featured: Product }) {
  const condition = CONDITION_META[featured.condition];

  return (
    <section className="container-x mt-16 sm:mt-24">
      <div className="relative isolate overflow-hidden rounded-[32px] bg-ink text-paper shadow-soft sm:rounded-[44px]">
        <Image
          src="/images/produk/hero-fashion.jpg"
          alt="Potret editorial fashion dengan tas belanja"
          fill
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover object-[68%_32%] opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/15 sm:bg-gradient-to-r sm:from-ink sm:via-ink/70 sm:to-ink/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_18%,rgba(236,199,107,0.18),transparent_42%)]" />

        <div className="relative flex min-h-[560px] flex-col justify-between p-6 sm:min-h-[620px] sm:p-10 lg:min-h-[640px] lg:p-14">
          <div className="flex items-start justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-paper/25 bg-paper/10 px-3.5 py-2 text-[9px] font-bold uppercase tracking-[0.18em] text-paper/80 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-honey" />
              Edisi kurasi · Desember
            </span>
            <div className="flex items-center gap-3">
              <span className="hidden font-mono text-[9px] uppercase tracking-[0.18em] text-paper/45 sm:block">
                01 / 06
              </span>
              <Link
                href="/jelajah?kategori=fashion"
                aria-label="Jelajahi fashion"
                className="hidden h-10 w-10 place-items-center rounded-full border border-paper/25 text-paper/80 transition hover:border-paper hover:bg-paper hover:text-ink sm:grid"
              >
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          <div className="mt-14 grid gap-7 lg:grid-cols-[1fr_320px] lg:items-end lg:gap-12">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-honey">
                Fashion & aksesori
              </p>
              <h2 className="display mt-3 max-w-[640px] text-[48px] leading-[0.94] sm:text-[66px] lg:text-[80px]">
                Gaya yang
                <br />
                <span className="italic text-honey">tinggal cerita.</span>
              </h2>
              <p className="mt-5 max-w-[420px] text-[12.5px] leading-[1.75] text-paper/60">
                Potongan yang tak lekang waktu, dipilih satu per satu dari lemari yang
                sudah selesai bercerita.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/jelajah?kategori=fashion" className="btn btn-honey btn-lg">
                  Lihat koleksi <ArrowRight size={16} />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-[10.5px] text-paper/50">
                  <Sparkles size={12} className="text-honey" />
                  Dikurasi manual
                </span>
              </div>
            </div>

            <Link
              href={`/produk/${featured.id}`}
              className="group flex w-full items-center gap-3 rounded-[22px] bg-paper p-2.5 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.65)] transition duration-500 hover:-translate-y-1 lg:block lg:max-w-[330px] lg:justify-self-end lg:rounded-[26px] lg:p-3"
            >
              <div className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[16px] bg-sand lg:aspect-[4/3] lg:h-auto lg:w-full lg:rounded-[20px]">
                <Image
                  src={featured.images[0]}
                  alt={featured.title}
                  fill
                  sizes="(max-width: 1024px) 76px, 330px"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <span
                  className={cn(
                    "absolute left-2 top-2 hidden rounded-full px-2.5 py-1 text-[8px] font-bold lg:inline-flex",
                    condition.tone,
                  )}
                >
                  {condition.short}
                </span>
              </div>

              <div className="min-w-0 flex-1 lg:px-1 lg:pb-1 lg:pt-3">
                <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-muted">
                  Pilihan editor
                </p>
                <p className="mt-1 truncate text-[12px] font-semibold lg:whitespace-normal lg:text-[13px]">
                  {featured.title}
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="text-[12.5px] font-bold">{formatIDR(featured.price)}</p>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-paper transition group-hover:bg-clay">
                    <ArrowUpRight size={13} />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
