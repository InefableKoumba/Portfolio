"use client";

import type { Dictionary } from "@/app/[lang]/dictionaries";

type SkillsDict = Dictionary["skills"];

export default function Skills({ dict }: { dict: SkillsDict }) {
  // Domain definitions with fallback support
  const domains = (dict as {
    domains?: Array<{
      id: string;
      number: string;
      title: string;
      desc: string;
      skills: string[];
    }>;
  }).domains ?? [
    {
      id: "software",
      number: "01",
      title: "Software Engineering & Architecture",
      desc: "Distributed microservices in Go, native cross-platform mobile apps with Flutter and React Native, and high-concurrency financial platforms.",
      skills: [
        "Golang",
        "TypeScript",
        "Python",
        "Flutter (Dart)",
        "React Native",
        "Next.js 16",
        "NestJS 11",
        "Docker",
      ],
    },
    {
      id: "data",
      number: "02",
      title: "Data Science & Statistical Analytics",
      desc: "Predictive statistical modeling, visual business intelligence with SAS Viya, data manipulation, and AI vector embeddings.",
      skills: [
        "SAS Visual Statistics",
        "SAS Viya",
        "SAS 9.4",
        "PostgreSQL (pgvector)",
        "Python Data Stack",
        "Redis",
        "Prisma & Drizzle",
      ],
    },
    {
      id: "networks",
      number: "03",
      title: "Systems & Network Administration",
      desc: "Linux server administration, secure network protocols (TCP/IP, DNS, HTTP/3), reverse proxies, and automated CI/CD pipelines.",
      skills: [
        "Linux / Bash Administration",
        "Network Protocols (TCP/IP, DNS)",
        "Security & Nginx Proxies",
        "Cloudflare Workers & R2",
        "AWS S3 / EC2",
        "GitHub Actions CI/CD",
      ],
    },
  ];

  const domainIcons: Record<string, string> = {
    software: "terminal",
    data: "query_stats",
    networks: "lan",
  };

  const certificates = [
    {
      name: "SAS Certified Associate: Modeling Using SAS Visual Statistics",
      issuer: "SAS Institute",
      focus: "Data Science & Predictive Modeling",
    },
    {
      name: "SAS Certified Specialist: Visual Business Analytics Using SAS Viya",
      issuer: "SAS Institute",
      focus: "Visual Business Analytics & BI",
    },
    {
      name: "SAS Certified Associate: Programming Fundamentals Using SAS 9.4",
      issuer: "SAS Institute",
      focus: "Statistical Programming & Data Management",
    },
    {
      name: "Full-stack Web Development Nanodegree",
      issuer: "Udacity",
      focus: "Full-Stack Software Architecture",
    },
  ];

  return (
    <section
      id="skills"
      className="px-[clamp(24px,6vw,80px)] py-36 max-w-[1440px] mx-auto"
    >
      {/* Section Header */}
      <div className="scroll-reveal flex flex-col md:flex-row md:items-end justify-between mb-20 border-b border-white/[0.08] pb-10 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-6 h-[1px] bg-white/40 inline-block"></span>
            <span className="font-mono text-[10px] font-semibold tracking-[0.25em] uppercase text-white/40">
              03 / CAPABILITIES & TECHNICAL EXPERTISE
            </span>
          </div>
          <h2 className="font-sans text-[clamp(32px,5vw,60px)] font-bold tracking-tight text-white">
            {dict.title}
          </h2>
        </div>
        <p className="font-mono text-xs text-white/50 max-w-[420px] leading-relaxed">
          {(dict as { subtitle?: string }).subtitle ??
            "A threefold technical foundation across software engineering, data science, and network systems administration."}
        </p>
      </div>

      {/* ── 3 Focused Domain Cards ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
        {domains.map((domain) => (
          <div
            key={domain.id}
            className="scroll-reveal brand-card p-8 sm:p-9 flex flex-col justify-between hover:border-white/20 transition-all duration-300"
          >
            <div>
              {/* Card Meta */}
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase">
                  DOMAIN {domain.number}
                </span>
                <span className="material-symbols-outlined text-white/40 text-2xl">
                  {domainIcons[domain.id] ?? "code"}
                </span>
              </div>

              {/* Title & Description */}
              <h3 className="font-sans text-2xl font-bold tracking-tight text-white mb-3">
                {domain.title}
              </h3>
              <p className="font-sans text-sm text-white/55 leading-relaxed mb-8">
                {domain.desc}
              </p>

              {/* Technology Tags */}
              <div className="flex flex-wrap gap-2">
                {domain.skills.map((skill) => (
                  <span key={skill} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Official Accreditations & Certifications Strip ── */}
      <div className="scroll-reveal brand-card p-8 sm:p-10 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-4 border-b border-white/[0.08]">
          <div>
            <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase block mb-1">
              CREDENTIALS & SPECIALIZATIONS
            </span>
            <h3 className="font-sans text-2xl font-bold tracking-tight text-white">
              {(dict as { certifications_title?: string }).certifications_title ??
                "Official Certifications & Accreditations"}
            </h3>
          </div>
          <span className="font-mono text-xs text-emerald-400/90 flex items-center gap-1.5 bg-emerald-500/[0.08] px-3 py-1.5 rounded-full border border-emerald-500/20 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Verified SAS Institute & Udacity Credentials
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {certificates.map((cert) => (
            <div
              key={cert.name}
              className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.07] hover:border-white/20 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/45 bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06]">
                    {cert.issuer}
                  </span>
                  <span className="material-symbols-outlined text-white/35 text-[18px]">
                    verified
                  </span>
                </div>
                <p className="font-sans text-sm font-bold text-white leading-snug">
                  {cert.name}
                </p>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mt-4 pt-3 border-t border-white/[0.06]">
                {cert.focus}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Spoken Languages Bar ── */}
      <div className="scroll-reveal flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-xs font-mono text-white/50 gap-2">
        <span className="uppercase tracking-wider text-white/40 font-semibold">
          {dict.spoken_label ?? "LANGUAGES"}
        </span>
        <div className="flex items-center gap-4 text-white/80">
          {(dict.spoken ?? ["Français — Native", "English — Advanced"]).map(
            (lang, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                {lang}
              </span>
            )
          )}
        </div>
      </div>
    </section>
  );
}
