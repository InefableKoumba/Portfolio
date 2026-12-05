"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionHeading from "@/components/ui/SectionHeading";

gsap.registerPlugin(ScrollTrigger);

// Proper names that print in thermal red once heated.
const KEY = /^(FRANZER|OÜ|Mobile|Money|E-Connect|Metrologix|SAS|ESGAE|Brigham|Young|University|Idaho|Brazzaville|Luxembourg)/;

/**
 * Thermal paper develops where it's heated: each word darkens from a ghost tint to ink as it
 * passes the print line (scroll-scrubbed).
 */
export default function Statement({
  n,
  label,
  paragraphs,
}: {
  n: string;
  label: string;
  paragraphs: string[];
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>("[data-w]");
      gsap.set(words, { color: "var(--color-paper-ghost)" });
      gsap.to(words, {
        color: (_i: number, w: HTMLElement) => (w.dataset.k ? "var(--color-thermal)" : "var(--color-print)"),
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: "[data-text]", start: "top 78%", end: "bottom 55%", scrub: 0.6 },
      });
      // the print head line follows the reading position
      gsap.fromTo(
        "[data-head]",
        { top: "0%" },
        {
          top: "100%",
          ease: "none",
          scrollTrigger: { trigger: "[data-text]", start: "top 78%", end: "bottom 55%", scrub: 0.6 },
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" aria-label={label} className="relative px-3 pt-16 pb-20 md:px-10 md:pt-20 md:pb-28">
      <div ref={ref} className="paper tear-tb relative mx-auto max-w-[1080px] px-6 py-16 md:px-16 md:py-24" style={{ ["--tooth" as string]: "16px" }}>
        <SectionHeading n={n} label={label} tone="paper" />
        <div data-text className="relative mt-10 md:mt-14">
          <div
            data-head
            aria-hidden="true"
            className="pointer-events-none absolute -left-6 -right-6 h-px bg-thermal/50 md:-left-16 md:-right-16"
          />
          {paragraphs.map((p, pi) => (
            <div key={pi} className="grid gap-3 border-t border-print/10 py-6 md:grid-cols-[96px_1fr] md:gap-8 md:py-8">
              <p className="t-label pt-2 text-print-soft">L{String(pi + 1).padStart(2, "0")}</p>
              <p className="text-[clamp(21px,2.5vw,34px)] font-medium leading-[1.3] tracking-[-0.01em] text-print">
                {p.split(" ").map((w, wi) => {
                  const [, core, punct] = w.match(/^(.*?)([.,;:!?)]*)$/) ?? [w, w, ""];
                  const key = KEY.test(core);
                  return (
                    <span key={wi}>
                      <span data-w data-k={key ? "1" : undefined}>{core}</span>
                      {punct && <span data-w>{punct}</span>}{" "}
                    </span>
                  );
                })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
