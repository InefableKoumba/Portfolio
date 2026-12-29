import type { Metadata } from "next";
import Link from "next/link";
import { loadPlan } from "@/lib/plan/load";
import { ELECTIVES } from "@/lib/plan/data";
import { AFTER_CORE, CHANGES, RHYTHM, RHYTHM_NOTES, RULES, SUMMARY } from "@/lib/plan/content";
import { fmtRange } from "@/lib/plan/dates";
import { ElectiveToggle } from "@/components/plan/BlockForms";
import PlanHeader from "../PlanHeader";
import { wrap } from "@/components/ui/styles";

export const metadata: Metadata = { title: "About the plan" };

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="t-display text-[clamp(32px,4vw,48px)]">
      {children}
    </h2>
  );
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const { owner, sched } = await loadPlan();
  const base = `/${lang}/plan`;

  return (
    <>
      <PlanHeader title="How the plan works" lead={SUMMARY} />
      <div className={`${wrap} space-y-20`}>
        <section aria-labelledby="changes">
          <H2 id="changes">Changes from the original roadmap</H2>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-edge t-label text-subtle">
                  <th scope="col" className="py-3 pr-6 ">Change</th>
                  <th scope="col" className="py-3 ">Why</th>
                </tr>
              </thead>
              <tbody>
                {CHANGES.map((c) => (
                  <tr key={c.change} className="border-b border-line align-top">
                    <td className="py-4 pr-6 text-ink">{c.change}</td>
                    <td className="py-4 text-subtle">{c.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="rhythm">
          <H2 id="rhythm">Daily rhythm</H2>
          <p className="mt-4 text-subtle">Monday to Saturday, three blocks totalling 5 hours. Sunday is off.</p>
          <ol className="mt-8 divide-y divide-line border-y border-line">
            {RHYTHM.map((r) => (
              <li key={r.block} className="grid gap-1 py-4 sm:grid-cols-[180px_90px_1fr] sm:gap-4">
                <span className="font-bold">{r.block}</span>
                <span className="tabular-nums text-subtle">{r.length}</span>
                <span className="text-subtle">{r.what}</span>
              </li>
            ))}
          </ol>
          <dl className="mt-8 grid gap-5 sm:grid-cols-2">
            {RHYTHM_NOTES.map((n) => (
              <div key={n.label} className="border-s-[3px] border-carbon ps-4">
                <dt className="t-label text-subtle">{n.label}</dt>
                <dd className="mt-1 text-subtle">{n.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="rules">
          <H2 id="rules">Rules for staying on track</H2>
          <ol className="mt-8 space-y-5">
            {RULES.map((r, i) => (
              <li key={i} className="grid grid-cols-[44px_1fr] gap-3">
                <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-chip bg-copy t-display text-[22px] leading-none">{i + 1}</span>
                <p className="pt-1 text-[17px] leading-relaxed text-subtle">{r}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="electives">
          <H2 id="electives">After the core plan</H2>
          <p className="mt-4 max-w-[760px] text-subtle">{AFTER_CORE}</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {ELECTIVES.map((el) => {
              const active = sched.find((e) => e.id === el.id);
              return (
                <li key={el.id} className="flex flex-col rounded-paper bg-sheet p-5">
                  <p className="t-small text-subtle">{el.duration}</p>
                  <h3 className="mt-1 t-display text-[26px] leading-[1.1] font-bold">{el.title}</h3>
                  <p className="mt-2 flex-1 text-[15px] text-subtle">Pick it if: {el.pickIf}</p>
                  {active && (
                    <p className="mt-4 text-[14px]">
                      <Link href={`${base}/blocks/${el.id}`} className="text-link">Scheduled {fmtRange(active.start, active.end)}</Link>
                    </p>
                  )}
                  {owner && (
                    <div className="mt-4">
                      <ElectiveToggle id={el.id} active={Boolean(active)} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
