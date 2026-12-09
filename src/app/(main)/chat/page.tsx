import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatShell } from "@/components/chat/chat-shell";

export const metadata: Metadata = {
  title: "Pesan & nego",
  description: "Tawar harga langsung dengan penjual, tetap aman di dalam Sirkula.",
};

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-8">
          <div className="h-16 w-40 animate-pulse rounded-2xl bg-sand" />
          <div className="mt-4 h-[600px] animate-pulse rounded-[26px] bg-sand/60" />
        </div>
      }
    >
      <ChatShell />
    </Suspense>
  );
}
