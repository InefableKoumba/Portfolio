"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SevenSeg from "@/components/ui/SevenSeg";

gsap.registerPlugin(ScrollTrigger);

const LAPS = 2; // full turns each wheel makes before settling

/** One odometer wheel: a strip of 0–9 repeated, rolled to its digit. */
function Wheel({ digit }: { digit: number }) {
  const strip = Array.from({ length: (LAPS + 1) * 10 }, (_, i) => i % 10);
  return (
    <span className="relative block h-[1em] w-[0.6em] overflow-hidden">
      <span data-wheel data-digit={digit} className="absolute inset-x-0 top-0 flex flex-col" style={{ transform: `translateY(-${(LAPS * 10 + digit) * (100 / strip.length)}%)` }}>
        {strip.map((d, i) => (
          <SevenSeg key={i} char={String(d)} className="block h-[1em] w-[0.6em] shrink-0" />
        ))}
      </span>
    </span>
  );
}

export default function Pump({
  rows,
  note,
}: {
  rows: { label: string; value: number; digits: number; unit: string }[];
  note: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const wheels = gsap.utils.toArray<HTMLElement>("[data-wheel]");
      const total = (LAPS + 1) * 10;
      wheels.forEach((w, i) => {
        const d = Number(w.dataset.digit);
        gsap.fromTo(
          w,
          { y: 0, yPercent: 0 },
          {
            yPercent: -((LAPS * 10 + d) * 100) / total,
            duration: 2.2 + (i % 4) * 0.25,
            ease: "power3.inOut",
            scrollTrigger: { trigger: el, start: "top 70%", once: true },
          }
        );
      });
      gsap.from("[data-pump-row]", {
        opacity: 0.25,
        stagger: 0.12,
        duration: 0.08,
        repeat: 4, // even number of yoyos so the flicker ends lit
        yoyo: true,
        ease: "steps(1)",
        scrollTrigger: { trigger: el, start: "top 70%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="relative">
      <div className="rounded-[10px] bg-ink-3 p-3 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] ring-1 ring-line-strong md:p-5">
        <div className="flex items-center justify-between px-2 pb-3 t-label text-subtle">
          <span>IK · 01</span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-ok" />
          </span>
        </div>
        <dl className="grid gap-3">
          {rows.map((r) => {
            const chars = String(r.value).padStart(r.digits, "0").split("");
            return (
              <div key={r.label} data-pump-row className="grid grid-cols-[1fr_auto] items-center gap-4 rounded-[6px] bg-ink-2 px-4 py-3 ring-1 ring-black/60 md:px-5">
                <dt className="t-label text-[11px] text-paper md:text-[12px]">{r.label}</dt>
                <dd className="flex items-end gap-2">
                  <span className="sr-only">{r.value}</span>
                  <span
                    aria-hidden="true"
                    className="flex gap-[0.08em] rounded-[4px] bg-black px-3 py-2 text-[clamp(40px,5vw,64px)] leading-none text-momo shadow-[inset_0_2px_12px_rgb(0_0_0/0.9)] [filter:drop-shadow(0_0_6px_rgb(244_194_27/0.45))]"
                  >
                    {chars.map((c, i) => (
                      <Wheel key={i} digit={Number(c)} />
                    ))}
                  </span>
                  <span aria-hidden="true" className="w-12 pb-1 t-label text-[10px] text-subtle">
                    {r.unit}
                  </span>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
      <p className="mt-5 t-label text-subtle">* {note}</p>
    </div>
  );
}
