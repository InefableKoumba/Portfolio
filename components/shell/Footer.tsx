import Link from "next/link";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import Barcode from "@/components/ui/Barcode";

/** The bottom of the receipt: torn edge, thanks line, itemised links, barcode. */
export default function Footer({
  dict,
  ui,
  locale,
}: {
  dict: Dictionary["footer"];
  ui: Dictionary["footer_ui"];
  locale: Locale;
}) {
  const rows = [
    ...PROFILE.socials.map((s) => ({ label: s.label, href: s.href, external: true })),
    { label: PROFILE.email, href: `mailto:${PROFILE.email}`, external: false },
  ];

  return (
    <footer data-shell className="relative mt-24">
      <div className="paper tear-t pt-16" style={{ ["--tooth" as string]: "18px" }}>
        <div className="mx-auto max-w-[1440px] px-5 pb-10 md:px-10">
          <div className="grid gap-12 md:grid-cols-[1.3fr_1fr] md:items-end">
            <div>
              <p className="t-label text-print-soft">{ui.keep}</p>
              <p className="t-display mt-4 text-[clamp(48px,9vw,140px)] text-print">
                {ui.thanks.split(" ").slice(0, -1).join(" ")}{" "}
                <span className="t-em text-thermal">{ui.thanks.split(" ").slice(-1)}</span>
              </p>
            </div>
            <ul className="font-mono text-[13px] text-print">
              {rows.map((r) => (
                <li key={r.href}>
                  <a
                    href={r.href}
                    {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-baseline gap-3 py-1.5"
                  >
                    <span className="uppercase tracking-[0.12em] transition-colors group-hover:text-thermal">{r.label}</span>
                    <span aria-hidden="true" className="perf flex-1 translate-y-[-3px] text-print/40" />
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                      {r.external ? "↗" : "→"}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-14 h-px bg-print/20" />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6 t-label text-print-soft">
            <Barcode value={`IK-${locale.toUpperCase()}-2026`} height={34} unit={2} className="text-print" />
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              <span>{dict.copyright}</span>
              <Link href={`/${locale}/plan`} className="transition-colors hover:text-thermal">
                {ui.plan}
              </Link>
              <Link href={`/${locale}/legal`} className="transition-colors hover:text-thermal">
                {dict.legal}
              </Link>
              <a href="#top" className="transition-colors hover:text-thermal">
                {dict.back_to_top} ↑
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
