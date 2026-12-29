import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import { wrap } from "@/components/ui/styles";

/** Closing band, in solid carbon. One button: email is the fastest way to reach me. */
export default function Contact({ dict }: { dict: Dictionary["contact"] }) {
  const rows: { label: string; value: string; href?: string; external?: boolean }[] = [
    { label: dict.phone_label, value: PROFILE.phone.display, href: PROFILE.phone.href },
    ...PROFILE.socials.map((s) => ({
      label: s.label,
      value: s.href.replace(/^https:\/\/(www\.)?/, ""),
      href: s.href,
      external: true,
    })),
    { label: dict.location_label, value: dict.location_value },
  ];

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="bg-carbon py-[72px] text-on-carbon md:py-[96px] [&_:focus-visible]:outline-on-carbon"
    >
      <div className={`${wrap} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-7">
          <h2 id="contact-title" className="t-display text-[clamp(40px,6vw,72px)]">{dict.title}</h2>
          <p className="mt-4 max-w-[54ch] text-[18px] leading-[1.5]">{dict.body}</p>
          <a
            href={`mailto:${PROFILE.email}`}
            className="mt-8 inline-flex min-h-12 items-center rounded-control bg-on-carbon px-5 text-[18px] font-bold text-carbon hover:opacity-95 active:translate-x-px active:translate-y-px"
          >
            {PROFILE.email}
          </a>
        </div>
        <dl className="self-end lg:col-span-5">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-on-carbon/30 py-3">
              <dt className="font-bold">{r.label}</dt>
              <dd className="tabular-nums">
                {r.href ? (
                  <a
                    href={r.href}
                    {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="underline underline-offset-4 hover:opacity-80"
                  >
                    {r.value}
                  </a>
                ) : (
                  r.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
