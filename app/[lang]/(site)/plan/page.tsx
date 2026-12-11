import Link from "next/link";
import { loadPlan } from "@/lib/plan/load";
import { buildCalendar } from "@/lib/plan/calendar";
import { HOURS, RHYTHM, RHYTHM_NOTES, RULES } from "@/lib/plan/content";
import { diffDays, fmtDate, fmtFull, isSunday, weekday } from "@/lib/plan/dates";
import { TOTAL_WEEKS } from "@/lib/plan/data";
import {
  blockProgress, isRestDay, overallProgress, scheduleState, statusOf, streak, weekHours, weekOf,
} from "@/lib/plan/schedule";
import { Card, ProgressBar, RuleHint, StatusChip } from "@/components/plan/ui";
import DayLogForm from "@/components/plan/DayLogForm";
import ShiftPanel from "@/components/plan/ShiftPanel";
import Heatmap, { Legend } from "@/components/plan/Heatmap";
import PlanHeader from "./PlanHeader";
import StoreNotice from "./StoreNotice";

export default async function PlanDashboard({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const { owner, progress, today, sched, storeError } = await loadPlan();
  const base = `/${lang}/plan`;

  const core = sched.filter((e) => e.type !== "elective");
  const state = scheduleState(sched, progress, today);
  const overall = overallProgress(progress);
  const totalWeeks = Math.max(TOTAL_WEEKS, weekOf(core[core.length - 1].end));
  const week = weekOf(today);
  const started = state.kind !== "countdown";

  const expected = state.kind === "active" ? state.expected : null;
  const current = state.kind === "active" ? (state.actual ?? null) : state.kind === "countdown" ? core[0] : null;
  const currentProgress = current ? blockProgress(current, progress) : null;
  const idx = current ? sched.indexOf(current) : -1;
  const next = idx >= 0 ? sched.slice(idx + 1).find((e) => e.type !== "rest") : null;
  const sunday = isSunday(today);
  const restDay = started && isRestDay(today, sched);
  const inRestWeek = expected?.type === "rest";

  const fromWeek = started ? Math.max(1, week - 11) : 1;
  const preview = buildCalendar(sched, progress, today, { fromWeek, toWeek: fromWeek + 15 });

  let badge: { text: string; cls: string };
  if (state.kind === "countdown") badge = { text: `Starts in ${state.days} day${state.days === 1 ? "" : "s"}`, cls: "border-momo/60 text-momo" };
  else if (state.kind === "complete") badge = { text: "Core plan complete → Electives", cls: "border-ok/60 text-ok" };
  else if (state.slipWeeks === 0) badge = { text: "On track", cls: "border-ok/60 text-ok" };
  else if (state.slipWeeks < 0) badge = { text: `${-state.slipWeeks} week${state.slipWeeks === -1 ? "" : "s"} behind`, cls: "border-thermal/60 text-thermal" };
  else badge = { text: `${state.slipWeeks} week${state.slipWeeks === 1 ? "" : "s"} ahead`, cls: "border-ok/60 text-ok" };

  return (
    <div className={owner && started ? "pb-40 md:pb-0" : ""}>
      <PlanHeader kicker="Dashboard" title="Where I am" em="now" lead="A 20-month plan to become a deep systems and infrastructure engineer, January 2027 to August 2028, 5 hours a day, 6 days a week." />
      <StoreNotice show={storeError} />

      <div className="mx-auto grid max-w-[1440px] gap-5 px-5 md:px-10 lg:grid-cols-3">
        {/* Today */}
        <Card label="Today" className="lg:col-span-2" aside={<span className={`border px-2 py-0.5 ${badge.cls}`}>{badge.text}</span>}>
          <p className="t-display text-[clamp(32px,4vw,52px)] normal-case text-fg">{fmtFull(today)}</p>
          {state.kind === "countdown" ? (
            <p className="mt-3 text-[17px] text-muted">
              The plan starts on Monday 4 January 2027 with <Link href={`${base}/blocks/${core[0].id}`} className="text-link text-fg">{core[0].title}</Link>.
            </p>
          ) : state.kind === "complete" ? (
            <p className="mt-3 text-[17px] text-muted">
              The core plan is done. Next: open-source work and one elective at a time. <Link href={`${base}/about#electives`} className="text-link text-fg">See electives</Link>.
            </p>
          ) : (
            <p className="mt-3 text-[17px] text-muted">
              Week <span className="text-fg">{week}</span> of {totalWeeks} ·{" "}
              {expected && (
                <Link href={`${base}/blocks/${expected.id}`} className="text-link text-fg">
                  {expected.title}
                </Link>
              )}
            </p>
          )}

          {state.kind === "active" && state.warn && (
            <p role="status" className="mt-4 border-l-2 border-thermal pl-3 text-[15px] text-thermal">
              Less than a quarter of this block&apos;s time is left and under half of it is done. Consider pushing the schedule back.
            </p>
          )}

          {started && state.kind !== "complete" && (
            <div className="mt-6">
              {sunday ? (
                <div className="space-y-3">
                  <p className="t-display text-[28px] text-fg">Day off</p>
                  <RuleHint n={2} text={RULES[1]} />
                </div>
              ) : inRestWeek ? (
                <div className="space-y-3">
                  <p className="t-display text-[28px] text-fg">Rest week — finish, write up, review</p>
                  <RuleHint n={2} text={RULES[1]} />
                </div>
              ) : (
                <>
                  <p className="t-label text-subtle">Today&apos;s sessions</p>
                  <ol className="mt-3 divide-y divide-line border-y border-line">
                    {RHYTHM.map((r) => (
                      <li key={r.block} className="grid grid-cols-[72px_1fr] gap-3 py-3 sm:grid-cols-[72px_160px_1fr]">
                        <span className="t-label pt-0.5 text-momo">{r.length}</span>
                        <span className="text-fg">{r.block}</span>
                        <span className="col-start-2 text-[14px] text-muted sm:col-start-auto">{r.what}</span>
                      </li>
                    ))}
                  </ol>
                  {weekday(today) === 5 && <p className="mt-3 text-[14px] text-muted">{RHYTHM_NOTES[0].label}: {RHYTHM_NOTES[0].text}</p>}
                  <p className="mt-2 text-[14px] text-subtle">{RHYTHM_NOTES[1].label}: {RHYTHM_NOTES[1].text}</p>
                </>
              )}
            </div>
          )}

          {owner && started && (
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-ink/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur md:static md:mt-6 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
              <DayLogForm date={today} log={progress.dayLogs[today]} title={restDay ? "Log today (rest day)" : "Log today"} />
            </div>
          )}
        </Card>

        {/* Status column */}
        <div className="grid content-start gap-5">
          <Card label="Overall progress">
            <p className="t-display text-[56px] text-fg">{Math.round(overall.pct * 100)}%</p>
            <div className="mt-3">
              <ProgressBar pct={overall.pct} label="Overall progress" />
            </div>
            <p className="mt-2 t-label text-subtle">
              {overall.done} of {overall.total} checklist items
            </p>
          </Card>
          <Card label="This week">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="t-display text-[44px] text-fg">{streak(progress, sched, today)}</p>
                <p className="t-label text-subtle">Day streak</p>
              </div>
              <div>
                <p className="t-display text-[44px] text-fg">
                  {weekHours(progress, today)}
                  <span className="text-[22px] text-subtle">/{HOURS.weekTarget}</span>
                </p>
                <p className="t-label text-subtle">Hours</p>
              </div>
            </div>
            <div className="mt-4">
              <ProgressBar pct={Math.min(1, weekHours(progress, today) / HOURS.weekTarget)} label="Hours this week" tone="ok" />
            </div>
          </Card>
        </div>

        {/* Current block */}
        {current && currentProgress && (
          <Card label={state.kind === "countdown" ? "First block" : "Current block"} className="lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`${base}/blocks/${current.id}`} className="text-[22px] text-fg hover:text-momo">
                  {current.title}
                </Link>
                <p className="mt-1 t-label text-subtle">
                  Weeks {current.weekStart}–{current.weekEnd} · {fmtDate(current.start)} – {fmtDate(current.end)}
                </p>
              </div>
              <StatusChip status={statusOf(current, progress, today)} />
            </div>
            <div className="mt-5">
              <ProgressBar pct={currentProgress.pct} label={`${current.title} progress`} />
            </div>
            <p className="mt-2 t-label text-subtle">
              {currentProgress.done} of {currentProgress.total} items
              {started && ` · ${Math.max(0, diffDays(today, current.end) + 1)} days left`}
            </p>
          </Card>
        )}

        {next && (
          <Card label="Next up">
            <Link href={`${base}/blocks/${next.id}`} className="text-[19px] text-fg hover:text-momo">
              {next.title}
            </Link>
            <p className="mt-1 t-label text-subtle">Starts {fmtDate(next.start)}</p>
          </Card>
        )}

        <Card label="Recent weeks" className="lg:col-span-3" aside={<Link href={`${base}/calendar`} className="hover:text-fg">Full calendar →</Link>}>
          <Heatmap model={preview} owner={owner} compact />
          <div className="mt-2">
            <Legend />
          </div>
        </Card>

        {owner && started && state.kind !== "complete" && (
          <Card label="Reschedule" className="lg:col-span-3">
            <ShiftPanel shifts={progress.shifts} rule={RULES[0]} />
          </Card>
        )}
      </div>
    </div>
  );
}
