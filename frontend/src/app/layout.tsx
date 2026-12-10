import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LeafGuard – Leaf disease detector for apple, mango and lemon",
  description: "Choose apple, mango or lemon, upload a leaf photo, and a deep-learning model checks it for common diseases and pests.",
};

export const viewport: Viewport = { themeColor: "#edf1f0", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold">
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <footer className="bg-ink py-10 text-center text-sm text-base/70">
          <p className="font-semibold text-base">Leaf<span className="text-accent">Guard</span></p>
          <p className="mx-auto mt-2 max-w-2xl px-4">
            CS455 Deep Learning student project. Results are AI estimates, not a replacement for an agronomist.
          </p>
        </footer>
      </body>
    </html>
  );
}
