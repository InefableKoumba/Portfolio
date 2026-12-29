import type { Dictionary } from "@/app/[lang]/dictionaries";
import SectionHeading from "@/components/ui/SectionHeading";
import Stamp from "@/components/ui/Stamp";
import { chip, wrap } from "@/components/ui/styles";

type Entry = { period: string; title: string; sub: string; detail?: string };

const isOngoing = (period: string) => /present|présent|en cours/i.test(period);

/** Entries joined by one perforated line, newest first. A filled mark is still running. */
function Timeline({ title, entries, ongoing }: { title: string; entries: Entry[]; ongoing: string }) {
  return (
    <div>
      <h3 className="t-display text-[28px]">{title}</h3>
      <ol className="mt-6 ms-2 space-y-8 border-s-2 border-dashed border-edge">
        {entries.map((e) => {
          const live = isOngoing(e.period);
          return (
            <li key={e.title} className="relative ps-7">
              <span
                aria-hidden="true"
                className={`absolute -start-[9px] top-1 h-4 w-4 rounded-chip border-2 ${live ? "border-carbon bg-carbon" : "border-edge bg-sheet"}`}
              />
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 t-small text-subtle tabular-nums">
                {e.period}
                {live && <span className={`${chip} bg-copy text-ink`}>{ongoing}</span>}
              </p>
              <h4 className="mt-1 t-display text-[26px] leading-[1.05] font-bold">{e.title}</h4>
              <p className="mt-1 font-bold">{e.sub}</p>
              {e.detail && <p className="mt-1.5 max-w-[62ch] text-subtle">{e.detail}</p>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function Record({
  title,
  about,
  ui,
  spoken,
}: {
  title: string;
  about: Dictionary["about"];
  ui: Dictionary["record"];
  spoken: string[];
}) {
  return (
    <section id="record" aria-labelledby="record-title" className="bg-sheet py-[72px] md:py-[112px]">
      <div className={wrap}>
        <SectionHeading id="record-title" title={title} />

        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Timeline
              title={ui.experience}
              ongoing={ui.ongoing}
              entries={about.experience.map((e) => ({ period: e.period, title: e.company, sub: e.role, detail: e.desc }))}
            />
          </div>
          <div className="space-y-12 lg:col-span-5">
            <Timeline
              title={ui.education}
              ongoing={ui.ongoing}
              entries={about.education.map((e) => ({ period: e.period, title: e.school, sub: e.degree, detail: e.location }))}
            />
            <div>
              <h3 className="t-display text-[28px]">{ui.spoken}</h3>
              <dl className="mt-4 space-y-2">
                {spoken.map((s) => {
                  const [language, level] = s.split(" — ");
                  return (
                    <div key={s} className="flex items-baseline gap-2">
                      <dt className="font-bold">{language}</dt>
                      <span aria-hidden="true" className="ledger-dots" />
                      <dd className="text-subtle">{level}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>
        </div>

        <div className="mt-16 grid items-center gap-8 border-t border-line pt-12 lg:grid-cols-12">
          <div className="ps-2 lg:col-span-4">
            <Stamp label={ui.certs_stamp} detail={[...new Set(about.certifications.map((c) => c.issuer))].join(", ")} className="px-5 py-3 text-[40px]" />
          </div>
          <div className="lg:col-span-8">
            <h3 className="t-display text-[28px]">{ui.certs}</h3>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {about.certifications.map((c) => (
                <li key={c.name} className="flex flex-col justify-between gap-x-6 gap-y-0.5 py-3 sm:flex-row sm:items-baseline">
                  <span className="font-bold">{c.name}</span>
                  <span className="shrink-0 t-small text-subtle">{c.issuer}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
