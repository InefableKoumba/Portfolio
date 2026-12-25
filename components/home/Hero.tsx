import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import Reveal from "@/components/ui/Reveal";
import Image from "next/image";
import Link from "next/link";

const ABBR: Record<string, string> = { Web: "WEB", Android: "AND", iOS: "IOS" };

export default function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const h = dict.hero;
  const p = h.panel;
  const [first, ...rest] = PROFILE.name.split(" ");
  const projects = dict.work.projects;

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-matrix absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_20%,black,transparent_70%)]"
      />
      <div className="relative mx-auto grid max-w-[1440px] gap-10 lg:min-h-[92svh] lg:grid-cols-[1.15fr_0.95fr] lg:items-end">
        <div className="flex flex-col justify-end px-5 pt-28 pb-6 md:px-10 lg:pt-32 lg:pb-16">
          <h1 id="hero-title" className="t-display text-[clamp(48px,7.5vw,108px)] leading-[0.86] text-fg">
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
            <span className="mt-3 block overflow-hidden pt-[0.18em] text-[clamp(24px,3.2vw,44px)] leading-[0.98]">
              <Reveal as="span" variant="rise" delay={0.16} className="block">
                {h.title_a} <span className="t-em text-momo">{h.title_em}</span>
              </Reveal>
            </span>
          </h1>

          <Reveal variant="print" delay={0.2} className="mt-6 max-w-[540px]">
            <p className="text-[16px] leading-relaxed text-muted md:text-[17px]">{h.intro}</p>
          </Reveal>

          <div className="mt-8 flex flex-wrap items-center gap-3">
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

        <div className="flex flex-col justify-end px-5 pb-14 md:px-10 lg:pt-28 lg:pb-16">
          <Reveal variant="print" delay={0.18} className="w-full">
            <div className="border border-line-strong bg-ink-2/70">
              {/* Portrait frame */}
              <div className="relative aspect-[1312/1199] w-full overflow-hidden border-b border-line bg-ink-3">
                <Image
                  src="/me.png"
                  alt={PROFILE.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/80 to-transparent" />
                <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between t-label text-fg">
                  <span>{PROFILE.name}</span>
                  <span className="text-momo">{String(projects.length).padStart(2, "0")} {p.title}</span>
                </div>
              </div>

              {/* Compact shipped index */}
              <ul className="grid sm:grid-cols-2">
                {projects.slice(0, 4).map((pr) => (
                  <li key={pr.id} className="border-b border-line sm:odd:border-r">
                    <Link
                      href={`/${locale}/projects/${pr.id}`}
                      className="group flex items-baseline justify-between gap-3 px-4 py-2.5 text-[14px] transition-colors hover:bg-fg/[0.04]"
                    >
                      <span className="truncate text-fg transition-colors group-hover:text-momo">{pr.name}</span>
                      <span className="t-label shrink-0 text-[10px] text-subtle">
                        {pr.platforms.map((x) => ABBR[x] ?? x.toUpperCase()).join("/")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-3 px-4 py-3 t-label text-muted">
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
