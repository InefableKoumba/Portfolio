import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { PROFILE } from "@/lib/profile";
import SmoothScroll from "@/components/shell/SmoothScroll";
import Loader from "@/components/shell/Loader";
import Nav from "@/components/shell/Nav";
import Footer from "@/components/shell/Footer";

/** The shell: loader, nav, smooth scroll, grain and footer, shared by every public page. */
export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <>
      <div id="top" />
      <SmoothScroll />
      <Loader name={PROFILE.name} booting={dict.loader.booting} approved={dict.loader.approved} />
      <Nav dict={dict.nav} locale={lang} />
      <main id="main">{children}</main>
      <Footer dict={dict.footer} ui={dict.footer_ui} locale={lang} />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
