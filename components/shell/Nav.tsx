"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ListIcon, XIcon } from "@phosphor-icons/react";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import { btnIcon } from "@/components/ui/styles";
import ThemeToggle, { ThemeIconButton } from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";

type NavKey = "work" | "about" | "skills" | "contact";

// Which home sections light up which nav item.
const SECTION_TO_NAV: Record<string, NavKey> = {
  about: "about",
  work: "work",
  record: "about",
  skills: "skills",
  contact: "contact",
};

const MENU_ID = "mobile-menu";

export default function Nav({ dict, locale }: { dict: Dictionary["nav"]; locale: Locale }) {
  const home = `/${locale}`;
  const pathname = usePathname() ?? home;
  const isHome = pathname === home || pathname === `${home}/`;
  const [section, setSection] = useState<NavKey | null>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const links = (["work", "about", "skills", "contact"] as const).map((key) => ({
    key,
    href: `${home}#${key}`,
    label: dict[key],
  }));
  const active: NavKey | null = pathname.includes("/projects/") ? "work" : isHome ? section : null;

  // Active section on the home page.
  useEffect(() => {
    if (!isHome) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const key = SECTION_TO_NAV[e.target.id] ?? null;
          if (e.isIntersecting) setSection(key);
          else setSection((s) => (s === key && window.scrollY < window.innerHeight * 0.5 ? null : s));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    for (const id of Object.keys(SECTION_TO_NAV)) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [isHome]);

  // The popover opens and closes natively (button, Escape, click outside); mirror it for the icon.
  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const onToggle = (e: Event) => setOpen((e as ToggleEvent).newState === "open");
    el.addEventListener("toggle", onToggle);
    return () => el.removeEventListener("toggle", onToggle);
  }, []);
  const close = () => {
    if (menuRef.current?.matches(":popover-open")) menuRef.current.hidePopover();
  };

  return (
    <header data-shell className="sticky top-0 z-50 border-b border-line bg-desk">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-control focus:bg-carbon focus:px-4 focus:py-2.5 focus:t-label focus:text-on-carbon"
      >
        {dict.skip}
      </a>
      <div
        className={`mx-auto flex h-16 items-center justify-between gap-3 px-4 md:px-6 ${
          pathname.includes("/ventures") ? "max-w-[1440px]" : "max-w-[1120px]"
        }`}
      >
        <Link href={home} className="flex shrink-0 items-center gap-2 sm:gap-2.5" aria-label={`${PROFILE.name}, ${dict.home}`}>
          <Image src="/brand/portrait-circle.webp" alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
          <span className="t-display text-[22px] leading-none whitespace-nowrap sm:text-[26px]">{PROFILE.name}</span>
        </Link>

        <nav aria-label={dict.primary} className="hidden md:block">
          <ul className="flex items-center gap-6 text-[15px] font-bold">
            {links.map((l) => (
              <li key={l.key}>
                <Link
                  href={l.href}
                  aria-current={active === l.key ? "location" : undefined}
                  className={`border-b-2 py-1 whitespace-nowrap hover:text-carbon ${
                    active === l.key ? "border-carbon text-carbon" : "border-transparent"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageToggle locale={locale} label={dict.language} />
          <ThemeIconButton labels={dict.theme} className="max-md:hidden" />
          <button
            type="button"
            popoverTarget={MENU_ID}
            aria-controls={MENU_ID}
            aria-expanded={open}
            aria-label={open ? dict.close : dict.menu}
            className={`${btnIcon} mobile-nav-trigger md:hidden`}
          >
            {open ? <XIcon size={20} aria-hidden="true" /> : <ListIcon size={20} aria-hidden="true" />}
          </button>
          <div ref={menuRef} id={MENU_ID} popover="auto" className="mobile-nav-popover p-4 md:hidden">
            <nav aria-label={dict.menu}>
              <ul className="space-y-1">
                {links.map((l) => (
                  <li key={l.key}>
                    <Link
                      href={l.href}
                      onClick={close}
                      aria-current={active === l.key ? "location" : undefined}
                      className={`flex min-h-12 items-center rounded-control px-3 text-[16px] font-bold ${
                        active === l.key ? "bg-copy" : "hover:bg-desk"
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-3 border-t border-line pt-4">
              <ThemeToggle labels={dict.theme} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
