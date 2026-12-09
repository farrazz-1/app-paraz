import type { Metadata } from "next";
import { products } from "@/lib/data";
import { ProductDetail } from "@/components/product/product-detail";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = products.find((p) => p.id === id);
  return {
    title: product?.title ?? "Detail barang",
    description: product?.description.slice(0, 150),
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetail id={id} />;
}
