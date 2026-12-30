import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { PROJECTS_DATA } from "../projects-data";
import SectionHeading from "@/components/ui/SectionHeading";
import { wrap } from "@/components/ui/styles";
import Hero from "@/components/home/Hero";
import About from "@/components/home/About";
import Projects, { type ProjectItem } from "@/components/home/Projects";
import Record from "@/components/home/Record";
import Skills from "@/components/home/Skills";
import Contact from "@/components/home/Contact";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const sec = dict.sections;

  const projects: ProjectItem[] = dict.work.projects.map((p) => {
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
      logo: d?.logo ?? "",
      stack: Array.from(new Set(stack)),
    };
  });

  const a = dict.about;
  const paragraphs = [a.bio_1, a.bio_2, `${a.bio_3_prefix} ${a.bio_3_degree} ${a.bio_3_suffix}`];

  return (
    <>
      <Hero dict={dict} />
      <About title={sec.about} paragraphs={paragraphs} />

      <section id="work" aria-labelledby="work-title" className="bg-desk py-[72px] md:py-[112px]">
        <div className={wrap}>
          <SectionHeading id="work-title" title={sec.work}>{dict.work.intro}</SectionHeading>
          <div className="mt-8">
            <Projects items={projects} ui={dict.work_ui} work={dict.work} locale={lang} />
          </div>
        </div>
      </section>

      <Record title={sec.record} about={dict.about} ui={dict.record} spoken={dict.skills.spoken} />
      <Skills title={sec.skills} domains={dict.skills.domains} />
      <Contact dict={dict.contact} />
    </>
  );
}
