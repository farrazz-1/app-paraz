import Link from "next/link";
import { cn } from "@/lib/format";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-ink text-paper",
        className,
      )}
      aria-hidden="true"
    >
      <svg width="16" height="18" viewBox="0 0 16 18" fill="none">
        <path
          d="M2 16V9C2 5.686 4.686 3 8 3C11.314 3 14 5.686 14 9V16"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="8" cy="10" r="1.5" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Logo({
  className,
  light = false,
  href = "/",
}: {
  className?: string;
  light?: boolean;
  href?: string | null;
}) {
  const classes = cn("group flex items-center gap-2.5", className);
  const content = (
    <>
      <LogoMark className={light ? "bg-paper text-ink" : ""} />
      <span
        className={cn(
          "text-[20px] font-extrabold leading-none tracking-[-0.055em]",
          light ? "text-paper" : "text-ink",
        )}
      >
        sirkula<span className="text-clay">.</span>
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        aria-label={href === "/admin" ? "Sirkula — dashboard admin" : "Sirkula — beranda"}
      >
        {content}
      </Link>
    );
  }

  return <div className={classes}>{content}</div>;
}
