import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import { btnPrimary, btnPrimaryDense, btnSecondary, wrap } from "@/components/ui/styles";
import Ticket from "@/components/ui/Ticket";

export default function Hero({ dict }: { dict: Dictionary }) {
  const h = dict.hero;
  const job = dict.about.experience[0];
  const rows = [
    { label: h.slip.now, value: `${job.role}, ${job.company}` },
    { label: h.slip.based, value: h.location },
    { label: h.slip.speaks, value: dict.skills.spoken.map((s) => s.split(" — ")[0]).join(", ") },
  ];

  return (
    <section aria-labelledby="hero-title" className="bg-desk py-12 md:py-20">
      <div className={`${wrap} grid items-start gap-10 lg:grid-cols-12 lg:gap-12`}>
        <div className="lg:col-span-7">
          <h1 id="hero-title" className="t-display text-[clamp(56px,9vw,112px)] leading-[0.9]">
            {h.title}
          </h1>
          <p className="mt-6 max-w-[54ch] text-[19px] leading-[1.55]">{h.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#work" className={btnPrimary}>{h.cta_work}</a>
            <a href="#contact" className={btnSecondary}>{h.cta_contact}</a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <Ticket
            copy
            tone="pink"
            label={h.available}
            action={<a href={`mailto:${PROFILE.email}`} className={btnPrimaryDense}>{h.cta_contact}</a>}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-paper bg-copy">
              <Image
                src="/me.png"
                alt={PROFILE.name}
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 420px"
                className="object-cover object-[50%_12%]"
              />
            </div>
            <dl className="mt-4 divide-y divide-line">
              {rows.map((r) => (
                <div key={r.label} className="flex gap-3 py-2 last:pb-0">
                  <dt className="w-16 shrink-0 t-label leading-[1.5] text-subtle">{r.label}</dt>
                  <dd className="text-[15px] leading-[1.4]">{r.value}</dd>
                </div>
              ))}
            </dl>
          </Ticket>
        </div>
      </div>
    </section>
  );
}
