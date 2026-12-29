"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/app/[lang]/dictionaries";

function Flag({ locale, className }: { locale: Locale; className: string }) {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" className={`shrink-0 rounded-[2px] ${className}`}>
      {locale === "fr" ? (
        <>
          <rect width="6" height="12" fill="#002395" />
          <rect x="6" width="6" height="12" fill="#FFFFFF" />
          <rect x="12" width="6" height="12" fill="#ED2939" />
        </>
      ) : (
        <>
          <rect width="18" height="12" fill="#012169" />
          <path d="M0 0L18 12M18 0L0 12" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M0 0L18 12M18 0L0 12" stroke="#C8102E" strokeWidth="1.1" />
          <path d="M9 0V12M0 6H18" stroke="#FFFFFF" strokeWidth="3.6" />
          <path d="M9 0V12M0 6H18" stroke="#C8102E" strokeWidth="2" />
        </>
      )}
      <rect x="0.25" y="0.25" width="17.5" height="11.5" rx="1.5" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.5" />
    </svg>
  );
}

const OPTIONS: { code: Locale; short: string; name: string }[] = [
  { code: "en", short: "EN", name: "English" },
  { code: "fr", short: "FR", name: "Français" },
];

/** Switches language and stays on the same page. */
export default function LanguageToggle({ locale, label, full = false }: { locale: Locale; label: string; full?: boolean }) {
  const pathname = usePathname() ?? `/${locale}`;
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-control border border-edge bg-sheet p-0.5">
      {OPTIONS.map((o) => {
        const current = o.code === locale;
        return (
          <Link
            key={o.code}
            href={pathname.replace(/^\/(en|fr)(?=\/|$)/, `/${o.code}`)}
            hrefLang={o.code}
            lang={o.code}
            aria-current={current ? "true" : undefined}
            aria-label={o.name}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[6px] t-label whitespace-nowrap ${full ? "px-3" : "px-2"} ${
              current ? "bg-carbon text-on-carbon" : "text-subtle hover:bg-copy/40 hover:text-ink"
            }`}
          >
            <Flag locale={o.code} className={full ? "" : "hidden sm:block"} />
            {full ? o.name : o.short}
          </Link>
        );
      })}
    </div>
  );
}
