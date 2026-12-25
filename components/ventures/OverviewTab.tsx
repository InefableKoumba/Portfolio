"use client";

import { CheckCircle2, Layers, ListChecks, Wallet } from "lucide-react";
import { computeFinances, computeReadiness, formatMoney } from "@/lib/ventures/metrics";
import type { Currency, Venture, VentureStage } from "@/lib/ventures/types";
import { Card, input, ProgressBar } from "@/components/plan/ui";

const STAGES: { value: VentureStage; label: string }[] = [
  { value: "idea", label: "Idea" },
  { value: "validation", label: "Validation" },
  { value: "building", label: "Building" },
  { value: "live", label: "Live" },
  { value: "paused", label: "Paused" },
];

export default function OverviewTab({
  venture,
  onChange,
  onNavigate,
}: {
  venture: Venture;
  onChange: (updater: (v: Venture) => Venture) => void;
  onNavigate: (tab: "overview" | "canvas" | "tasks" | "finances") => void;
}) {
  const readiness = computeReadiness(venture);
  const finances = computeFinances(venture, "base");
  const upcomingTasks = venture.tasks.filter((t) => t.status !== "done").slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-line bg-ink-2/70 p-5">
          <div className="flex items-center justify-between t-label text-subtle">
            <span>Task Progress</span>
            <CheckCircle2 className="h-4 w-4 text-momo" aria-hidden="true" />
          </div>
          <p className="t-display mt-3 text-4xl text-fg">
            {readiness.tasksTotal > 0 ? Math.round((readiness.tasksDone / readiness.tasksTotal) * 100) : 0}%
          </p>
          <div className="mt-3">
            <ProgressBar
              pct={readiness.tasksTotal > 0 ? readiness.tasksDone / readiness.tasksTotal : 0}
              label="Task completion progress"
              tone={readiness.tasksTotal > 0 && readiness.tasksDone === readiness.tasksTotal ? "ok" : "momo"}
            />
          </div>
          <p className="mt-2 t-label text-subtle">
            {readiness.tasksDone}/{readiness.tasksTotal} tasks done
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("tasks")}
          className="border border-line bg-ink-2/70 p-5 text-left transition-colors hover:border-momo"
        >
          <div className="flex items-center justify-between t-label text-subtle">
            <span>Open Tasks</span>
            <ListChecks className="h-4 w-4 text-momo" aria-hidden="true" />
          </div>
          <p className="t-display mt-3 text-4xl text-fg">
            {readiness.tasksTotal - readiness.tasksDone}
          </p>
          <p className="mt-2 text-[13px] text-muted">
            {readiness.tasksTotal - readiness.tasksDone === 0 ? "All tasks completed." : "View Kanban board →"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("finances")}
          className="border border-line bg-ink-2/70 p-5 text-left transition-colors hover:border-momo"
        >
          <div className="flex items-center justify-between t-label text-subtle">
            <span>Monthly Net (Base)</span>
            <Wallet className="h-4 w-4 text-momo" aria-hidden="true" />
          </div>
          <p className={`t-display mt-3 text-4xl ${finances.monthlyNet >= 0 ? "text-ok" : "text-thermal"}`}>
            {formatMoney(finances.monthlyNet, venture.currency)}
          </p>
          <p className="mt-2 t-label text-subtle">
            Burn {formatMoney(finances.monthlyBurn, venture.currency)} · Rev{" "}
            {formatMoney(finances.projectedMonthlyRevenue, venture.currency)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("canvas")}
          className="border border-line bg-ink-2/70 p-5 text-left transition-colors hover:border-momo"
        >
          <div className="flex items-center justify-between t-label text-subtle">
            <span>Operating Model</span>
            <Layers className="h-4 w-4 text-momo" aria-hidden="true" />
          </div>
          <p className="t-display mt-3 text-4xl text-fg">{venture.nodes.length}</p>
          <p className="mt-2 t-label text-subtle">
            {venture.edges.length} flows · {finances.breakEvenMonth ? `Break-even M${finances.breakEvenMonth}` : "No break-even yet"}
          </p>
        </button>
      </div>

      {/* Main 2-column grid */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        {/* Project Brief / Metadata */}
        <Card label="Project Identity & Stage">
          <div className="space-y-4">
            <div>
              <label htmlFor="overview-name" className="block t-label text-subtle">
                Project name
              </label>
              <input
                id="overview-name"
                type="text"
                value={venture.name}
                onChange={(e) => onChange((v) => ({ ...v, name: e.target.value }))}
                className={`${input} mt-1.5`}
              />
            </div>

            <div>
              <label htmlFor="overview-tagline" className="block t-label text-subtle">
                Thesis / Value proposition
              </label>
              <textarea
                id="overview-tagline"
                rows={3}
                value={venture.tagline}
                onChange={(e) => onChange((v) => ({ ...v, tagline: e.target.value }))}
                placeholder="What problem does this business solve, for whom, and what is the monetization model?"
                className={`${input} mt-1.5`}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="overview-stage" className="block t-label text-subtle">
                  Current stage
                </label>
                <select
                  id="overview-stage"
                  value={venture.stage}
                  onChange={(e) => onChange((v) => ({ ...v, stage: e.target.value as VentureStage }))}
                  className={`${input} mt-1.5`}
                >
                  {STAGES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="overview-currency" className="block t-label text-subtle">
                  Base currency
                </label>
                <select
                  id="overview-currency"
                  value={venture.currency}
                  onChange={(e) => onChange((v) => ({ ...v, currency: e.target.value as Currency }))}
                  className={`${input} mt-1.5`}
                >
                  <option value="XAF">XAF (FCFA)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
            </div>
          </div>
        </Card>

        {/* Next Tasks */}
        <Card
          label="Next Execution Tasks"
          aside={
            <button
              type="button"
              onClick={() => onNavigate("tasks")}
              className="t-label text-momo hover:underline"
            >
              Board →
            </button>
          }
        >
          {upcomingTasks.length === 0 ? (
            <p className="text-[14px] text-muted">No open tasks. Add tasks in the Tasks tab.</p>
          ) : (
            <ul className="space-y-2">
              {upcomingTasks.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 border border-line bg-ink px-3.5 py-2.5">
                  <span className="flex items-center gap-2 text-[14px] text-fg">
                    <ListChecks className="h-3.5 w-3.5 text-momo" aria-hidden="true" />
                    {t.title}
                  </span>
                  <span className="t-label text-subtle">{t.status.replace("_", " ")}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
