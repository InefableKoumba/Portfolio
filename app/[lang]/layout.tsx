import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Sofia_Sans_Extra_Condensed } from "next/font/google";
import "../globals.css";
import { hasLocale, locales } from "./dictionaries";
import { notFound } from "next/navigation";

// Variable on purpose: listing fixed weights here makes `next build` fail intermittently
// ("next/font/google queries have exactly one entry").
const sofia = Sofia_Sans_Extra_Condensed({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sofia",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
  display: "swap",
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E8EBF4" },
    { media: "(prefers-color-scheme: dark)", color: "#111216" },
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
      className={`${sofia.variable} ${atkinson.variable}`}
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
