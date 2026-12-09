import type { Metadata } from "next";
import Footer from "@/components/Footer";
import "./globals.css";
import localFont from "next/font/local";
import type { Viewport } from "next";
import { SITE } from "@/lib/data";
import DiscordChrome from "@/components/DiscordChrome";
import Install from "@/components/Install";
import { Fredoka } from "next/font/google";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-body" });

const title = localFont({
  src: "./fonts/astral-jitter-complet.woff2",
  variable: "--font-title",
  display: "swap",
});


export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "HissatsuDle", template: "%s | HissatsuDle" },
  description:
    "Devine chaque jour une technique spéciale d'Inazuma Eleven. Modes daily, anime, infini, et la grille HissatsuDoku. 879 hissatsu des 7 jeux.",
  keywords: ["Inazuma Eleven", "hissatsu", "wordle", "jeu quotidien", "HissatsuDle", "HissatsuDoku"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "HissatsuDle",
    title: "HissatsuDle",
    description: "Devine la technique spéciale d'Inazuma Eleven du jour.",
    url: SITE,
    images: ["/og.png"],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  appleWebApp: { capable: true, title: "HissatsuDle", statusBarStyle: "black-translucent" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${fredoka.variable} ${title.variable}`}>
      <body>
        <DiscordChrome />
        <Install />
        {children}
        <Footer />
      </body>
    </html>
  );
}

export const viewport: Viewport = { themeColor: "#1a4aa8", viewportFit: "cover" };
