import { redirect } from "next/navigation";
import { hasLocale, locales } from "../dictionaries";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function PrivacyRedirectPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const targetLocale = hasLocale(lang) ? lang : "en";
  redirect(`/${targetLocale}/legal#privacy`);
}
