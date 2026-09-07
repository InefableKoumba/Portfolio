"use client";

import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { FaLinkedin, FaGithub, FaFacebook, FaXTwitter } from "react-icons/fa6";

type FooterDict = Dictionary["footer"];

interface FooterProps {
  dict: FooterDict;
  locale: "en" | "fr";
}

export default function Footer({ dict, locale }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full py-16 border-t border-white/[0.08] bg-[#08090B]">
      <div className="flex justify-between items-center px-[clamp(24px,6vw,80px)] max-w-[1440px] mx-auto flex-col md:flex-row gap-8">
        <div className="flex flex-col gap-2.5 items-center md:items-start">
          <Link
            href={`/${locale}#hero`}
            className="group flex items-center gap-2.5 font-sans text-base font-bold text-white no-underline"
          >
            <span className="w-7 h-7 rounded-lg bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-xs font-mono font-bold text-white group-hover:border-white/30 transition-all">
              IK
            </span>
            <span>Inefable Koumba</span>
          </Link>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="font-mono text-[11px] font-medium tracking-wider uppercase text-white/40 m-0">
              {dict.copyright}
            </p>
            <span className="hidden sm:inline text-white/20 text-xs">·</span>
            <Link
              href={`/${locale}/legal`}
              className="font-mono text-[11px] font-medium tracking-wider uppercase text-white/40 hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              {dict.legal || (locale === "fr" ? "Mentions Légales & Confidentialité" : "Legal & Privacy Hub")}
            </Link>
          </div>

        </div>

        <div className="flex gap-3 items-center">
          <a
            href="https://www.linkedin.com/in/inefablekoumba"
            target="_blank"
            rel="noopener"
            aria-label="LinkedIn"
            title="LinkedIn"
            className="w-9 h-9 rounded-lg border border-white/[0.08] bg-white/[0.02] flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all duration-200"
          >
            <FaLinkedin className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://github.com/InefableKoumba"
            target="_blank"
            rel="noopener"
            aria-label="GitHub"
            title="GitHub"
            className="w-9 h-9 rounded-lg border border-white/[0.08] bg-white/[0.02] flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all duration-200"
          >
            <FaGithub className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://facebook.com/inefablekoumba"
            target="_blank"
            rel="noopener"
            aria-label="Facebook"
            title="Facebook"
            className="w-9 h-9 rounded-lg border border-white/[0.08] bg-white/[0.02] flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all duration-200"
          >
            <FaFacebook className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://x.com/inefable027"
            target="_blank"
            rel="noopener"
            aria-label="Twitter / X"
            title="Twitter / X"
            className="w-9 h-9 rounded-lg border border-white/[0.08] bg-white/[0.02] flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 hover:bg-white/[0.08] transition-all duration-200"
          >
            <FaXTwitter className="w-3.5 h-3.5" />
          </a>
        </div>

        <div>
          <button
            onClick={scrollToTop}
            className="bg-transparent border-none cursor-pointer inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-widest uppercase text-white/40 hover:text-white transition-colors p-0"
          >
            {dict.back_to_top}
            <span className="material-symbols-outlined text-[16px]">north</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
