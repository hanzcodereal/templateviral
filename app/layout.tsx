import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/figtree";
import "./globals.css";
import { Coffee } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Template Viral, cari template CapCut dan Alight Motion",
  description: "Cari, tonton pratinjau, dan pakai template video yang sedang ramai.",
};

export const viewport: Viewport = { themeColor: "#F6EFE6" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <header className="wrap bar">
          <Link href="/" aria-label="Beranda Template Viral"><img src="/logo.svg" alt="Template Viral" height="40" /></Link>
          <nav>
            <Link href="/#tentang">Tentang</Link>
            <Link href="/developer">Developer</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="wrap bar">
          <span>Dibuat oleh Hanz Dev Official</span>
          <a className="btn tonal" href="https://saweria.co/hanzreally" target="_blank" rel="noreferrer"><Coffee /> Dukung</a>
        </footer>
      </body>
    </html>
  );
}
