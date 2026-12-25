import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PROJECTS_DATA } from "../../../projects-data";
import { getDictionary, hasLocale, locales } from "../../../dictionaries";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/ui/Reveal";
import Barcode from "@/components/ui/Barcode";

export async function generateStaticParams() {
  const ids = Object.keys(PROJECTS_DATA);
  return locales.flatMap((lang) => ids.map((id) => ({ lang, id })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; id: string }> }): Promise<Metadata> {
  const { lang, id } = await params;
  const p = PROJECTS_DATA[id];
  if (!p || !hasLocale(lang)) return {};
  return { title: p.name, description: p.tagline[lang] };
}

/** One line of the receipt: label in the margin, content on the right. */
function Block({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-line py-14 md:grid-cols-[240px_1fr] md:gap-16 md:py-20">
      <h2 className="t-label flex items-start gap-3 text-muted">
        <span className="text-momo">{n}</span>
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default async function ProjectPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  const project = PROJECTS_DATA[id];
  if (!project) notFound();

  const dict = await getDictionary(lang);
  const t = dict.project;
  const ui = dict.project_ui;
  const list = dict.work.projects;
  const idx = list.findIndex((p) => p.id === id);
  const next = list[(idx + 1) % list.length] ?? list[0];

  const stack = (Object.keys(t.categories) as (keyof typeof t.categories)[])
    .map((key) => ({ label: t.categories[key], items: project.techStack[key] ?? [] }))
    .filter((row) => row.items.length > 0);
  const stackTotal = stack.reduce((a, r) => a + r.items.length, 0);

  const links = [
    project.links.live && { href: project.links.live, label: t.live },
    project.links.appStore && { href: project.links.appStore, label: "App Store" },
    project.links.playStore && { href: project.links.playStore, label: "Google Play" },
    project.links.github && { href: project.links.github, label: t.source },
  ].filter(Boolean) as { href: string; label: string }[];

  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <>
      <PageHero
        n={idx >= 0 ? `N° ${String(idx + 1).padStart(2, "0")}` : "N° —"}
        label={ui.label}
        titleA={project.name}
        lead={project.tagline[lang]}
        back={{ href: `/${lang}#work`, label: t.back }}
      >
        <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="t-label text-subtle">{dict.hero.panel.platforms}</p>
            <p className="t-display mt-2 text-[34px] text-fg">{project.platforms.join(" · ")}</p>
          </div>
          {links.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {links.map((l, i) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`sweep inline-flex h-12 items-center gap-3 rounded-[3px] px-6 t-label text-[12px] transition-colors ${
                    i === 0 ? "bg-paper text-print" : "border border-line-strong text-fg hover:text-ink"
                  }`}
                >
                  {l.label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </PageHero>

      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <Reveal variant="print" className="paper tear-tb relative p-3 md:p-6" style={{ ["--tooth" as string]: "16px" }}>
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-paper-2">
            {project.image ? (
              <Image
                src={project.image}
                alt={project.name}
                fill
                priority
                sizes="(max-width: 1440px) 100vw, 1360px"
                className="object-cover object-top"
              />
            ) : (
              <div className="dot-matrix flex h-full w-full flex-col justify-between border border-print/15 bg-paper-2 p-8 text-print md:p-14">
                <div className="flex items-center justify-between t-label text-print-soft">
                  <span>{project.tags.join(" · ")}</span>
                  <span className="text-thermal">{project.platforms.join(" / ")}</span>
                </div>
                <div>
                  <p className="t-display text-[clamp(40px,7vw,96px)] text-print">{project.name}</p>
                  {project.links.live && (
                    <p className="mt-3 font-mono text-[15px] text-print-soft">
                      {project.links.live.replace(/^https?:\/\//, "")}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between px-1 pt-4 t-label text-print-soft">
            <span>{project.name}</span>
            <Barcode value={project.id.slice(0, 12)} height={22} unit={1.3} showValue={false} className="text-print" />
          </div>
        </Reveal>

        <div className="mt-20">
          <Block n={num()} title={t.overview}>
            <Reveal variant="print">
              <p className="max-w-[860px] text-[clamp(20px,2.1vw,28px)] font-medium leading-[1.4] text-fg">{project.overview[lang]}</p>
            </Reveal>
          </Block>

          <Block n={num()} title={`${t.challenge} / ${t.solution}`}>
            <div className="grid gap-6 lg:grid-cols-2">
              <Reveal variant="drop" className="rounded-[4px] bg-ink-2 p-6 ring-1 ring-line md:p-8">
                <p className="t-label text-thermal">✕ {ui.before}</p>
                <p className="mt-4 text-lg leading-relaxed text-muted">{project.problem[lang]}</p>
              </Reveal>
              <Reveal variant="drop" delay={0.12} className="paper rounded-[4px] p-6 md:p-8">
                <p className="t-label text-ok">✓ {ui.after}</p>
                <p className="mt-4 text-lg leading-relaxed text-print">{project.solution[lang]}</p>
              </Reveal>
            </div>
          </Block>

          {project.metrics.length > 0 && (
            <Block n={num()} title={t.metrics}>
              <Reveal as="dl" variant="stamp" stagger={0.12} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {project.metrics.map((m) => (
                  <div key={m.label.en} className="flex flex-col rounded-[6px] bg-ink-3 p-4 ring-1 ring-line-strong">
                    <dt className="mb-3 t-label text-[10px] leading-relaxed text-muted">{m.label[lang]}</dt>
                    <dd className="mt-auto rounded-[4px] bg-black px-4 py-3 t-display text-[clamp(40px,4.4vw,60px)] text-momo shadow-[inset_0_2px_12px_rgb(0_0_0/0.9)] [filter:drop-shadow(0_0_6px_rgb(244_194_27/0.35))]">
                      {m.value}
                    </dd>
                  </div>
                ))}
              </Reveal>
              <p className="mt-5 t-label text-subtle">* {ui.results_note}</p>
            </Block>
          )}

          {project.architectureHighlights.length > 0 && (
            <Block n={num()} title={t.architecture}>
              <ol className="max-w-[900px]">
                {project.architectureHighlights.map((arch, i) => (
                  <Reveal as="li" variant="slide" key={arch.title.en} className="grid grid-cols-[64px_1fr] gap-4 border-b border-line py-6 first:pt-0">
                    <span className="t-display text-[44px] leading-none text-line-strong">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="text-[19px] font-medium text-fg">{arch.title[lang]}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-muted">{arch.description[lang]}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </Block>
          )}

          {project.features.length > 0 && (
            <Block n={num()} title={t.features}>
              <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
                {project.features.map((f) => (
                  <Reveal as="li" variant="print" key={f.title.en} className="border-t-2 border-momo pt-5">
                    <h3 className="t-display text-[28px] leading-[0.95] text-fg">{f.title[lang]}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted">{f.description[lang]}</p>
                    {f.tech && f.tech.length > 0 && (
                      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-subtle">{f.tech.join(" · ")}</p>
                    )}
                  </Reveal>
                ))}
              </ul>
            </Block>
          )}

          {stack.length > 0 && (
            <Block n={num()} title={t.stack}>
              <Reveal variant="print" className="paper tear-tb max-w-[760px] px-6 py-10 md:px-10" style={{ ["--tooth" as string]: "12px" }}>
                {stack.map((row) => (
                  <div key={row.label} className="mb-6 last:mb-0">
                    <p className="t-label text-thermal">{row.label}</p>
                    <ul className="mt-2">
                      {row.items.map((it) => (
                        <li key={it} className="flex items-baseline gap-3 py-[3px] font-mono text-[13px] text-print">
                          <span>1</span>
                          <span className="uppercase">{it}</span>
                          <span aria-hidden="true" className="perf flex-1 translate-y-[-3px] text-print/30" />
                          <span className="text-print-soft">✓</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="mt-6 border-t-2 border-double border-print pt-4 flex items-baseline justify-between">
                  <span className="t-label text-print">{ui.total}</span>
                  <span className="t-display text-[40px] text-print">{stackTotal}</span>
                </div>
              </Reveal>
            </Block>
          )}
        </div>

        {next && next.id !== id && (
          <Link
            href={`/${lang}/projects/${next.id}`}
            className="group mt-10 block border-t border-line py-14 md:py-20"
          >
            <p className="t-label text-muted">
              <span className="text-momo">→</span> {ui.next}
            </p>
            <p className="t-display mt-4 text-[clamp(36px,6vw,88px)] text-fg transition-colors duration-300 group-hover:text-momo">
              {next.name}
              <span className="ml-4 inline-block transition-transform duration-500 group-hover:translate-x-4">→</span>
            </p>
          </Link>
        )}
      </div>
    </>
  );
}
