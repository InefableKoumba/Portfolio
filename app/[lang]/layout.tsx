import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Instrument_Serif, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "../globals.css";
import { hasLocale, locales } from "./dictionaries";
import { notFound } from "next/navigation";

const shoulders = Big_Shoulders({
  subsets: ["latin", "latin-ext"],
  variable: "--font-shoulders",
  display: "swap",
  axes: ["opsz"],
});

const instrument = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  variable: "--font-instrument",
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-plex-sans",
  display: "swap",
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-plex-mono",
  display: "swap",
  weight: ["400", "500"],
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe4" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0d0b" },
  ],
  colorScheme: "light dark",
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const isFr = lang === "fr";
  const title = isFr ? "Inefable Koumba — Ingénieur logiciel" : "Inefable Koumba — Software Engineer";
  const description = isFr
    ? "Ingénieur logiciel basé à Brazzaville, Lead Developer chez FRANZER OÜ. Applications web et mobiles, intégrations de paiement, data et réseaux."
    : "Software engineer based in Brazzaville, Lead Developer at FRANZER OÜ. Web and mobile products, payment integrations, data and networks.";
  return {
    title: { default: title, template: "%s — Inefable Koumba" },
    description,
    keywords: [
      "Inefable Koumba",
      "Software Engineer",
      "Ingénieur logiciel",
      "Technical Lead",
      "FRANZER OÜ",
      "Mobile Money",
      "Full-Stack",
      "Flutter",
      "Go",
      "Next.js",
      "Brazzaville",
    ],
    authors: [{ name: "Inefable Koumba" }],
    robots: "index, follow",
    alternates: { languages: { fr: "/fr", en: "/en" } },
    openGraph: { title, description, type: "website", locale: isFr ? "fr_FR" : "en_US" },
  };
}

// Apply stored color-scheme override before first paint to prevent theme flash.
const themeScript = `try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){var m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute("content",s);}}catch(e){}`;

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
      className={`${shoulders.variable} ${instrument.variable} ${plexSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
