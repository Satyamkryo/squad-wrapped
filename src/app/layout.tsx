import type { Metadata, Viewport } from "next";
import { Outfit, Shrikhand, Rammetto_One, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import "./poster.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-outfit",
  display: "swap",
});

const shrikhand = Shrikhand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-shrikhand",
  display: "swap",
});

// Logo wordmark font from the Logo board.
const logo = Bricolage_Grotesque({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const poster = Rammetto_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-poster",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://squad-wrapped.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Squad Wrapped — unwrap your dev squad's 2026 on GitHub",
    template: "%s — Squad Wrapped",
  },
  description: "Type 2–8 GitHub usernames and get AI-written awards, an animated story and a shareable squad card for 2026.",
  applicationName: "Squad Wrapped",
  openGraph: {
    type: "website",
    siteName: "Squad Wrapped",
    title: "Squad Wrapped — unwrap your dev squad's 2026 on GitHub",
    description: "Type 2–8 GitHub usernames and get AI-written awards, an animated story and a shareable squad card for 2026.",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#E2F21C",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${poster.variable} ${shrikhand.variable} ${logo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
