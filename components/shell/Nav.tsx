"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import { getLenis } from "@/lib/scroll-store";

type NavKey = "work" | "about" | "skills" | "contact";

// Which home sections light up which nav item.
const SECTION_TO_NAV: Record<string, NavKey> = {
  work: "work",
  about: "about",
  ledger: "about",
  pump: "skills",
  skills: "skills",
  contact: "contact",
};

export default function Nav({ dict, locale }: { dict: Dictionary["nav"]; locale: Locale }) {
  const pathname = usePathname() ?? `/${locale}`;
  const home = `/${locale}`;
  const isHome = pathname === home || pathname === `${home}/`;
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [section, setSection] = useState<NavKey | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const links: { key: NavKey; href: string; label: string; n: string }[] = [
    { key: "work", href: `${home}#work`, label: dict.work, n: "01" },
    { key: "about", href: `${home}#about`, label: dict.about, n: "02" },
    { key: "skills", href: `${home}#skills`, label: dict.skills, n: "03" },
    { key: "contact", href: `${home}#contact`, label: dict.contact, n: "04" },
  ];

  const active: NavKey | null = pathname.includes("/projects/") ? "work" : isHome ? section : null;

  // Hide on scroll down, show on scroll up; go solid once off the top.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 240);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section on the home page.
  useEffect(() => {
    if (!isHome) return;
    const ids = Object.keys(SECTION_TO_NAV);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setSection(SECTION_TO_NAV[e.target.id] ?? null);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    const top = () => window.scrollY < window.innerHeight * 0.5 && setSection(null);
    window.addEventListener("scroll", top, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", top);
    };
  }, [isHome]);

  // Close the menu on navigation.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing UI to the router
    setOpen(false);
  }, [pathname]);

  // Mobile menu: print it down like a receipt, lock scroll, Escape closes.
  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const lenis = getLenis();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      gsap.set(el, { display: "flex" });
      gsap.fromTo(
        el,
        { yPercent: -100 },
        { yPercent: 0, duration: reduce ? 0 : 0.55, ease: reduce ? "none" : "steps(12)" }
      );
      gsap.fromTo(
        el.querySelectorAll("[data-menu-item]"),
        { x: -24, opacity: 0 },
        { x: 0, opacity: 1, stagger: 0.05, delay: reduce ? 0 : 0.35, duration: 0.4, ease: "power3.out" }
      );
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
    lenis?.start();
    document.documentElement.style.overflow = "";
    gsap.to(el, {
      yPercent: -100,
      duration: reduce ? 0 : 0.35,
      ease: "power2.in",
      onComplete: () => {
        gsap.set(el, { display: "none" });
      },
    });
  }, [open]);

  const localeHref = (target: Locale) => pathname.replace(/^\/(en|fr)(?=\/|$)/, `/${target}`);
  const other: Locale = locale === "fr" ? "en" : "fr";

  return (
    <header
      data-shell
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-paper)] border-b ${
        hidden && !open ? "-translate-y-full" : "translate-y-0"
      } ${solid && !open ? "bg-ink/92 border-line" : "bg-transparent border-transparent"}`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-5 md:px-10">
        <Link href={home} className="group flex items-center gap-3" aria-label={`${PROFILE.name} — ${dict.home}`}>
          <Image
            src="/brand/portrait-circle.webp"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-full ring-1 ring-line-strong grayscale transition duration-300 group-hover:grayscale-0"
          />
          <span className="flex flex-col leading-none">
            <span className={`t-display text-[22px] leading-none tracking-[0.01em] ${open ? "text-print" : "text-fg"}`}>
              {PROFILE.name}
            </span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => {
            const isActive = active === l.key;
            return (
              <Link
                key={l.key}
                href={l.href}
                aria-current={isActive ? "location" : undefined}
                className={`group relative flex items-center gap-2 px-3 py-2 t-label transition-colors ${
                  isActive ? "text-fg" : "text-muted hover:text-fg"
                }`}
              >
                <span className={`transition-colors ${isActive ? "text-thermal" : "text-subtle group-hover:text-momo"}`}>
                  {l.n}
                </span>
                {l.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 -bottom-0.5 h-[2px] origin-left bg-thermal transition-transform duration-300 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center sm:flex t-label" aria-label={dict.language}>
            {(["fr", "en"] as const).map((code) =>
              code === locale ? (
                <span key={code} aria-current="true" className={`px-2 py-2 ${open ? "text-print" : "text-fg"}`}>
                  {code}
                </span>
              ) : (
                <Link
                  key={code}
                  href={localeHref(code)}
                  hrefLang={code}
                  className="px-2 py-2 text-subtle transition-colors hover:text-momo"
                >
                  {code}
                </Link>
              )
            )}
          </div>
          <a
            href={PROFILE.cv[locale]}
            target="_blank"
            rel="noopener"
            className={`sweep hidden h-9 items-center rounded-[3px] border px-4 t-label transition-colors hover:text-ink sm:inline-flex ${
              open ? "border-print/30 text-print" : "border-line-strong text-fg"
            }`}
          >
            {dict.resume} ↓
          </a>
          <button
            ref={toggleRef}
            type="button"
            className={`sweep inline-flex h-9 items-center gap-2 rounded-[3px] border px-3 t-label hover:text-ink lg:hidden ${
              open ? "border-print/30 text-print" : "border-line-strong text-fg"
            }`}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span aria-hidden="true" className="flex w-4 flex-col gap-[3px]">
              <span className={`h-[2px] bg-current transition-transform ${open ? "translate-y-[5px] rotate-45" : ""}`} />
              <span className={`h-[2px] bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`h-[2px] bg-current transition-transform ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
            {open ? dict.close : dict.menu}
            <span className="sr-only">{dict.toggle_menu}</span>
          </button>
        </div>
      </div>

      <div
        ref={menuRef}
        id="mobile-menu"
        className="paper tear-b fixed inset-x-0 top-0 -z-10 hidden min-h-[100svh] flex-col px-6 pb-16 pt-24 lg:hidden"
        style={{ ["--tooth" as string]: "18px" }}
      >
        <p data-menu-item className="t-label text-print-soft">
          {PROFILE.name} · {dict.menu}
        </p>
        <div data-menu-item className="perf mt-4 text-print-soft" />
        <nav aria-label="Mobile" className="mt-6 flex flex-col">
          {links.map((l) => (
            <Link
              key={l.key}
              href={l.href}
              data-menu-item
              onClick={() => setOpen(false)}
              aria-current={active === l.key ? "location" : undefined}
              className="group flex items-baseline gap-4 border-b border-print/15 py-3"
            >
              <span className="t-label text-thermal">{l.n}</span>
              <span className="t-display text-[clamp(44px,13vw,72px)] text-print transition-colors group-hover:text-thermal">
                {l.label}
              </span>
            </Link>
          ))}
        </nav>
        <div data-menu-item className="mt-auto flex items-center justify-between pt-10 t-label text-print">
          <a href={PROFILE.cv[locale]} target="_blank" rel="noopener" className="underline underline-offset-4">
            {dict.resume} ↓
          </a>
          <Link href={localeHref(other)} hrefLang={other} className="underline underline-offset-4">
            {other === "fr" ? "Français" : "English"}
          </Link>
        </div>
      </div>
    </header>
  );
}
