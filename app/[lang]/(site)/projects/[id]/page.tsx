import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { PROJECTS_DATA } from '../../projects-data'
import { getDictionary, hasLocale, locales } from '../../dictionaries'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import ButtonLink from '@/components/ui/Button'

export async function generateStaticParams() {
  const projectIds = Object.keys(PROJECTS_DATA)
  return locales.flatMap((lang) => projectIds.map((id) => ({ lang, id })))
}

/** Ledger row: label on the left, content on the right. */
function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 py-14 border-t border-line md:grid-cols-[200px_1fr] md:gap-16">
      <h2 className="font-serif text-[22px] leading-tight text-fg">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>
}) {
  const { lang, id } = await params
  if (!hasLocale(lang)) notFound()

  const project = PROJECTS_DATA[id]
  if (!project) notFound()

  const dict = await getDictionary(lang)
  const t = dict.project
  const locale = lang

  const stack = (Object.keys(t.categories) as (keyof typeof t.categories)[])
    .map((key) => ({ label: t.categories[key], items: project.techStack[key] ?? [] }))
    .filter((row) => row.items.length > 0)

  const links = [
    project.links.live && { href: project.links.live, label: t.live },
    project.links.appStore && { href: project.links.appStore, label: 'App Store' },
    project.links.playStore && { href: project.links.playStore, label: 'Google Play' },
    project.links.github && { href: project.links.github, label: t.source },
  ].filter(Boolean) as { href: string; label: string }[]

  return (
    <>
      <Nav dict={dict.nav} locale={locale} />

      <main id="top" className="mx-auto max-w-[1120px] px-6 md:px-10 pt-28 md:pt-32 pb-20">
        <Link
          href={`/${locale}#work`}
          className="inline-flex items-center gap-2 text-[15px] text-muted hover:text-fg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t.back}
        </Link>

        <header className="mt-10 max-w-[820px]">
          <p className="font-mono text-[13px] text-subtle">{project.platforms.join(' · ')}</p>
          <h1 className="mt-2 font-serif text-[clamp(40px,6vw,64px)] leading-[1.02] tracking-[-0.01em] text-fg">
            {project.name}
          </h1>
          <p className="mt-5 text-xl leading-relaxed text-muted">{project.tagline[locale]}</p>

          {links.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {links.map((l, i) => (
                <ButtonLink key={l.href} href={l.href} variant={i === 0 ? 'primary' : 'secondary'}>
                  {l.label}
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </ButtonLink>
              ))}
            </div>
          )}
        </header>

        <div className="relative mt-14 aspect-[16/9] w-full overflow-hidden rounded-[6px] border border-line bg-surface">
          <Image
            src={project.image}
            alt={project.name}
            fill
            priority
            sizes="(max-width: 1120px) 100vw, 1040px"
            className="object-cover object-top"
          />
        </div>

        <div className="mt-16">
          <Block title={t.overview}>
            <p className="max-w-[680px] text-lg leading-relaxed text-fg">{project.overview[locale]}</p>
          </Block>

          <Block title={t.challenge}>
            <p className="max-w-[680px] text-lg leading-relaxed text-muted">{project.problem[locale]}</p>
          </Block>

          <Block title={t.solution}>
            <p className="max-w-[680px] text-lg leading-relaxed text-muted">{project.solution[locale]}</p>
          </Block>

          {project.metrics.length > 0 && (
            <Block title={t.metrics}>
              <dl className="grid gap-8 sm:grid-cols-3">
                {project.metrics.map((m) => (
                  <div key={m.label.en}>
                    <dt className="sr-only">{m.label[locale]}</dt>
                    <dd className="font-serif text-[40px] leading-none text-fg">{m.value}</dd>
                    <dd className="mt-3 text-[15px] leading-snug text-muted">{m.label[locale]}</dd>
                  </div>
                ))}
              </dl>
            </Block>
          )}

          {project.architectureHighlights.length > 0 && (
            <Block title={t.architecture}>
              <ol className="max-w-[680px] space-y-8">
                {project.architectureHighlights.map((arch, idx) => (
                  <li key={arch.title.en} className="grid grid-cols-[32px_1fr]">
                    <span className="font-mono text-[13px] text-subtle pt-1">{idx + 1}.</span>
                    <div>
                      <h3 className="text-fg font-medium">{arch.title[locale]}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
                        {arch.description[locale]}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Block>
          )}

          {project.features.length > 0 && (
            <Block title={t.features}>
              <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
                {project.features.map((feat) => (
                  <li key={feat.title.en}>
                    <h3 className="text-fg font-medium">{feat.title[locale]}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
                      {feat.description[locale]}
                    </p>
                    {feat.tech && feat.tech.length > 0 && (
                      <p className="mt-3 font-mono text-[13px] text-subtle">{feat.tech.join(' · ')}</p>
                    )}
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {stack.length > 0 && (
            <Block title={t.stack}>
              <dl className="border-t border-line">
                {stack.map((row) => (
                  <div
                    key={row.label}
                    className="grid gap-1 py-4 border-b border-line sm:grid-cols-[160px_1fr] sm:gap-8"
                  >
                    <dt className="font-mono text-[13px] text-subtle pt-0.5">{row.label}</dt>
                    <dd className="text-[15px] text-fg">{row.items.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </Block>
          )}
        </div>
      </main>

      <Footer dict={dict.footer} locale={locale} />
    </>
  )
}
