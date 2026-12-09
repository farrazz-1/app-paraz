"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogoMark } from "@/components/logo";
import { getSession } from "@/lib/auth";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<"checking" | "authed" | "guest">("checking");

  useEffect(() => {
    const session = getSession();
    if (!session) {
      setStatus("guest");
      router.replace("/masuk");
      return;
    }
    if (session.role === "admin") {
      router.replace("/admin");
      return;
    }
    if (session) {
      setStatus("authed");
      return;
    }
  }, [pathname, router]);

  if (status !== "authed") return <AuthSplash />;
  return <>{children}</>;
}

export function AuthSplash() {
  return (
    <div className="grid min-h-dvh place-items-center bg-bone px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <LogoMark className="h-12 w-12 animate-pulse" />
        <div>
          <p className="eyebrow">Sirkula</p>
          <p className="mt-1 text-[10.5px] text-muted">Menyiapkan halaman…</p>
        </div>
      </div>
    </div>
  );
}
