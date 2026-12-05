import Link from "next/link";
import type { ReactNode } from "react";
import SectionHeading from "./SectionHeading";

/** Top of an inner page: back link, numbered label, display title, optional lead and extras. */
export default function PageHero({
  n,
  label,
  titleA,
  titleEm,
  lead,
  back,
  children,
}: {
  n: string;
  label: string;
  titleA?: string;
  titleEm?: string;
  lead?: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden">
      <div aria-hidden="true" className="dot-matrix absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="relative mx-auto max-w-[1440px] px-5 pt-28 pb-14 md:px-10 md:pt-36 md:pb-20">
        {back && (
          <Link
            href={back.href}
            className="group mb-10 inline-flex items-center gap-2 t-label text-muted transition-colors hover:text-momo"
          >
            <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">
              ←
            </span>
            {back.label}
          </Link>
        )}
        <SectionHeading as="h1" n={n} label={label} titleA={titleA} titleEm={titleEm} />
        {lead && <p className="mt-8 max-w-[760px] text-[clamp(18px,1.6vw,22px)] leading-relaxed text-muted">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
