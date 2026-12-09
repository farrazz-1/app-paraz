"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import type { Product } from "@/lib/types";
import { cn, formatIDR } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { ConditionPill } from "./ui";

export function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: Product;
  priority?: boolean;
  className?: string;
}) {
  const liked = useAppStore((s) => s.liked.includes(product.id));
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);
  const sold = product.status === "SOLD";

  return (
    <article className={cn("group relative", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-sand sm:rounded-[28px]">
        <Link
          href={`/produk/${product.id}`}
          className="absolute inset-0 z-10"
          aria-label={`Lihat ${product.title}`}
        >
          <Image
            src={product.images[0]}
            alt={product.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              "object-cover transition-transform duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]",
              sold && "grayscale",
            )}
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-3">
          <ConditionPill condition={product.condition} className="bg-paper/90 backdrop-blur-md" />
          <button
            type="button"
            onClick={() => {
              const nowLiked = toggleWishlist(product.id);
              toast(nowLiked ? "Disimpan ke favorit" : "Dihapus dari favorit", {
                description: nowLiked ? product.title : undefined,
                tone: nowLiked ? "success" : "info",
              });
            }}
            className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full bg-paper/85 text-ink backdrop-blur-md transition hover:scale-105 hover:bg-paper"
            aria-label={liked ? "Hapus dari favorit" : "Simpan ke favorit"}
          >
            <Heart
              size={16}
              className={cn("transition", liked && "fill-clay text-clay")}
              strokeWidth={1.8}
            />
          </button>
        </div>

        {sold ? (
          <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-ink/20">
            <span className="rounded-full bg-paper px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em]">
              Terjual
            </span>
          </div>
        ) : null}

        {product.originalPrice && !sold ? (
          <span className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full bg-ink/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-paper backdrop-blur">
            Hemat {Math.round((1 - product.price / product.originalPrice) * 100)}%
          </span>
        ) : null}
      </div>

      <div className="mt-3.5">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/produk/${product.id}`}
            className="line-clamp-2 flex-1 text-[13.5px] font-semibold leading-[1.35] tracking-[-0.015em] transition-colors hover:text-muted sm:text-sm"
          >
            {product.title}
          </Link>
          <span className="shrink-0 text-right text-[13.5px] font-bold leading-[1.35] tracking-[-0.02em] sm:text-sm">
            {formatIDR(product.price)}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <p className="flex items-center gap-1 text-[10.5px] text-muted">
            <MapPin size={10.5} />
            {product.city}
          </p>
          {product.negotiable ? (
            <span className="text-[10px] font-semibold text-clay">Bisa nego</span>
          ) : (
            <span className="text-[10px] text-muted">Harga tetap</span>
          )}
        </div>
      </div>
    </article>
  );
}
