import type { Metadata, Viewport } from "next";
import { Outfit, Shrikhand, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import "./poster.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const shrikhand = Shrikhand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-shrikhand",
  display: "swap",
});

const headings = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });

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
    <html lang="en" className={`${outfit.variable} ${headings.variable} ${shrikhand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
