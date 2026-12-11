import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import Reveal from "@/components/ui/Reveal";
import Link from "next/link";

const ABBR: Record<string, string> = { Web: "WEB", Android: "AND", iOS: "IOS" };

export default function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const h = dict.hero;
  const p = h.panel;
  const [first, ...rest] = PROFILE.name.split(" ");
  const projects = dict.work.projects;

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="dot-matrix absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_20%,black,transparent_70%)]" />
      <div className="relative mx-auto grid max-w-[1440px] lg:min-h-[100svh] lg:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col justify-end px-5 pt-28 pb-10 md:px-10 lg:pt-32 lg:pb-20">
          <Reveal variant="slide" className="flex items-center gap-3 t-label text-muted">
            <span className="inline-block h-2 w-2 rounded-full bg-ok shadow-[0_0_0_4px_rgb(52_179_108/0.18)]" />
            {h.location}
          </Reveal>

          <h1 id="hero-title" className="t-display mt-6 text-[clamp(84px,14.5vw,212px)] leading-[0.8] text-fg">
            <span className="block overflow-hidden -mt-[0.16em] pt-[0.16em] pb-[0.04em]">
              <Reveal as="span" variant="rise" className="block">
                {first}
              </Reveal>
            </span>
            <span className="block overflow-hidden -mt-[0.16em] pt-[0.16em] pb-[0.04em]">
              <Reveal as="span" variant="rise" delay={0.08} className="block">
                {rest.join(" ")}
                <span className="text-thermal">.</span>
              </Reveal>
            </span>
            <span className="mt-3 block overflow-hidden pt-[0.18em] text-[clamp(34px,4.6vw,68px)] leading-[0.95]">
              <Reveal as="span" variant="rise" delay={0.16} className="block">
                {h.title_a} <span className="t-em text-momo">{h.title_em}</span>
              </Reveal>
            </span>
          </h1>

          <Reveal variant="print" delay={0.2} className="mt-8 max-w-[560px]">
            <p className="text-[17px] leading-relaxed text-muted md:text-lg">{h.intro}</p>
          </Reveal>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="sweep inline-flex h-12 items-center gap-3 rounded-[3px] bg-paper px-6 t-label text-[12px] text-print transition-colors"
              style={{ ["--sweep" as string]: "var(--color-momo)" }}
            >
              {h.cta_work} <span aria-hidden="true">↓</span>
            </a>
            <a
              href="#contact"
              className="sweep inline-flex h-12 items-center gap-3 rounded-[3px] border border-line-strong px-6 t-label text-[12px] text-fg transition-colors hover:text-ink"
            >
              {h.cta_contact} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="flex items-end px-5 pb-16 md:px-10 lg:pt-32 lg:pb-20">
          <Reveal variant="print" delay={0.25} className="w-full">
            <div className="border border-line-strong">
              <div className="flex items-center justify-between border-b border-line px-5 py-4 t-label text-subtle">
                <span>{p.title}</span>
                <span>{String(projects.length).padStart(2, "0")}</span>
              </div>
              <ul>
                {projects.map((pr) => (
                  <li key={pr.id} className="border-b border-line last:border-b-0">
                    <Link
                      href={`/${locale}/projects/${pr.id}`}
                      className="group flex items-baseline justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-fg/[0.03]"
                    >
                      <span className="text-fg transition-colors group-hover:text-momo">{pr.name}</span>
                      <span className="t-label shrink-0 text-subtle">
                        {pr.platforms.map((x) => ABBR[x] ?? x.toUpperCase()).join(" / ")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-3 border-t border-line-strong px-5 py-4 t-label text-muted">
                <span className="inline-block h-2 w-2 rounded-full bg-ok" />
                {p.available}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
