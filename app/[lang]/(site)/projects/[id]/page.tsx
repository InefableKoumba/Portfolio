import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PROJECTS_DATA } from "../../../projects-data";
import { getDictionary, hasLocale, locales } from "../../../dictionaries";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { btnPrimary, btnSecondary, chip, wrap } from "@/components/ui/styles";
import { PROFILE } from "@/lib/profile";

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

/** One part of the case study: title on the left, content on the right. */
function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 border-t border-line py-10 md:py-14 lg:grid-cols-12 lg:gap-12">
      <h2 className="t-display text-[34px] leading-none lg:col-span-4">{title}</h2>
      <div className="min-w-0 lg:col-span-8">{children}</div>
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

  return (
    <>
      <div className={`${wrap} pt-8 pb-14 md:pt-10 md:pb-20`}>
        <Breadcrumb
          label={t.breadcrumb}
          items={[
            { href: `/${lang}`, label: PROFILE.name },
            { href: `/${lang}#work`, label: t.back },
          ]}
          current={project.name}
        />
        <header className="mt-8 grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h1 className="t-display text-[clamp(52px,9vw,104px)] leading-[0.9]">{project.name}</h1>
            <p className="mt-5 max-w-[56ch] text-[19px] leading-[1.55]">{project.tagline[lang]}</p>
          </div>
          <div className="space-y-5 lg:col-span-5">
            <p>
              <span className="block t-label text-subtle">{t.platforms}</span>
              <span className="mt-1 block text-[17px]">{project.platforms.join(", ")}</span>
            </p>
            {links.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {links.map((l, i) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={i === 0 ? btnPrimary : btnSecondary}
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </header>

        {(project.logo || project.image) && (
          <div className="mt-10 rounded-paper bg-sheet p-3 md:p-5">
            {project.logo ? (
              <div className="flex aspect-[16/7] w-full items-center justify-center rounded-paper bg-[#f7f4ee] p-10 md:p-16">
                {/* eslint-disable-next-line @next/next/no-img-element -- SVG/PNG brand logos render crisply with object-contain */}
                <img
                  src={project.logo}
                  alt={project.name}
                  className="max-h-[65%] max-w-[68%] object-contain"
                />
              </div>
            ) : (
              <div className="relative aspect-[16/9] overflow-hidden rounded-paper bg-copy">
                <Image
                  src={project.image}
                  alt={project.name}
                  fill
                  priority
                  sizes="(max-width: 1120px) 100vw, 1040px"
                  className="object-cover object-top"
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-sheet">
        <div className={`${wrap} pb-8 [&>section:first-child]:border-t-0`}>
          <Part title={t.overview}>
            <p className="max-w-[62ch] text-[20px] leading-[1.55]">{project.overview[lang]}</p>
          </Part>

          <Part title={t.problem}>
            <p className="max-w-[62ch] text-[17px] leading-[1.55]">{project.problem[lang]}</p>
          </Part>

          <Part title={t.solution}>
            <p className="max-w-[62ch] text-[17px] leading-[1.55]">{project.solution[lang]}</p>
          </Part>

          {project.metrics.length > 0 && (
            <Part title={t.metrics}>
              <dl className="divide-y divide-line border-y border-line">
                {project.metrics.map((m) => (
                  <div key={m.label.en} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                    <dt className="text-[17px]">{m.label[lang]}</dt>
                    <dd className="t-display text-[34px] leading-none tabular-nums">{m.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 t-small text-subtle">{t.results_note}</p>
            </Part>
          )}

          {project.architectureHighlights.length > 0 && (
            <Part title={t.architecture}>
              <ol className="ms-4 space-y-8 border-s-2 border-dashed border-edge">
                {project.architectureHighlights.map((arch, i) => (
                  <li key={arch.title.en} className="relative ps-8">
                    <span
                      aria-hidden="true"
                      className="absolute -start-[17px] top-0 flex h-8 w-8 items-center justify-center rounded-chip bg-copy t-display text-[22px] leading-none tabular-nums"
                    >
                      {i + 1}
                    </span>
                    <h3 className="t-display text-[26px] leading-[1.1] font-bold">{arch.title[lang]}</h3>
                    <p className="mt-2 max-w-[62ch] text-subtle">{arch.description[lang]}</p>
                  </li>
                ))}
              </ol>
            </Part>
          )}

          {project.features.length > 0 && (
            <Part title={t.features}>
              <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                {project.features.map((f) => (
                  <li key={f.title.en}>
                    <h3 className="text-[17px] leading-[1.35] font-bold">{f.title[lang]}</h3>
                    <p className="mt-1.5 text-subtle">{f.description[lang]}</p>
                    {f.tech && f.tech.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {f.tech.map((x) => (
                          <li key={x} className={`${chip} bg-copy`}>{x}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </Part>
          )}

          {project.promoImages && project.promoImages.length > 0 && (
            <Part title={t.promos}>
              <div className="grid gap-5 sm:grid-cols-2">
                {project.promoImages.map((src, i) => (
                  <a
                    key={src}
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group block overflow-hidden rounded-paper border border-line bg-copy p-2 transition-colors hover:border-edge ${
                      i === 0 && project.promoImages!.length % 2 === 1 ? "sm:col-span-2" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- preserve natural aspect ratio of posters and banners without cropping */}
                    <img
                      src={src}
                      alt={`${project.name} — ${t.promos} ${i + 1}`}
                      loading="lazy"
                      className="h-auto w-full rounded-[4px] object-contain transition-transform duration-300 group-hover:scale-[1.01]"
                    />
                  </a>
                ))}
              </div>
            </Part>
          )}

          {stack.length > 0 && (
            <Part title={t.stack}>
              <dl className="divide-y divide-line border-y border-line">
                {stack.map((row) => (
                  <div key={row.label} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[150px_1fr]">
                    <dt className="font-bold">{row.label}</dt>
                    <dd className="text-subtle">{row.items.join(", ")}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 flex items-baseline gap-2">
                <span className="font-bold">{t.total}</span>
                <span aria-hidden="true" className="ledger-dots" />
                <span className="t-display text-[28px] leading-none tabular-nums">{stackTotal}</span>
              </p>
            </Part>
          )}
        </div>
      </div>

      {next && next.id !== id && (
        <div className={`${wrap} flex flex-wrap items-end justify-between gap-6 py-14 md:py-20`}>
          <p>
            <span className="block t-label text-subtle">{t.next}</span>
            <span className="mt-2 block t-display text-[clamp(40px,6vw,72px)]">{next.name}</span>
          </p>
          <Link
            href={`/${lang}/projects/${next.id}`}
            aria-label={`${dict.work.case_study}: ${next.name}`}
            className={btnSecondary}
          >
            {dict.work.case_study}
          </Link>
        </div>
      )}
    </>
  );
}
