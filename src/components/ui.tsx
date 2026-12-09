"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { BadgeCheck, Clock3, Star, X } from "lucide-react";
import { cn } from "@/lib/format";
import { CONDITION_META } from "@/lib/catalog";
import type { ConditionId } from "@/lib/types";

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  align = "center",
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  align?: "center" | "sheet";
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  const sizes = {
    sm: "sm:max-w-md",
    md: "sm:max-w-lg",
    lg: "sm:max-w-2xl",
    xl: "sm:max-w-4xl",
  };

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[150] flex justify-center overflow-y-auto bg-ink/45 p-0 backdrop-blur-[3px] animate-fade sm:p-6",
        align === "sheet" ? "items-end sm:items-center" : "items-center",
      )}
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "relative my-0 w-full animate-scale-in border border-line/70 bg-paper p-6 shadow-[0_30px_90px_-20px_rgba(20,18,14,0.5)] sm:my-auto sm:rounded-[28px] sm:p-7",
          align === "sheet" ? "rounded-t-[28px] pb-8" : "rounded-t-[28px]",
          sizes[size],
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-line/80 bg-paper text-ink transition hover:bg-cream"
        >
          <X size={16} />
        </button>
        {title ? (
          <div className="mb-5 pr-10">
            <h2 className="text-xl font-bold tracking-[-0.03em]">{title}</h2>
            {description ? (
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{description}</p>
            ) : null}
          </div>
        ) : null}
        {children}
        {footer ? <div className="mt-6 border-t border-line/70 pt-5">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

export function Countdown({
  target,
  compact = false,
  className,
}: {
  target: string;
  compact?: boolean;
  className?: string;
}) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(new Date(target).getTime() - Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [target]);

  if (remaining === null) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 tabular-nums", className)}>
        <Clock3 size={13} /> 24 jam
      </span>
    );
  }

  if (remaining <= 0) {
    return <span className={cn("text-clay", className)}>Kedaluwarsa</span>;
  }

  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return (
    <span className={cn("inline-flex items-center gap-1.5 tabular-nums", className)}>
      <Clock3 size={13} />
      {compact
        ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
        : `${hours} jam ${minutes} mnt lagi`}
    </span>
  );
}

export function Avatar({
  name,
  tone = "#5f6c51",
  size = "md",
  className,
  src,
}: {
  name: string;
  tone?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  src?: string;
}) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const sizes = {
    xs: "h-6 w-6 text-[9px]",
    sm: "h-8 w-8 text-[10px]",
    md: "h-10 w-10 text-xs",
    lg: "h-14 w-14 text-base",
    xl: "h-20 w-20 text-xl",
  };
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-bold tracking-[-0.02em] text-paper",
        sizes[size],
        className,
      )}
      style={src ? undefined : { backgroundColor: tone }}
      aria-hidden="true"
    >
      {src ? <Image src={src} alt="" fill sizes="80px" unoptimized className="object-cover" /> : initials}
    </span>
  );
}

export function VerifiedMark({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 text-[10px] font-bold text-olive", className)}
      title="Penjual terverifikasi KYC"
    >
      <BadgeCheck size={13} strokeWidth={2.2} /> Terverifikasi
    </span>
  );
}

export function ConditionPill({
  condition,
  className,
}: {
  condition: ConditionId;
  className?: string;
}) {
  const meta = CONDITION_META[condition];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold",
        meta.tone,
        className,
      )}
    >
      <span className="h-1 w-1 rounded-full bg-current opacity-70" />
      {meta.label}
    </span>
  );
}

export function StatusPill({
  label,
  tone,
  dot,
  className,
}: {
  label: string;
  tone: string;
  dot?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold leading-none",
        tone,
        className,
      )}
    >
      {dot ? <span className={cn("h-1.5 w-1.5 rounded-full", dot)} /> : null}
      {label}
    </span>
  );
}

export function Stars({ rating, count, className }: { rating: number; count?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px] text-muted", className)}>
      <Star size={12} className="fill-[#b98527] text-[#b98527]" />
      <span className="font-semibold text-ink">{rating.toString().replace(".", ",")}</span>
      {count !== undefined ? <span>({count} ulasan)</span> : null}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[28px] border border-dashed border-line bg-paper/50 px-6 py-16 text-center",
        className,
      )}
    >
      {icon ? (
        <span className="mb-5 grid h-14 w-14 place-items-center rounded-full bg-cream text-ink">
          {icon}
        </span>
      ) : null}
      <h3 className="font-serif text-2xl tracking-[-0.02em]">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function SectionHeading({
  kicker,
  title,
  description,
  action,
  className,
}: {
  kicker?: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-5", className)}>
      <div>
        {kicker ? <p className="eyebrow mb-3">{kicker}</p> : null}
        <h2 className="text-[30px] font-bold leading-[1.02] tracking-[-0.055em] sm:text-[38px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent",
        className,
      )}
      aria-hidden="true"
    />
  );
}
