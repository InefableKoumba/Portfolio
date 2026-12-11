import type { Metadata } from "next";
import Link from "next/link";
import { loadPlan } from "@/lib/plan/load";
import { PHASES } from "@/lib/plan/data";
import { fmtRange } from "@/lib/plan/dates";
import { blockProgress, statusOf } from "@/lib/plan/schedule";
import { ProgressBar, StatusChip } from "@/components/plan/ui";
import Gantt from "@/components/plan/Gantt";
import PlanHeader from "../PlanHeader";
import StoreNotice from "../StoreNotice";

export const metadata: Metadata = { title: "Blocks" };

export default async function BlocksPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const { progress, today, sched, storeError } = await loadPlan();
  const base = `/${lang}/plan`;
  const groups = [
    ...PHASES.map((p) => ({ id: p.id, title: p.title, range: p.range, goal: p.goal, entries: sched.filter((e) => e.phase === p.id) })),
    { id: "electives", title: "Electives", range: "After the core plan", goal: "", entries: sched.filter((e) => e.type === "elective") },
  ].filter((g) => g.entries.length);

  return (
    <>
      <PlanHeader kicker="Blocks" title="The" em="timeline" lead="15 study blocks and 7 rest weeks. Each block's project builds on the ones before it, ending in the design-doc capstone." />
      <StoreNotice show={storeError} />
      <div className="mx-auto max-w-[1440px] space-y-14 px-5 md:px-10">
        <Gantt entries={sched} base={base} today={today} />

        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`phase-${g.id}`}>
            <p className="t-label text-momo">{g.range}</p>
            <h2 id={`phase-${g.id}`} className="t-display mt-2 text-[clamp(30px,4vw,52px)] text-fg">{g.title}</h2>
            {g.goal && <p className="mt-3 max-w-[760px] text-muted">{g.goal}</p>}

            <ol className="mt-8 border-l border-line-strong">
              {g.entries.map((e) => {
                const status = statusOf(e, progress, today);
                const dot = status === "done" ? "bg-ok" : status === "in_progress" ? "bg-momo" : "bg-ink border border-line-strong";
                if (e.type === "rest") {
                  return (
                    <li key={e.id} className="relative py-3 pl-6">
                      <span aria-hidden="true" className={`absolute top-[18px] -left-[5px] h-2.5 w-2.5 rounded-full ${dot}`} />
                      <p className="t-label text-subtle">
                        Week {e.weekStart} · {fmtRange(e.start, e.end)} · Rest week
                      </p>
                    </li>
                  );
                }
                const p = blockProgress(e, progress);
                return (
                  <li key={e.id} className="relative pb-6 pl-6">
                    <span aria-hidden="true" className={`absolute top-[22px] -left-[6px] h-3 w-3 rounded-full ${dot}`} />
                    <Link href={`${base}/blocks/${e.id}`} className="group block border border-line bg-ink-2/60 p-5 transition-colors hover:border-line-strong">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="t-label text-subtle">
                            Weeks {e.weekStart}–{e.weekEnd} · {fmtRange(e.start, e.end)}
                            {e.shifted && <span className="ml-2 text-momo">Moved (planned {fmtRange(e.plannedStart, e.plannedEnd)})</span>}
                          </p>
                          <h3 className="mt-2 text-[20px] text-fg transition-colors group-hover:text-momo">{e.title}</h3>
                        </div>
                        <StatusChip status={status} />
                      </div>
                      <div className="mt-4 flex items-center gap-3">
                        <ProgressBar pct={p.pct} label={`${e.title} progress`} />
                        <span className="t-label shrink-0 text-subtle">{p.done}/{p.total}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
