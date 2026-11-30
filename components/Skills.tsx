import type { Dictionary } from "@/app/[lang]/dictionaries";
import Section from "@/components/ui/Section";

export default function Skills({ dict }: { dict: Dictionary["skills"] }) {
  return (
    <Section id="skills" title={dict.title}>
      <div className="grid gap-12 md:grid-cols-3 md:gap-10">
        {dict.domains.map((domain) => (
          <div key={domain.id}>
            <h3 className="font-serif text-xl text-fg">{domain.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{domain.desc}</p>
            <ul className="mt-5 border-t border-line">
              {domain.skills.map((skill) => (
                <li key={skill} className="py-2 border-b border-line font-mono text-[13px] text-fg">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-14 text-[15px] text-muted">
        <span className="font-mono text-[13px] text-subtle mr-4">{dict.spoken_label}</span>
        {dict.spoken.join(" · ")}
      </p>
    </Section>
  );
}
