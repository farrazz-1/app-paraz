import type { Metadata } from "next";
import { DisputeDetail } from "@/components/admin/dispute-detail";

export const metadata: Metadata = {
  title: "Detail sengketa",
};

export default async function DisputeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DisputeDetail id={id} />;
}
