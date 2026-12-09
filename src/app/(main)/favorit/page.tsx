import type { Metadata } from "next";
import { FavoritesClient } from "@/components/favorites/favorites-client";

export const metadata: Metadata = {
  title: "Favorit",
  description: "Barang preloved yang kamu simpan di Sirkula.",
};

export default function FavoritesPage() {
  return <FavoritesClient />;
}
