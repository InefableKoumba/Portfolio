"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Dictionary } from "@/app/[lang]/dictionaries";

gsap.registerPlugin(ScrollTrigger);

type Entry = {
  kind: "work" | "school";
  period: string;
  title: string;
  sub: string;
  detail: string;
  ongoing: boolean;
};

const isOngoing = (period: string) => /present|présent|en cours|current/i.test(period);

/** Round ink seal with the certificate name running around the ring. */
function Seal({ name, issuer, id }: { name: string; issuer: string; id: string }) {
  const short = issuer.split(" ")[0];
  const ring = name.length > 58 ? `${name.slice(0, 56)}…` : name;
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label={`${name} — ${issuer}`}>
      <defs>
        <path id={id} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
      </defs>
      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="100" cy="100" r="64" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text fontFamily="var(--font-mono)" fontSize="9.6" letterSpacing="1.2" fill="currentColor" style={{ textTransform: "uppercase" }}>
        <textPath href={`#${id}`} startOffset="0">
          {ring.toUpperCase()} ·
        </textPath>
      </text>
      <text x="100" y="98" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="36" fill="currentColor">
        {short.toUpperCase()}
      </text>
      <text x="100" y="122" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="2" fill="currentColor">
        {issuer.toUpperCase()}
      </text>
    </svg>
  );
}

export default function Ledger({
  about,
  ui,
  spoken,
}: {
  about: Dictionary["about"];
  ui: Dictionary["ledger"];
  spoken: string[];
}) {
  const ref = useRef<HTMLDivElement>(null);

  const entries: Entry[] = [
    ...about.experience.map((e) => ({
      kind: "work" as const,
      period: e.period,
      title: e.company,
      sub: e.role,
      detail: e.desc,
      ongoing: isOngoing(e.period),
    })),
    ...about.education.map((e) => ({
      kind: "school" as const,
      period: e.period,
      title: e.school,
      sub: `${e.degree} · ${e.location}`,
      detail: "",
      ongoing: isOngoing(e.period),
    })),
  ];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 82%", once: true } });
        tl.from(row.querySelector("[data-rule]"), { scaleX: 0, transformOrigin: "left", duration: 0.8, ease: "power3.inOut" })
          .from(row.querySelectorAll("[data-ink]"), { clipPath: "inset(0 100% 0 0)", duration: 0.6, stagger: 0.08, ease: "steps(12)" }, 0.15)
          .fromTo(
            row.querySelector("[data-stamp]"),
            { scale: 2.2, opacity: 0, rotate: -24, filter: "blur(3px)" },
            { scale: 1, opacity: 1, rotate: Number(row.dataset.rot), filter: "blur(0px)", duration: 0.38, ease: "back.out(2.6)" },
            0.55
          );
      });
      gsap.from("[data-margin]", {
        scaleY: 0,
        transformOrigin: "top",
        ease: "none",
        scrollTrigger: { trigger: "[data-book]", start: "top 80%", end: "bottom 70%", scrub: 0.5 },
      });
      gsap.from("[data-seal]", {
        scale: 1.8,
        rotate: (i: number) => (i % 2 ? 30 : -30),
        opacity: 0,
        duration: 0.42,
        stagger: 0.16,
        ease: "back.out(2.4)",
        scrollTrigger: { trigger: "[data-seals]", start: "top 80%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref}>
      <div data-book className="relative mt-14 overflow-hidden rounded-[2px] bg-paper-2 text-print shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)]">
        <div aria-hidden="true" className="ruled absolute inset-0" />
        <div data-margin aria-hidden="true" className="absolute inset-y-0 left-[18px] w-[2px] bg-thermal/60 md:left-[188px]" />
        <div className="relative hidden grid-cols-[188px_1.2fr_1.3fr_170px] border-b-2 border-print/70 t-label text-print-soft md:grid">
          <span className="px-6 py-4">{ui.date}</span>
          <span className="px-6 py-4">{ui.entry}</span>
          <span className="px-6 py-4">{ui.detail}</span>
          <span className="px-6 py-4" />
        </div>
        <ol className="relative">
          {entries.map((e, i) => (
            <li
              key={`${e.title}-${i}`}
              data-row
              data-rot={(i % 2 ? 7 : -9) + (i % 3)}
              className="relative grid gap-2 py-6 pl-10 pr-5 md:grid-cols-[188px_1.2fr_1.3fr_170px] md:gap-0 md:py-7 md:pl-0 md:pr-0"
            >
              <span data-rule aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-print/25" />
              <p data-ink className="t-label text-print-soft md:px-6 md:pt-1.5">
                {e.period}
              </p>
              <div data-ink className="md:px-6">
                <p className="t-label mb-1 text-thermal">{e.kind === "work" ? ui.kind_work : ui.kind_school}</p>
                <h3 className="t-display text-[clamp(28px,3vw,40px)] leading-[0.95]">{e.title}</h3>
                <p className="mt-1.5 text-[14px] font-medium text-print-soft">{e.sub}</p>
              </div>
              <p data-ink className="text-[15px] leading-relaxed md:px-6 md:pt-1">
                {e.detail}
              </p>
              <div className="flex items-start md:justify-center md:px-4 md:pt-1">
                <span
                  data-stamp
                  className={`inline-block rounded-[4px] border-[2.5px] px-3 py-1.5 text-center t-label text-[11px] leading-tight mix-blend-multiply ${
                    e.ongoing ? "border-ok text-ok" : "border-thermal text-thermal"
                  }`}
                  style={{ transform: `rotate(${(i % 2 ? 7 : -9) + (i % 3)}deg)` }}
                >
                  {e.ongoing ? ui.ongoing : ui.closed}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-20 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <h3 className="t-label text-muted">
            <span className="text-momo">·</span> {ui.certs_title}
          </h3>
          <ul data-seals className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {about.certifications.map((c, i) => (
              <li
                key={c.name}
                data-seal
                className={`aspect-square ${i % 2 ? "text-momo" : "text-paper"} ${i % 2 ? "rotate-[6deg]" : "-rotate-[5deg]"}`}
              >
                <Seal name={c.name} issuer={c.issuer} id={`seal-${i}`} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="t-label text-muted">
            <span className="text-momo">·</span> {ui.spoken_title}
          </h3>
          <ul className="mt-8 border-t border-line">
            {spoken.map((s) => {
              const [lang, level] = s.split(" — ");
              return (
                <li key={s} className="flex items-baseline justify-between gap-4 border-b border-line py-4">
                  <span className="t-display text-[32px] text-fg">{lang}</span>
                  <span className="t-label text-subtle">{level}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
