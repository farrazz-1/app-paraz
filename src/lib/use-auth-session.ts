"use client";

import { useEffect, useState } from "react";
import { getSession, type AuthSession } from "@/lib/auth";

export function useAuthSession() {
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    const syncSession = () => setSession(getSession());
    syncSession();
    window.addEventListener("storage", syncSession);
    window.addEventListener("sirkula:session-updated", syncSession);
    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener("sirkula:session-updated", syncSession);
    };
  }, []);

  return session;
}
