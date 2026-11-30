"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";

interface NavProps {
  dict: Dictionary["nav"];
  locale: "en" | "fr";
}

export default function Nav({ dict, locale }: NavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname() ?? `/${locale}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const home = `/${locale}`;
  const links = [
    { href: `${home}#work`, label: dict.work },
    { href: `${home}#about`, label: dict.about },
    { href: `${home}#skills`, label: dict.skills },
    { href: `${home}#contact`, label: dict.contact },
  ];

  // Keep the visitor on the same page when switching language.
  const localeHref = (target: "en" | "fr") =>
    pathname.replace(/^\/(en|fr)(?=\/|$)/, `/${target}`);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 bg-bg/90 backdrop-blur-md border-b transition-colors duration-150 ${
        scrolled || menuOpen ? "border-line" : "border-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1120px] px-6 md:px-10 h-16 flex items-center justify-between">
        <Link href={home} className="font-serif text-xl text-fg hover:text-accent transition-colors">
          {PROFILE.name}
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <nav aria-label="Main" className="flex items-center gap-7">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-[15px] text-muted hover:text-fg transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div
            className="flex items-center gap-1 font-mono text-[13px]"
            aria-label={dict.language}
          >
            {(["en", "fr"] as const).map((code, i) => (
              <span key={code} className="flex items-center gap-1">
                {i > 0 && <span className="text-subtle">/</span>}
                {code === locale ? (
                  <span className="text-fg" aria-current="true">
                    {code.toUpperCase()}
                  </span>
                ) : (
                  <Link
                    href={localeHref(code)}
                    hrefLang={code}
                    className="text-subtle hover:text-fg transition-colors"
                  >
                    {code.toUpperCase()}
                  </Link>
                )}
              </span>
            ))}
          </div>

          <a
            href={PROFILE.cv[locale]}
            target="_blank"
            rel="noopener"
            className="text-[15px] text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent hover:text-accent transition-colors"
          >
            {dict.resume}
          </a>
        </div>

        <button
          type="button"
          className="md:hidden -mr-2 p-2 text-fg"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={dict.toggle_menu}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-line px-6 py-4">
          <nav aria-label="Main" className="flex flex-col">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-base text-fg border-b border-line"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center justify-between pt-4">
            <a href={PROFILE.cv[locale]} target="_blank" rel="noopener" className="text-link">
              {dict.resume}
            </a>
            <Link
              href={localeHref(locale === "fr" ? "en" : "fr")}
              className="font-mono text-[13px] text-muted"
            >
              {locale === "fr" ? "English" : "Français"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
