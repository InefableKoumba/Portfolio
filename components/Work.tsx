import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROJECTS_DATA } from "@/app/[lang]/projects-data";
import Section from "@/components/ui/Section";

export default function Work({
  dict,
  locale,
}: {
  dict: Dictionary["work"];
  locale: "fr" | "en";
}) {
  return (
    <Section id="work" title={dict.title} aside={dict.intro}>
      <div className="grid gap-x-10 gap-y-16 sm:grid-cols-2">
        {dict.projects.map((project) => {
          const detail = PROJECTS_DATA[project.id];
          const caseStudy = `/${locale}/projects/${project.id}`;
          const stack = detail
            ? [
                ...detail.techStack.frontend.slice(0, 1),
                ...detail.techStack.backend.slice(0, 2),
                ...detail.techStack.database.slice(0, 1),
              ]
            : [];

          return (
            <article key={project.id} className="group flex flex-col">
              <Link
                href={caseStudy}
                className="relative block aspect-[16/10] overflow-hidden rounded-[6px] border border-line bg-surface"
                tabIndex={-1}
                aria-hidden="true"
              >
                <Image
                  src={detail?.image ?? ""}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, 440px"
                  className="object-cover object-top transition-opacity duration-200 group-hover:opacity-90"
                />
              </Link>

              <p className="mt-5 font-mono text-[13px] text-subtle">
                {project.platforms.join(" · ")}
              </p>
              <h3 className="mt-1 font-serif text-2xl text-fg">
                <Link href={caseStudy} className="hover:text-accent transition-colors">
                  {project.name}
                </Link>
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{project.description}</p>
              {stack.length > 0 && (
                <p className="mt-3 font-mono text-[13px] text-subtle">
                  {stack.map((s) => s.replace(/\s*\(.*?\)/g, "")).join(" · ")}
                </p>
              )}

              <div className="mt-5 flex items-center gap-6 text-[15px]">
                <Link
                  href={caseStudy}
                  className="inline-flex items-center gap-1.5 text-fg hover:text-accent transition-colors"
                >
                  {dict.case_study}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-muted hover:text-fg transition-colors"
                  >
                    {dict.visit}
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
