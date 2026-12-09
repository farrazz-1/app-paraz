import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories, products } from "@/lib/data";
import { EditorialSpotlight } from "@/components/home/editorial-spotlight";

const MARQUEE = [
  "Escrow aman",
  "Kurasi manual",
  "Penjual terverifikasi",
  "Kurir terlacak",
  "Nego langsung",
  "Anti resi palsu",
];

export default function HomePage() {
  const featuredJacket = products.find((p) => p.id === "p4")!;

  return (
    <>
      {/* Marquee */}
      <div className="marquee-wrap overflow-hidden border-y border-ink/10 py-3.5">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="flex items-center gap-5 pr-5 text-[9.5px] font-bold uppercase tracking-[0.2em] text-ink/50"
            >
              {item}
              <span className="text-[12px] text-clay">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="container-x mt-16 sm:mt-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Jelajah kategori</p>
          <h2 className="display mt-3 text-[42px] sm:text-[54px]">Masih punya cerita.</h2>
          <p className="mx-auto mt-3 max-w-md text-[12.5px] leading-relaxed text-muted">
            Enam kategori terkurasi. Semua barang diperiksa, semua minus ditulis jujur.
          </p>
        </div>

        <div className="no-scrollbar -mx-5 mt-9 flex gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:justify-center sm:px-0 lg:gap-4">
          {categories.map((category) => {
            const count = products.filter(
              (p) => p.category === category.id && p.status === "ACTIVE",
            ).length;
            return (
              <Link
                key={category.id}
                href={`/jelajah?kategori=${category.id}`}
                className="group w-[148px] shrink-0 sm:w-[186px]"
              >
                <div className="arch-sm relative aspect-[3/4] overflow-hidden bg-sand">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="186px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                  <span className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-1 rounded-full bg-paper/90 px-3 py-2 text-[10px] font-semibold text-ink backdrop-blur-md">
                    {category.name}
                    <ArrowUpRight size={12} className="text-clay" />
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between px-0.5">
                  <span className="text-[10px] text-muted">{count} barang</span>
                  <span className="text-[9px] uppercase tracking-[0.08em] text-muted/70">
                    {category.short.split(",")[0]}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <EditorialSpotlight featured={featuredJacket} />
    </>
  );
}
