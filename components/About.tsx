import type { Dictionary } from "@/app/[lang]/dictionaries";
import Section from "@/components/ui/Section";

function Subheading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-mono text-[13px] text-subtle pb-3 border-b border-line">{children}</h3>
  );
}

export default function About({ dict }: { dict: Dictionary["about"] }) {
  return (
    <Section id="about" title={dict.title}>
      <div className="max-w-[640px] space-y-5 text-lg leading-relaxed text-muted">
        <p className="text-fg">{dict.bio_1}</p>
        <p>{dict.bio_2}</p>
        <p>
          {dict.bio_3_prefix} <span className="text-fg">{dict.bio_3_degree}</span>{" "}
          {dict.bio_3_suffix}
        </p>
      </div>

      <div className="mt-16">
        <Subheading>{dict.experience_label}</Subheading>
        <ol>
          {dict.experience.map((exp) => (
            <li
              key={`${exp.company}-${exp.role}`}
              className="grid gap-1 py-6 border-b border-line sm:grid-cols-[180px_1fr] sm:gap-8"
            >
              <p className="font-mono text-[13px] text-subtle pt-1">{exp.period}</p>
              <div>
                <p className="text-fg">
                  <span className="font-medium">{exp.company}</span>
                  <span className="text-subtle"> — </span>
                  <span className="text-muted">{exp.role}</span>
                </p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{exp.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-16 grid gap-12 md:grid-cols-2">
        <div>
          <Subheading>{dict.education_label}</Subheading>
          <ul>
            {dict.education.map((edu) => (
              <li key={edu.school} className="py-4 border-b border-line">
                <p className="text-fg font-medium">{edu.school}</p>
                <p className="text-[15px] text-muted">{edu.degree}</p>
                <p className="mt-1 font-mono text-[13px] text-subtle">{edu.period}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Subheading>{dict.certifications_label}</Subheading>
          <ul>
            {dict.certifications.map((cert) => (
              <li key={cert.name} className="py-4 border-b border-line">
                <p className="text-[15px] text-fg leading-snug">{cert.name}</p>
                <p className="mt-1 font-mono text-[13px] text-subtle">{cert.issuer}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
