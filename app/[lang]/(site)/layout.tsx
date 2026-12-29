import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import Nav from "@/components/shell/Nav";
import Footer from "@/components/shell/Footer";

/** The shell: header and footer, shared by every public page. */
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
    <div id="top" className="flex min-h-screen flex-col">
      <Nav dict={dict.nav} locale={lang} />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer dict={dict} locale={lang} />
    </div>
  );
}
