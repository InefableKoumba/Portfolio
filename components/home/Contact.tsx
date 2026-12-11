import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import Marquee from "./Marquee";

export default function Contact({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const c = dict.contact;
  const ui = dict.contact_ui;
  const s = dict.sections.contact;
  const social = (label: string) => PROFILE.socials.find((x) => x.label === label)?.href ?? "";

  const options = [
    { n: "1", label: ui.options.email, href: `mailto:${PROFILE.email}`, external: false },
    { n: "2", label: ui.options.phone, href: PROFILE.phone.href, external: false },
    { n: "3", label: ui.options.linkedin, href: social("LinkedIn"), external: true },
    { n: "4", label: ui.options.github, href: social("GitHub"), external: true },
    { n: "5", label: ui.options.x, href: social("X"), external: true },
    { n: "6", label: ui.options.cv, href: PROFILE.cv[locale], external: true },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative pt-10">
      <Marquee items={ui.marquee} className="border-y border-line py-5 text-fg" />

      <div className="mx-auto grid max-w-[1440px] gap-16 px-5 py-24 md:px-10 md:py-32 lg:grid-cols-[1.35fr_1fr] lg:items-center">
        <div>
          <SectionHeading n={s.n} label={s.label} />
          <h2 id="contact-title" className="t-display mt-8 text-[clamp(56px,8.6vw,132px)] text-fg">
            <span className="block overflow-hidden -mt-[0.16em] pt-[0.16em] pb-[0.05em]">
              <Reveal as="span" variant="rise" className="block">
                {ui.title_a}
              </Reveal>
            </span>
            <span className="block overflow-hidden -mt-[0.16em] pt-[0.16em] pb-[0.08em]">
              <Reveal as="span" variant="rise" delay={0.1} className="block">
                <span className="t-em text-momo">{ui.title_em}</span>
              </Reveal>
            </span>
          </h2>
          <p className="mt-8 max-w-[560px] text-lg leading-relaxed text-muted">{c.body}</p>

          <a
            href={`mailto:${PROFILE.email}`}
            className="group mt-10 inline-flex max-w-full items-baseline gap-3 border-b-2 border-line-strong pb-2 transition-colors hover:border-momo"
          >
            <span className="t-label shrink-0 text-subtle">{ui.email_label}</span>
            <span className="t-display truncate text-[clamp(30px,4.4vw,60px)] normal-case text-fg transition-colors group-hover:text-momo">
              {PROFILE.email}
            </span>
            <span aria-hidden="true" className="text-[28px] text-momo transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
              ↗
            </span>
          </a>

          <dl className="mt-12 grid max-w-[640px] gap-x-10 border-t border-line sm:grid-cols-2">
            <div className="border-b border-line py-4">
              <dt className="t-label text-subtle">{c.phone_label}</dt>
              <dd className="mt-1 text-fg">
                <a href={PROFILE.phone.href} className="text-link">
                  {PROFILE.phone.display}
                </a>
              </dd>
            </div>
            <div className="border-b border-line py-4">
              <dt className="t-label text-subtle">{c.location_label}</dt>
              <dd className="mt-1 text-fg">{c.location_value}</dd>
            </div>
          </dl>
        </div>

        <Reveal variant="slide">
          <ul className="border-t border-line-strong">
            {options.map((o) => (
              <li key={o.n} className="border-b border-line">
                <a
                  href={o.href}
                  {...(o.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center gap-5 py-5 transition-colors"
                >
                  <span className="t-label w-6 text-subtle">{o.n.padStart(2, "0")}</span>
                  <span className="flex-1 text-xl text-fg transition-colors group-hover:text-momo">{o.label}</span>
                  <span aria-hidden="true" className="text-momo transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
                    {o.external ? "↗" : "→"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
