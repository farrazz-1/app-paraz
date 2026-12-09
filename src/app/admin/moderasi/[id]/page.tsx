import type { Metadata } from "next";
import { ModerationDetail } from "@/components/admin/moderation-detail";

export const metadata: Metadata = {
  title: "Review listing",
};

export default async function ModerationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ModerationDetail id={id} />;
}
