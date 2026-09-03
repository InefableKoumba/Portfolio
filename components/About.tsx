import type { Dictionary } from "@/app/[lang]/dictionaries";

type AboutDict = Dictionary["about"];

export default function About({ dict }: { dict: AboutDict }) {
  const certifications = (dict as { certifications?: Array<{ name: string; issuer: string; tag: string }> }).certifications ?? [
    {
      name: "SAS Certified Associate: Modeling Using SAS Visual Statistics",
      issuer: "SAS Institute",
      tag: "Data Science & Predictive Modeling",
    },
    {
      name: "SAS Certified Specialist: Visual Business Analytics Using SAS Viya",
      issuer: "SAS Institute",
      tag: "Business Intelligence & Analytics",
    },
    {
      name: "SAS Certified Associate: Programming Fundamentals Using SAS 9.4",
      issuer: "SAS Institute",
      tag: "Statistical Programming",
    },
    {
      name: "Full-stack Web Development Nanodegree",
      issuer: "Udacity",
      tag: "Full-Stack Software Engineering",
    },
  ];

  return (
    <section id="about" className="bg-[#08090B]">
      <div className="px-[clamp(24px,6vw,80px)] py-36 max-w-[1440px] mx-auto">
        {/* Section heading */}
        <div className="scroll-reveal mb-20 border-b border-white/[0.08] pb-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-6 h-[1px] bg-white/40 inline-block"></span>
            <span className="font-mono text-[10px] font-semibold tracking-[0.25em] uppercase text-white/40">
              02 / {dict.label}
            </span>
          </div>
          <h2 className="font-sans text-[clamp(32px,5vw,60px)] leading-[1.12] font-bold tracking-tight text-white max-w-[900px]">
            {dict.headline_1}{" "}
            <span className="text-white/45 font-normal italic">
              {dict.headline_italic}
            </span>{" "}
            {dict.headline_2}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14">
          {/* ── Left Column: Bio Narrative & Academic/Certifications ── */}
          <div className="scroll-reveal lg:col-span-7 transition-delay-100 flex flex-col gap-12">
            {/* Narrative Paragraphs */}
            <div className="flex flex-col gap-6">
              <p className="font-sans text-lg leading-relaxed text-white/75 font-normal">
                {dict.bio_1}
              </p>
              <p className="font-sans text-base sm:text-lg leading-relaxed text-white/60">
                {dict.bio_2}
              </p>
              <p className="font-sans text-base sm:text-lg leading-relaxed text-white/60">
                {dict.bio_3_prefix}{" "}
                <strong className="text-white font-semibold">
                  {dict.bio_3_degree}
                </strong>{" "}
                {dict.bio_3_suffix}
              </p>
            </div>

            {/* Academic Degrees Block */}
            <div className="pt-8 border-t border-white/[0.08]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] uppercase text-white/40">
                  {dict.education_label}
                </h3>
                <span className="font-mono text-[10px] uppercase text-white/30 tracking-wider">
                  FOUNDATIONS & HIGHER ED
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {dict.education.map((edu) => (
                  <div
                    key={edu.school}
                    className="brand-card p-5 px-6 flex flex-col justify-between"
                  >
                    <div>
                      <span className="material-symbols-outlined text-white/40 text-2xl mb-3 block">
                        school
                      </span>
                      <p className="font-sans text-base font-bold text-white">
                        {edu.school}
                      </p>
                      <p className="font-sans text-xs sm:text-sm text-white/50 mt-1 leading-snug">
                        {edu.degree}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-white/40">
                      <span>{edu.period}</span>
                      <span>{edu.location.split(",")[0]}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Certifications Block */}
            <div className="pt-8 border-t border-white/[0.08]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] uppercase text-white/40">
                  {(dict as { certifications_label?: string }).certifications_label ?? "OFFICIAL CERTIFICATIONS"}
                </h3>
                <span className="font-mono text-[10px] uppercase text-emerald-400/80 tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  VERIFIED ACCREDITATIONS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {certifications.map((cert) => (
                  <div
                    key={cert.name}
                    className="brand-card p-5 flex flex-col justify-between hover:border-white/25 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/40 bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06]">
                          {cert.issuer}
                        </span>
                        <span className="material-symbols-outlined text-emerald-400/80 text-[18px]">
                          verified
                        </span>
                      </div>
                      <p className="font-sans text-sm font-bold text-white leading-snug">
                        {cert.name}
                      </p>
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mt-4 pt-2.5 border-t border-white/[0.06]">
                      {cert.tag}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right Column: Experience Timeline ── */}
          <div className="scroll-reveal lg:col-span-5 transition-delay-200">
            <div className="brand-card p-8 sm:p-9 sticky top-28">
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/[0.08]">
                <h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] uppercase text-white/40">
                  {dict.experience_label}
                </h3>
                <span className="font-mono text-[10px] uppercase text-white/30 tracking-wider">
                  LEADERSHIP & ENGINEERING
                </span>
              </div>

              <div className="pl-4 border-l border-white/[0.1] flex flex-col gap-8">
                {dict.experience.map((exp) => (
                  <div
                    key={`${exp.company}-${exp.role}`}
                    className="relative pl-6"
                  >
                    {/* Timeline dot */}
                    <div
                      className={`absolute -left-[21px] top-[6px] w-[10px] h-[10px] rounded-full border-2 border-[#111318] ${
                        exp.current
                          ? "bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]"
                          : "bg-white/30"
                      }`}
                    />
                    <p className="font-mono text-[11px] font-medium tracking-wider uppercase text-white/40 mb-1">
                      {exp.period}
                    </p>
                    <p className="font-sans text-lg font-bold text-white">
                      {exp.company}
                    </p>
                    <p className="font-mono text-xs font-medium tracking-wider uppercase text-white/75 mt-0.5">
                      {exp.role}
                    </p>
                    <p className="font-sans text-sm leading-relaxed text-white/50 mt-2">
                      {exp.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
