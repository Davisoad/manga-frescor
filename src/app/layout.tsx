import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "Manga & Frescor | Cardápio Digital";
const description = "Saladas fresquinhas, sucos naturais, açaí e combinações deliciosas para deixar sua rotina mais leve e saborosa. Manga & Frescor em Alfenas, MG.";
const socialImage = "/brand/og-image.png";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");

export const metadata: Metadata = {
  ...(siteUrl
    ? {
        metadataBase: new URL(siteUrl),
        alternates: { canonical: "/" },
      }
    : {}),
  title,
  description,
  keywords: ["cardápio digital", "saladas", "sucos naturais", "açaí", "Manga & Frescor", "Alfenas", "Minas Gerais"],
  applicationName: "Manga & Frescor",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: "Manga & Frescor",
    title,
    description,
    ...(siteUrl ? { url: siteUrl } : {}),
    images: [
      {
        url: socialImage,
        width: 1200,
        height: 630,
        alt: "Manga & Frescor — Sua pausa refrescante do dia.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [socialImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF8EC",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
