import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROFILE } from "@/lib/profile";
import ButtonLink from "@/components/ui/Button";

export default function Hero({ dict }: { dict: Dictionary["hero"] }) {
  return (
    <section
      id="top"
      className="mx-auto max-w-[1120px] px-6 md:px-10 pt-32 md:pt-40 pb-20 md:pb-28"
    >
      <div className="grid gap-12 md:grid-cols-[1fr_340px] md:gap-16 items-end">
        <div>
          <p className="font-mono text-[13px] text-subtle mb-6">
            {dict.location}
          </p>
          <h1 className="font-serif text-[clamp(48px,8vw,88px)] leading-[0.95] tracking-[-0.02em] text-fg">
            {PROFILE.name}
          </h1>
          <p className="mt-4 font-serif italic text-[clamp(22px,2.6vw,30px)] text-muted">
            {dict.role}
          </p>
          <p className="mt-8 max-w-[560px] text-lg leading-relaxed text-muted">
            {dict.intro}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <ButtonLink href="#work">{dict.cta_work}</ButtonLink>
            <ButtonLink href="#contact" variant="secondary">
              {dict.cta_contact}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
