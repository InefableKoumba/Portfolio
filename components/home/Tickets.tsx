"use client";

import Link from "next/link";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import Barcode from "@/components/ui/Barcode";
import Reveal from "@/components/ui/Reveal";

gsap.registerPlugin(Flip);

export type TicketItem = {
  id: string;
  name: string;
  platforms: string[];
  description: string;
  link: string;
  image: string;
  stack: string[];
};

const PLATFORMS = ["Web", "Android", "iOS"] as const;

export default function Tickets({
  items,
  ui,
  work,
  locale,
}: {
  items: TicketItem[];
  ui: Dictionary["work_ui"];
  work: Dictionary["work"];
  locale: Locale;
}) {
  const [filter, setFilter] = useState<string>("all");
  const listRef = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  const choose = (f: string) => {
    if (f === filter) return;
    if (listRef.current) flipState.current = Flip.getState(listRef.current.querySelectorAll("[data-ticket]"));
    setFilter(f);
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Flip.from(state, {
      duration: reduce ? 0 : 0.7,
      ease: "power3.inOut",
      absolute: true,
      stagger: 0.03,
      onEnter: (els) =>
        gsap.fromTo(els, { y: -60, rotate: -3, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: reduce ? 0 : 0.9, ease: "elastic.out(1,0.6)" }),
      onLeave: (els) => gsap.to(els, { y: 40, opacity: 0, duration: reduce ? 0 : 0.3, ease: "power2.in" }),
    });
  }, [filter]);

  const count = (p: string) => (p === "all" ? items.length : items.filter((i) => i.platforms.includes(p)).length);
  const visible = (i: TicketItem) => filter === "all" || i.platforms.includes(filter);
  const shown = count(filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={ui.filter_label} className="flex flex-wrap gap-1.5 sm:gap-2">
          {["all", ...PLATFORMS].map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={filter === p}
              onClick={() => choose(p)}
              className="sweep group flex h-14 min-w-[74px] flex-col sm:min-w-[84px] items-start justify-between rounded-[4px] border border-line-strong bg-ink-2 px-3 py-2 text-left shadow-[inset_0_-3px_0_rgb(0_0_0/0.5)] transition-[color,transform] active:translate-y-[2px] aria-pressed:text-ink"
            >
              <span className="t-label text-[10px] opacity-60">{String(count(p)).padStart(2, "0")}</span>
              <span className="t-label text-[12px]">{p === "all" ? ui.all : p}</span>
            </button>
          ))}
        </div>
        <p className="t-label text-subtle" aria-live="polite">
          {String(shown).padStart(2, "0")} / {String(items.length).padStart(2, "0")} {ui.shown}
        </p>
      </div>

      <ul ref={listRef} className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-2 md:gap-y-20">
        {items.map((item, idx) => {
          const caseStudy = `/${locale}/projects/${item.id}`;
          const tilt = idx % 2 === 0 ? "md:-rotate-[0.6deg]" : "md:rotate-[0.7deg] md:translate-y-24";
          return (
            <li key={item.id} data-ticket data-flip-id={item.id} hidden={!visible(item)} className={tilt}>
              <Reveal variant="drop" start="top 92%">
                <article className="group paper tear-tb relative px-5 pt-8 pb-9 transition-transform duration-500 ease-[var(--ease-paper)] hover:-translate-y-2 hover:rotate-0 md:px-8" style={{ ["--tooth" as string]: "12px" }}>
                  <header className="flex items-start justify-between gap-4">
                    <div className="t-label text-print-soft">
                      <p>
                        {ui.ticket} <span className="text-thermal">N° {String(idx + 1).padStart(2, "0")}</span>
                      </p>
                      <p className="mt-1 text-print">{item.platforms.join(" · ")}</p>
                    </div>
                    <Barcode value={item.id.slice(0, 10)} height={26} unit={1.4} className="text-print" showValue={false} />
                  </header>
                  <div className="perf mt-5 text-print/40" />

                  <h3 className="t-display mt-5 text-[clamp(30px,3.4vw,48px)] text-print">
                    <Link href={caseStudy} className="transition-colors hover:text-thermal">
                      {item.name}
                    </Link>
                  </h3>

                  <Link
                    href={caseStudy}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative mt-5 block aspect-[16/10] overflow-hidden rounded-[2px] bg-paper-2"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 92vw, 600px"
                        className="object-cover object-top mix-blend-multiply grayscale contrast-[1.15] transition-[filter,transform] duration-700 ease-[var(--ease-paper)] group-hover:scale-[1.03] group-hover:grayscale-0 group-hover:mix-blend-normal"
                      />
                    ) : (
                      <div className="dot-matrix flex h-full w-full flex-col justify-between border border-print/15 bg-paper-2 p-5 text-print">
                        <div className="flex items-center justify-between t-label text-print-soft">
                          <span>{item.platforms.join(" · ")}</span>
                          <span className="text-thermal">LIVE</span>
                        </div>
                        <div>
                          <p className="t-display text-[clamp(28px,3.2vw,44px)] text-print">{item.name}</p>
                          {item.link && (
                            <p className="mt-1 font-mono text-[12px] text-print-soft">
                              {item.link.replace(/^https?:\/\//, "")}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </Link>

                  <p className="mt-5 text-[15px] leading-relaxed text-print">{item.description}</p>
                  {item.stack.length > 0 && (
                    <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.1em] text-print-soft">
                      {ui.stack} — {item.stack.join(" · ")}
                    </p>
                  )}

                  <div className="perf mt-6 text-print/40" />
                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <Link
                      href={caseStudy}
                      className="sweep inline-flex h-10 items-center gap-2 rounded-[3px] bg-print px-4 t-label text-paper"
                      style={{ ["--sweep" as string]: "var(--color-thermal)" }}
                    >
                      {work.case_study} <span aria-hidden="true">→</span>
                    </Link>
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="t-label text-print underline decoration-print/30 underline-offset-4 transition-colors hover:text-thermal hover:decoration-thermal"
                      >
                        {work.visit} ↗
                      </a>
                    )}
                  </div>
                </article>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
