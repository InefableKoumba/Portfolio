import SectionHeading from "@/components/ui/SectionHeading";
import { wrap } from "@/components/ui/styles";

export default function About({ title, paragraphs }: { title: string; paragraphs: string[] }) {
  const [first, ...rest] = paragraphs;
  return (
    <section id="about" aria-labelledby="about-title" className="bg-sheet py-[72px] md:py-[112px]">
      <div className={`${wrap} grid gap-8 lg:grid-cols-12 lg:gap-12`}>
        <div className="lg:col-span-5">
          <SectionHeading id="about-title" title={title} />
        </div>
        <div className="space-y-5 lg:col-span-7">
          <p className="max-w-[58ch] text-[21px] leading-[1.5]">{first}</p>
          {rest.map((p) => (
            <p key={p} className="max-w-[62ch] text-[17px] leading-[1.55] text-subtle">{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
