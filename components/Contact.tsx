import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import Section from "@/components/ui/Section";

export default function Contact({ dict }: { dict: Dictionary["contact"] }) {
  const rows = [
    {
      label: dict.phone_label,
      value: (
        <a href={PROFILE.phone.href} className="text-link">
          {PROFILE.phone.display}
        </a>
      ),
    },
    { label: dict.location_label, value: dict.location_value },
    {
      label: dict.social_label,
      value: (
        <span className="flex flex-wrap gap-x-6 gap-y-1">
          {PROFILE.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-fg hover:text-accent transition-colors"
            >
              {s.label}
              <ArrowUpRight className="w-4 h-4 text-subtle" aria-hidden="true" />
            </a>
          ))}
        </span>
      ),
    },
  ];

  return (
    <Section id="contact" title={dict.section}>
      <h3 className="font-serif text-[clamp(32px,4.5vw,48px)] leading-[1.1] text-fg max-w-[640px]">
        {dict.title}
      </h3>
      <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-muted">{dict.body}</p>

      <a
        href={`mailto:${PROFILE.email}`}
        className="mt-10 inline-flex items-center gap-2 font-serif text-[clamp(24px,3vw,32px)] text-fg underline decoration-line-strong decoration-1 underline-offset-[6px] hover:text-accent hover:decoration-accent transition-colors"
      >
        {PROFILE.email}
        <ArrowUpRight className="w-6 h-6" aria-hidden="true" />
      </a>

      <dl className="mt-14 border-t border-line">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid gap-1 py-4 border-b border-line sm:grid-cols-[180px_1fr] sm:gap-8"
          >
            <dt className="font-mono text-[13px] text-subtle pt-0.5">{row.label}</dt>
            <dd className="text-[15px] text-fg">{row.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
