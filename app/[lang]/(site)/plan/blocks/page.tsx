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
import { wrap } from "@/components/ui/styles";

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
      <PlanHeader title="The timeline" lead="15 study blocks and 7 rest weeks. Each block's project builds on the ones before it, ending in the design-doc capstone." />
      <StoreNotice show={storeError} />
      <div className={`${wrap} space-y-14`}>
        <Gantt entries={sched} base={base} today={today} />

        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`phase-${g.id}`}>
            <h2 id={`phase-${g.id}`} className="t-display mt-2 text-[clamp(32px,4vw,48px)]">{g.title}</h2>
            <p className="mt-2 t-small text-subtle">{g.range}</p>
            {g.goal && <p className="mt-3 max-w-[760px] text-subtle">{g.goal}</p>}

            <ol className="mt-8 ms-2 border-s-2 border-dashed border-edge">
              {g.entries.map((e) => {
                const status = statusOf(e, progress, today);
                const dot = status === "done" ? "bg-stamp" : status === "in_progress" ? "bg-carbon" : "bg-desk border-2 border-edge";
                if (e.type === "rest") {
                  return (
                    <li key={e.id} className="relative py-3 pl-6">
                      <span aria-hidden="true" className={`absolute top-[15px] -start-[8px] h-3.5 w-3.5 rounded-chip ${dot}`} />
                      <p className="t-small text-subtle">
                        Week {e.weekStart} · {fmtRange(e.start, e.end)} · Rest week
                      </p>
                    </li>
                  );
                }
                const p = blockProgress(e, progress);
                return (
                  <li key={e.id} className="relative pb-6 pl-6">
                    <span aria-hidden="true" className={`absolute top-[20px] -start-[9px] h-4 w-4 rounded-chip ${dot}`} />
                    <Link href={`${base}/blocks/${e.id}`} className="group block rounded-paper bg-sheet p-5 ">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="t-small text-subtle">
                            Weeks {e.weekStart}–{e.weekEnd} · {fmtRange(e.start, e.end)}
                            {e.shifted && <span className="ms-2 font-bold text-ink">Moved (planned {fmtRange(e.plannedStart, e.plannedEnd)})</span>}
                          </p>
                          <h3 className="mt-1 t-display text-[28px] leading-[1.05] font-bold group-hover:text-carbon">{e.title}</h3>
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
