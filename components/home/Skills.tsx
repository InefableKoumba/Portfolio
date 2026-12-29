import type { Dictionary } from "@/app/[lang]/dictionaries";
import SectionHeading from "@/components/ui/SectionHeading";
import { chip, wrap } from "@/components/ui/styles";

export default function Skills({ title, domains }: { title: string; domains: Dictionary["skills"]["domains"] }) {
  return (
    <section id="skills" aria-labelledby="skills-title" className="bg-desk py-[72px] md:py-[112px]">
      <div className={wrap}>
        <SectionHeading id="skills-title" title={title} />
        <ul className="mt-8 divide-y divide-line rounded-paper bg-sheet px-5 md:px-8">
          {domains.map((d) => (
            <li key={d.id} className="grid gap-4 py-6 md:grid-cols-12 md:gap-8 md:py-8">
              <div className="md:col-span-5">
                <h3 className="t-display text-[28px] leading-[1.05] font-bold">{d.title}</h3>
                <p className="mt-2 max-w-[48ch] text-[15px] leading-[1.5] text-subtle">{d.desc}</p>
              </div>
              <ul className="flex flex-wrap content-start gap-2 md:col-span-7">
                {d.skills.map((s) => (
                  <li key={s} className={`${chip} bg-copy px-2.5 py-1`}>{s}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
