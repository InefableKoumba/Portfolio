import Link from "next/link";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import { wrap } from "@/components/ui/styles";
import LanguageToggle from "./LanguageToggle";
import ThemeToggle from "./ThemeToggle";

export default function Footer({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const f = dict.footer;
  const home = `/${locale}`;
  const site = [
    { href: `${home}#work`, label: dict.nav.work },
    { href: `${home}#about`, label: dict.nav.about },
    { href: `${home}#skills`, label: dict.nav.skills },
    { href: `${home}/legal`, label: f.legal },
  ];

  return (
    <footer data-shell className="border-t border-line bg-desk py-12">
      <div className={wrap}>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-6">
            <p className="t-display text-[26px]">{PROFILE.name}</p>
            <p className="max-w-[40ch] t-small text-subtle">{dict.hero.location}</p>
          </div>
          <nav aria-label={f.site} className="space-y-2.5 lg:col-span-3">
            <h2 className="t-label">{f.site}</h2>
            <ul className="space-y-2 t-small text-subtle">
              {site.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-ink">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={f.contact} className="space-y-2.5 lg:col-span-3">
            <h2 className="t-label">{f.contact}</h2>
            <ul className="space-y-2 t-small text-subtle">
              <li>
                <a href={`mailto:${PROFILE.email}`} className="hover:text-ink">{PROFILE.email}</a>
              </li>
              {PROFILE.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-ink">{s.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-line pt-6 md:flex-row md:items-center">
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2 t-small text-subtle">
            <span>{f.copyright}</span>
            <a href="#top" className="text-link">{f.back_to_top}</a>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <LanguageToggle locale={locale} label={dict.nav.language} full />
            <ThemeToggle labels={dict.nav.theme} />
          </div>
        </div>
      </div>
    </footer>
  );
}
