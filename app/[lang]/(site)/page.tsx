import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { PROJECTS_DATA } from "../projects-data";
import { earliestYear, projectsUsingSkill, terminalStats } from "@/lib/terminal";
import SectionHeading from "@/components/ui/SectionHeading";
import Hero from "@/components/home/Hero";
import Statement from "@/components/home/Statement";
import Tickets, { type TicketItem } from "@/components/home/Tickets";
import Ledger from "@/components/home/Ledger";
import Pump from "@/components/home/Pump";
import PatchPanel from "@/components/home/PatchPanel";
import Contact from "@/components/home/Contact";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const sec = dict.sections;

  const projectIds = dict.work.projects.map((p) => p.id);

  const tickets: TicketItem[] = dict.work.projects.map((p) => {
    const d = PROJECTS_DATA[p.id];
    const stack = d
      ? [...d.techStack.frontend.slice(0, 1), ...d.techStack.backend.slice(0, 2), ...d.techStack.database.slice(0, 1)].map(
          (s) => s.replace(/\s*\(.*?\)/g, "")
        )
      : [];
    return {
      id: p.id,
      name: p.name,
      platforms: p.platforms,
      description: p.description,
      link: p.link,
      image: d?.image ?? "",
      stack: Array.from(new Set(stack)),
    };
  });

  const stats = terminalStats({
    projectIds,
    certifications: dict.about.certifications.length,
    earliestYear: earliestYear(dict.about.experience.map((e) => e.period)),
  });

  const domains = dict.skills.domains.map((d) => ({
    id: d.id,
    title: d.title,
    desc: d.desc,
    skills: d.skills.map((label) => ({ label, projects: projectsUsingSkill(label, projectIds) })),
  }));

  const a = dict.about;
  const paragraphs = [a.bio_1, a.bio_2, `${a.bio_3_prefix} ${a.bio_3_degree} ${a.bio_3_suffix}`];

  return (
    <>
      <Hero dict={dict} locale={lang} />

      <Statement n={sec.about.n} label={sec.about.label} paragraphs={paragraphs} />

      <section id="work" aria-labelledby="work-title" className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <SectionHeading
          n={sec.work.n}
          label={sec.work.label}
          titleA={sec.work.title_a}
          titleEm={sec.work.title_em}
          aside={<p className="max-w-[360px] pb-3 text-[15px] leading-relaxed text-muted">{dict.work.intro}</p>}
        />
        <div className="mt-14">
          <Tickets items={tickets} ui={dict.work_ui} work={dict.work} locale={lang} />
        </div>
      </section>

      <section id="ledger" aria-label={sec.ledger.label} className="mx-auto max-w-[1440px] px-5 pt-36 pb-20 md:px-10 md:pt-48">
        <SectionHeading n={sec.ledger.n} label={sec.ledger.label} titleA={sec.ledger.title_a} titleEm={sec.ledger.title_em} />
        <Ledger about={dict.about} ui={dict.ledger} spoken={dict.skills.spoken} />
      </section>

      <section id="pump" aria-label={sec.pump.label} className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <div className="grid gap-14 lg:grid-cols-[1fr_640px] lg:items-center">
          <SectionHeading n={sec.pump.n} label={sec.pump.label} titleA={sec.pump.title_a} titleEm={sec.pump.title_em} />
          <Pump
            note={dict.pump.note}
            rows={[
              { label: dict.pump.products, value: stats.products, digits: 2, unit: dict.pump.unit_products },
              { label: dict.pump.stores, value: stats.stores, digits: 2, unit: dict.pump.unit_stores },
              { label: dict.pump.certs, value: stats.certs, digits: 2, unit: dict.pump.unit_certs },
              { label: dict.pump.since, value: stats.since, digits: 4, unit: dict.pump.unit_since },
            ]}
          />
        </div>
      </section>

      <section id="skills" aria-label={sec.skills.label} className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <SectionHeading n={sec.skills.n} label={sec.skills.label} titleA={sec.skills.title_a} titleEm={sec.skills.title_em} />
        <div className="mt-14">
          <PatchPanel
            domains={domains}
            projects={dict.work.projects.map((p) => ({ id: p.id, name: p.name }))}
            labels={{
              projects: dict.patch.projects,
              legendCable: dict.patch.legend_cable,
              legendPort: dict.patch.legend_port,
              hint: dict.patch.hint,
            }}
          />
        </div>
      </section>

      <Contact dict={dict} locale={lang} />
    </>
  );
}
