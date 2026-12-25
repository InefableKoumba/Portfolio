"use client";

import Link from "next/link";
import type { Locale } from "@/app/[lang]/dictionaries";

function FlagFR({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      <rect width="8" height="16" fill="#002395" />
      <rect x="8" width="8" height="16" fill="#FFFFFF" />
      <rect x="16" width="8" height="16" fill="#ED2939" />
    </svg>
  );
}

function FlagEN({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.8" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.8" />
    </svg>
  );
}

const OPTIONS: { code: Locale; label: string; Flag: typeof FlagFR }[] = [
  { code: "fr", label: "Français", Flag: FlagFR },
  { code: "en", label: "English", Flag: FlagEN },
];

export default function LanguageToggle({
  locale,
  pathname,
  ariaLabel,
  onPaper = false,
}: {
  locale: Locale;
  pathname: string;
  ariaLabel: string;
  onPaper?: boolean;
}) {
  const hrefFor = (target: Locale) => pathname.replace(/^\/(en|fr)(?=\/|$)/, `/${target}`);

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex h-9 items-center gap-0.5 rounded-[3px] border p-0.5 ${
        onPaper ? "border-print/30 bg-paper-2" : "border-line-strong bg-ink-2/70"
      }`}
    >
      {OPTIONS.map(({ code, label, Flag }) => {
        const active = code === locale;
        const flagCls = `h-3.5 w-5 rounded-[1px] object-cover transition-[filter,opacity] duration-200 ${
          active ? "grayscale-0 opacity-100" : "grayscale opacity-45 group-hover:grayscale-0 group-hover:opacity-100"
        }`;

        if (active) {
          return (
            <span
              key={code}
              aria-current="true"
              title={label}
              className={`inline-flex h-7 items-center justify-center rounded-[2px] px-1.5 ${
                onPaper ? "bg-paper ring-1 ring-print/20" : "bg-ink ring-1 ring-momo/60"
              }`}
            >
              <Flag className={flagCls} />
              <span className="sr-only">{label}</span>
            </span>
          );
        }

        return (
          <Link
            key={code}
            href={hrefFor(code)}
            hrefLang={code}
            aria-label={label}
            title={label}
            className="group inline-flex h-7 items-center justify-center rounded-[2px] px-1.5 transition-colors hover:bg-fg/5"
          >
            <Flag className={flagCls} />
          </Link>
        );
      })}
    </div>
  );
}
