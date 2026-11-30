import type { Metadata } from "next";
import { Newsreader, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "../globals.css";
import { hasLocale, locales } from "./dictionaries";
import { notFound } from "next/navigation";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-plex-sans",
  display: "swap",
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  display: "swap",
  weight: ["400", "500"],
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isFr = lang === "fr";
  return {
    title: isFr
      ? "Inefable Koumba — Ingénieur logiciel"
      : "Inefable Koumba — Software Engineer",
    description: isFr
      ? "Ingénieur logiciel basé à Brazzaville, Lead Developer chez FRANZER OÜ. Applications web et mobiles, intégrations de paiement, data et réseaux."
      : "Software engineer based in Brazzaville, Lead Developer at FRANZER OÜ. Web and mobile products, payment integrations, data and networks.",
    keywords: [
      "Inefable Koumba",
      "Software Engineer",
      "Data Science",
      "Network Administration",
      "SAS Certified",
      "Technical Lead",
      "FRANZER OÜ",
      "Full-Stack",
      "Flutter",
      "Go",
      "Next.js",
    ],
    authors: [{ name: "Inefable Koumba" }],
    robots: "index, follow",
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      className={`${newsreader.variable} ${plexSans.variable} ${plexMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
