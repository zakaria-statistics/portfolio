import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { site } from "@/data/site";

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

const title = `${site.name}: homelab problems, solved`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description: site.description,
  alternates: { canonical: "/", types: { "application/rss+xml": "/rss.xml" } },
  openGraph: { title, description: site.description, url: site.url, siteName: site.name, locale: "en_US", type: "website" },
  twitter: { card: "summary", title, description: site.description },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0e14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mono.variable}>
      <body>
        <header className="border-b border-border text-sm">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="mr-auto font-bold text-green">zakaria@infra-ia<span className="cursor-blink" aria-hidden="true">_</span></Link>
            <a href={site.portfolio} className="text-text-dim hover:text-green transition-colors">About me</a>
            <a href={site.github} className="text-text-dim hover:text-green transition-colors">GitHub</a>
            <a href="/rss.xml" className="text-text-dim hover:text-green transition-colors">RSS</a>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
