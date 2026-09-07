import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, locales } from "../dictionaries";
import { LEGAL_DATA } from "@/lib/legal-data";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import GrainyGradients from "@/components/GrainyGradients";
import LegalContent from "@/components/LegalContent";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};

  const isFr = lang === "fr";
  const title = LEGAL_DATA.metadata.title[isFr ? "fr" : "en"];
  const description = LEGAL_DATA.metadata.tagline[isFr ? "fr" : "en"];

  return {
    title: `${title} | Inefable Koumba`,
    description,
    keywords: [
      "Privacy Policy",
      "Politique de Confidentialité",
      "Terms of Service",
      "Conditions Générales d'Utilisation",
      "Legal Notice",
      "Mentions Légales",
      "GDPR Compliance",
      "RGPD",
      "CCPA",
      "Apple App Store Privacy",
      "Google Play Data Safety",
      "Account Deletion",
      "Suppression de Compte",
      "Inefable Koumba",
      "MAZALA-FIRM",
    ],
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: `/${lang}/legal`,
      languages: {
        en: "/en/legal",
        fr: "/fr/legal",
      },
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/${lang}/legal`,
    },
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const locale = lang as "fr" | "en";
  const dict = await getDictionary(locale);

  return (
    <>
      <GrainyGradients />
      <Nav dict={dict.nav} locale={locale} />
      <main id="legal-main">
        <LegalContent locale={locale} />
      </main>
      <Footer dict={dict.footer} locale={locale} />
    </>
  );
}
