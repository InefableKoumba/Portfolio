"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SevenSeg from "@/components/ui/SevenSeg";
import Reveal from "@/components/ui/Reveal";
import Barcode from "@/components/ui/Barcode";

type Copy = { label: string; title_a: string; title_em: string; body: string; back: string; code: string };

/** A declined transaction slip. Locale comes from the URL, since not-found pages get no params. */
export default function NotFoundView({ copy }: { copy: { en: Copy; fr: Copy } }) {
  const pathname = usePathname() ?? "/";
  const locale = pathname.startsWith("/en") ? "en" : "fr";
  const c = copy[locale];

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5 pt-28 pb-16">
      <div aria-hidden="true" className="dot-matrix absolute inset-0" />
      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center gap-[2vw] text-thermal opacity-[0.12]">
        {["4", "0", "4"].map((d, i) => (
          <SevenSeg key={i} char={d} className="h-[56vh] w-auto" />
        ))}
      </div>

      <Reveal variant="drop" className="paper tear-tb relative w-full max-w-[440px] px-8 pt-12 pb-12 text-center" style={{ ["--tooth" as string]: "14px" }}>
        <p className="t-label text-print-soft">{c.label}</p>
        <div className="perf mt-5 text-print/40" />
        <h1 className="t-display mt-6 text-[clamp(56px,14vw,84px)] text-print">
          {c.title_a}
          <br />
          <span className="t-em text-thermal">{c.title_em}</span>
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed text-print-soft">{c.body}</p>

        <dl className="mt-6 space-y-1 text-left font-mono text-[12px] uppercase text-print">
          <div className="flex gap-3">
            <dt>{c.code}</dt>
            <span aria-hidden="true" className="perf flex-1 translate-y-[7px] text-print/30" />
            <dd>404</dd>
          </div>
          <div className="flex gap-3">
            <dt>URL</dt>
            <span aria-hidden="true" className="perf flex-1 translate-y-[7px] text-print/30" />
            <dd className="max-w-[60%] truncate normal-case">{pathname}</dd>
          </div>
        </dl>

        <Reveal variant="stamp" delay={0.5} className="pointer-events-none absolute bottom-24 right-5 rotate-[-12deg] rounded-[4px] border-[3px] border-thermal px-3 py-1 t-label text-[13px] text-thermal mix-blend-multiply">
          ✕ 404
        </Reveal>

        <Link
          href={`/${locale}`}
          className="sweep mt-9 inline-flex h-12 items-center gap-3 rounded-[3px] bg-print px-6 t-label text-[12px] text-paper"
          style={{ ["--sweep" as string]: "var(--color-thermal)" }}
        >
          ← {c.back}
        </Link>
        <div className="mt-8 flex justify-center">
          <Barcode value="ERR-404" height={30} unit={1.6} className="text-print" />
        </div>
      </Reveal>
    </section>
  );
}
