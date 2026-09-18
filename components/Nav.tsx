"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { ChevronDown, Check, Download, Menu, X } from "lucide-react";

type NavDict = Dictionary["nav"];

interface NavProps {
  dict: NavDict;
  locale: "en" | "fr";
}

export default function Nav({ dict, locale }: NavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const links = [
    { id: "nav-about", href: "#about", sectionId: "about", label: dict.about },
    { id: "nav-work", href: "#work", sectionId: "work", label: dict.work },
    {
      id: "nav-skills",
      href: "#skills",
      sectionId: "skills",
      label: dict.skills,
    },
    {
      id: "nav-contact",
      href: "#contact",
      sectionId: "contact",
      label: dict.contact,
    },
  ];

  const languages = [
    { code: "en", name: "English", flag: "🇬🇧" },
    { code: "fr", name: "Français", flag: "🇫🇷" },
  ];

  const currentLang = languages.find((l) => l.code === locale) || languages[1];

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20);

      // Section Scroll Spy
      const sections = ["hero", "about", "work", "skills", "contact"];
      const scrollPosition = window.scrollY + 200;

      for (const sectionId of Array.from(sections).reverse()) {
        const el = document.getElementById(sectionId);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sectionId);
          break;
        }
      }
    }

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setLangDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      {/* Scroll progress bar */}
      <div id="scroll-progress" aria-hidden="true" />

      {/* Full-Width Integrated Architectural Bar */}
      <header
        id="main-header"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#08090B]/90 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.8)] py-3.5"
            : "bg-[#08090B]/40 backdrop-blur-sm border-b border-white/[0.04] py-5"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-[clamp(24px,6vw,80px)] flex items-center justify-between">
          {/* Brand & Architectural Title */}
          <Link
            href={`/${locale}#hero`}
            aria-label="Inefable Koumba - Home"
            className="group flex items-center gap-3 no-underline"
          >
            <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.12] flex items-center justify-center text-white font-mono font-bold text-xs tracking-tight group-hover:bg-white group-hover:text-black transition-all">
              IK
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2.5">
              <span className="font-sans text-sm font-bold tracking-tight text-white group-hover:text-white/90 transition-colors">
                Inefable Koumba
              </span>
              <span className="hidden sm:inline-block text-white/20 font-mono text-xs">/</span>
              <span className="font-mono text-[10px] tracking-wider uppercase text-white/45">
                {locale === "fr" ? "Ingénieur Logiciel · Data & Réseaux" : "Software Engineer · Data & Networks"}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links & Actions */}
          <div className="hidden md:flex items-center gap-8">
            {/* Links */}
            <nav className="flex items-center gap-6" aria-label="Main navigation">
              {links.map((l) => {
                const isActive = activeSection === l.sectionId;
                return (
                  <a
                    key={l.id}
                    id={l.id}
                    href={l.href}
                    className={`font-mono text-xs tracking-[0.15em] uppercase transition-colors relative py-1 no-underline ${
                      isActive
                        ? "text-white font-semibold"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    {l.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-white rounded-full" />
                    )}
                  </a>
                );
              })}
            </nav>

            <span className="w-[1px] h-4 bg-white/[0.12]" aria-hidden="true" />

            {/* Language Switcher */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen((prev) => !prev)}
                className="flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider uppercase text-white/70 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/[0.05] transition-all cursor-pointer"
                aria-expanded={langDropdownOpen}
                aria-label="Select language"
              >
                <span>{currentLang.flag}</span>
                <span>{currentLang.code.toUpperCase()}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-white/50 transition-transform duration-200 ${
                    langDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-32 rounded-xl bg-[#0E1015]/95 border border-white/[0.12] shadow-[0_20px_40px_rgba(0,0,0,0.85)] py-1 z-50 overflow-hidden backdrop-blur-2xl">
                  {languages.map((lang) => (
                    <Link
                      key={lang.code}
                      href={`/${lang.code}`}
                      onClick={() => setLangDropdownOpen(false)}
                      className={`flex items-center justify-between w-full px-3.5 py-2 text-xs font-sans font-medium no-underline transition-colors ${
                        locale === lang.code
                          ? "text-white bg-white/[0.08]"
                          : "text-white/60 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm leading-none">{lang.flag}</span>
                        <span>{lang.name}</span>
                      </div>
                      {locale === lang.code && (
                        <Check className="w-3.5 h-3.5 text-white" />
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* CV Download CTA */}
            <a
              href={
                locale === "fr"
                  ? "/assets/inefable_koumba_cv_french.pdf"
                  : "/assets/Inefable_Koumba_CV.pdf"
              }
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider uppercase bg-[#F4F4F6] text-[#08090B] hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.25)] px-4 py-2 rounded-lg no-underline transition-all duration-200"
            >
              <Download className="w-3.5 h-3.5 text-[#08090B]" />
              <span>{dict.resume}</span>
            </a>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-2 md:hidden">
            {/* Mobile Language Toggle */}
            <Link
              href={locale === "fr" ? "/en" : "/fr"}
              className="font-mono text-xs font-bold uppercase text-white/75 px-2.5 py-1 rounded border border-white/[0.1] bg-white/[0.03]"
            >
              {locale === "fr" ? "🇬🇧 EN" : "🇫🇷 FR"}
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              id="mobile-toggle"
              className="w-9 h-9 rounded-lg bg-white/[0.05] border border-white/[0.1] text-white/80 cursor-pointer flex items-center justify-center hover:bg-white/[0.1] transition-colors"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={dict.toggle_menu}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Flyout Menu */}
        {menuOpen && (
          <div
            id="mobile-menu"
            className="md:hidden border-t border-white/[0.08] bg-[#08090B]/98 backdrop-blur-2xl px-6 py-6 flex flex-col gap-4 mt-3 shadow-[0_20px_40px_rgba(0,0,0,0.9)]"
          >
            {links.map((l) => {
              const isActive = activeSection === l.sectionId;
              return (
                <a
                  key={l.id}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className={`font-mono text-xs font-semibold tracking-wider uppercase py-2.5 transition-colors ${
                    isActive ? "text-white" : "text-white/60 hover:text-white"
                  }`}
                >
                  {l.label}
                </a>
              );
            })}
            <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
              <a
                href={
                  locale === "fr"
                    ? "/assets/inefable_koumba_cv_french.pdf"
                    : "/assets/Inefable_Koumba_CV.pdf"
                }
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider uppercase bg-white text-black px-4 py-2.5 rounded-lg w-full justify-center"
              >
                <Download className="w-3.5 h-3.5 text-black" />
                <span>{dict.resume}</span>
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
