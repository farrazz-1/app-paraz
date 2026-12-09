import type { Metadata } from "next";
import { Manrope, Instrument_Serif } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/components/store-provider";
import { ToastViewport } from "@/components/toast-viewport";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sirkula — Barang baik, babak baru",
    template: "%s · Sirkula",
  },
  description:
    "Marketplace barang bekas terkurasi dari orang ke orang. Nego langsung, bayar aman lewat escrow, kirim dengan kurir terlacak.",
  keywords: ["barang bekas", "marketplace", "preloved", "escrow", "jual beli"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${manrope.variable} ${instrument.variable}`}>
        <StoreProvider>{children}</StoreProvider>
        <ToastViewport />
      </body>
    </html>
  );
}
