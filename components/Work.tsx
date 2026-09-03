"use client";

import Link from "next/link";
import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROJECTS_DATA } from "@/app/[lang]/projects-data";

type WorkDict = Dictionary["work"];

const PROJECT_IMAGES: Record<string, string> = {
  "jecontribue-crowdfunding": "/assets/img/jecontribue.webp",
  volten: "/assets/img/voltenai.webp",
  koyeba: "/assets/img/koyeba.webp",
  rhodium: "/assets/img/rhodium.webp",
  rhoptique: "/assets/img/rhoptique.webp",
  mybgr: "/assets/img/mybgr.webp",
  sandweiler: "/assets/img/sandweiler.webp",
  berdorf: "/assets/img/berdorf.webp",
};

export default function Work({
  dict,
  locale,
}: {
  dict: WorkDict;
  locale: "fr" | "en";
}) {
  const isFr = locale === "fr";

  const projects = dict.projects.map((p) => ({
    ...p,
    platforms:
      (p as { platforms?: string[] }).platforms ??
      (p.id === "koyeba" ? ["Android", "iOS"] : ["Web"]),
  }));

  return (
    <section
      id="work"
      className="px-[clamp(24px,6vw,80px)] pb-36 max-w-[1440px] mx-auto mt-12"
    >
      {/* Section Header */}
      <div className="scroll-reveal flex flex-col md:flex-row md:items-end justify-between mb-24 border-b border-white/[0.08] pb-10 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-6 h-[1px] bg-white/40 inline-block"></span>
            <span className="font-mono text-[10px] font-semibold tracking-[0.25em] uppercase text-white/40">
              01 / SELECTED ARCHITECTURE & CASE STUDIES
            </span>
          </div>
          <h2 className="font-sans text-[clamp(32px,5vw,60px)] font-bold tracking-tight text-white">
            {dict.title}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs font-medium tracking-widest text-white/40 uppercase">
            {dict.date_range}
          </span>
          <span className="w-[1px] h-3 bg-white/20"></span>
          <span className="font-mono text-xs font-medium tracking-widest text-white/60 uppercase">
            {projects.length} Flagship Platforms
          </span>
        </div>
      </div>

      {/* Immersive Editorial Case-Study List */}
      <div className="space-y-32 lg:space-y-40">
        {projects.map((project, idx) => {
          const projectDetail = PROJECTS_DATA[project.id];
          const imgSrc =
            PROJECT_IMAGES[project.id] ?? projectDetail?.image ?? "";
          const liveUrl =
            (project as { link?: string }).link ?? projectDetail?.links.live;
          const isReversed = idx % 2 === 1;
          const metrics = projectDetail?.metrics?.slice(0, 2) ?? [];
          const topTech = projectDetail
            ? [
                ...(projectDetail.techStack.backend?.slice(0, 2) ?? []),
                ...(projectDetail.techStack.frontend?.slice(0, 2) ?? []),
                ...(projectDetail.techStack.database?.slice(0, 1) ?? []),
              ]
            : project.tags.slice(0, 4);

          return (
            <article
              key={project.id}
              id={`project-${project.id}`}
              className="scroll-reveal group grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
            >
              {/* Visual Media Stage (7 cols) */}
              <div
                className={`lg:col-span-7 ${
                  isReversed ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <Link
                  href={`/${locale}/projects/${project.id}`}
                  className="block group/media relative rounded-2xl overflow-hidden border border-white/[0.1] bg-[#0E1015] transition-all duration-500 hover:border-white/30 hover:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.95)]"
                >
                  {/* Minimal Window Bar */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-[#0A0B0E]/90 backdrop-blur-md">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-white/20 inline-block"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-white/10 inline-block"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-white/10 inline-block"></span>
                    </div>
                    <span className="font-mono text-[10px] tracking-wider text-white/40 uppercase">
                      {project.id}.prod
                    </span>
                    <div className="flex items-center gap-1.5">
                      {project.platforms.map((plat) => (
                        <span
                          key={plat}
                          className="font-mono text-[9px] uppercase tracking-wider text-white/50 bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.05]"
                        >
                          {plat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* High-Resolution Project Preview */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#12141A]">
                    <Image
                      src={imgSrc}
                      alt={project.name}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover object-top transition-transform duration-700 ease-out group-hover/media:scale-[1.03]"
                    />
                    {/* Inner Hairline Ring */}
                    <div className="absolute inset-0 ring-1 ring-inset ring-white/[0.08] pointer-events-none" />
                  </div>
                </Link>
              </div>

              {/* Editorial & Technical Column (5 cols) */}
              <div
                className={`lg:col-span-5 flex flex-col justify-center ${
                  isReversed ? "lg:order-1" : "lg:order-2"
                }`}
              >
                {/* Index & Category Badge */}
                <div className="flex items-center gap-3 mb-4">
                  <span className="font-mono text-xs font-bold tracking-[0.25em] text-white/30 uppercase">
                    0{idx + 1}
                  </span>
                  <span className="w-4 h-[1px] bg-white/20"></span>
                  <span className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-white/50">
                    {project.tags[0] ?? "ARCHITECTURE"}
                  </span>
                </div>

                {/* Project Title */}
                <h3 className="font-sans text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
                  <Link
                    href={`/${locale}/projects/${project.id}`}
                    className="hover:text-white/80 transition-colors"
                  >
                    {project.name}
                  </Link>
                </h3>

                {/* Core Thesis / Tagline */}
                <p className="font-sans text-base sm:text-lg leading-snug text-white/80 font-medium mb-4">
                  {projectDetail?.tagline[locale] ?? project.description}
                </p>

                {/* Short Technical Description */}
                <p className="font-sans text-sm leading-relaxed text-white/50 mb-5">
                  {project.description}
                </p>

                {/* Impact Metrics Callout Strip */}
                {metrics.length > 0 && (
                  <div className="grid grid-cols-2 gap-4 py-4 my-2 border-y border-white/[0.08]">
                    {metrics.map((m, mIdx) => (
                      <div key={mIdx}>
                        <p className="font-sans text-2xl font-bold text-white tracking-tight">
                          {m.value}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mt-0.5 line-clamp-1">
                          {m.label[locale]}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tech Stack Chips */}
                <div className="flex flex-wrap gap-1.5 my-4">
                  {topTech.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-[10px] uppercase tracking-wider text-white/70 bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-md"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 mt-4 pt-1">
                  <Link
                    href={`/${locale}/projects/${project.id}`}
                    className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider uppercase bg-[#F4F4F6] text-[#08090B] hover:bg-white hover:shadow-[0_0_25px_rgba(255,255,255,0.25)] px-5 py-3 rounded-xl transition-all duration-200"
                  >
                    <span>
                      {isFr ? "Étude de Cas Technique" : "Technical Case Study"}
                    </span>
                    <span className="material-symbols-outlined text-[16px]">
                      arrow_forward
                    </span>
                  </Link>

                  {liveUrl && (
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider uppercase text-white/70 hover:text-white border border-white/[0.1] hover:border-white/30 bg-white/[0.02] hover:bg-white/[0.06] px-4 py-3 rounded-xl transition-all duration-200"
                    >
                      <span>{isFr ? "Voir en direct" : "Live Platform"}</span>
                      <span className="material-symbols-outlined text-[15px]">
                        open_in_new
                      </span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
