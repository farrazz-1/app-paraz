"use client";

import { AlertCircle, Check, Info, X } from "lucide-react";
import { useToastStore } from "@/lib/toast";
import { cn } from "@/lib/format";

export function ToastViewport() {
  const items = useToastStore((s) => s.items);
  const remove = useToastStore((s) => s.remove);

  if (items.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-24 z-[200] flex flex-col items-center gap-2 md:inset-x-auto md:right-8 md:bottom-8 md:items-end">
      {items.map((item) => (
        <div
          key={item.id}
          className="pointer-events-auto flex w-full max-w-sm animate-scale-in items-start gap-3 rounded-2xl bg-ink px-4 py-3.5 text-paper shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]"
          role="status"
        >
          <span
            className={cn(
              "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full",
              item.tone === "success" && "bg-olive text-paper",
              item.tone === "error" && "bg-clay text-paper",
              item.tone === "info" && "bg-paper/15 text-paper",
            )}
          >
            {item.tone === "success" ? (
              <Check size={13} strokeWidth={3} />
            ) : item.tone === "error" ? (
              <AlertCircle size={13} strokeWidth={2.5} />
            ) : (
              <Info size={13} strokeWidth={2.5} />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold leading-snug">{item.title}</p>
            {item.description ? (
              <p className="mt-0.5 text-[11px] leading-relaxed text-paper/65">{item.description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => remove(item.id)}
            className="mt-0.5 rounded-full p-1 text-paper/50 transition hover:bg-paper/10 hover:text-paper"
            aria-label="Tutup notifikasi"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
