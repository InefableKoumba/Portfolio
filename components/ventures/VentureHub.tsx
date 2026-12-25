"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState } from "react";
import { ArrowUpRight, KeyRound, Layers, Plus, Search, TrendingUp, X } from "lucide-react";
import { createVentureAction, type VentureActionResult } from "@/lib/ventures/actions";
import { computeFinances, computeReadiness, formatMoney } from "@/lib/ventures/metrics";
import type { Currency, Venture, VentureStage } from "@/lib/ventures/types";
import { btn, btnPrimary, input, ProgressBar } from "@/components/plan/ui";

const STAGES: { value: VentureStage | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "idea", label: "Idea" },
  { value: "validation", label: "Validation" },
  { value: "building", label: "Building" },
  { value: "live", label: "Live" },
  { value: "paused", label: "Paused" },
];

const STAGE_STYLE: Record<VentureStage, string> = {
  idea: "border-line-strong text-muted",
  validation: "border-momo/60 text-momo",
  building: "border-fg/50 text-fg",
  live: "border-ok/70 text-ok",
  paused: "border-thermal/50 text-thermal",
};

export default function VentureHub({ ventures, lang }: { ventures: Venture[]; lang: string }) {
  const [stageFilter, setStageFilter] = useState<VentureStage | "all">("all");
  const [query, setQuery] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [createState, createAction, creating] = useActionState<VentureActionResult, FormData>(createVentureAction, {});

  const enriched = useMemo(
    () =>
      ventures.map((v) => ({
        venture: v,
        readiness: computeReadiness(v),
        finances: computeFinances(v, "base"),
      })),
    [ventures]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched.filter(({ venture }) => {
      if (stageFilter !== "all" && venture.stage !== stageFilter) return false;
      if (q && !`${venture.name} ${venture.tagline}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [enriched, stageFilter, query]);

  const totals = useMemo(() => {
    const count = enriched.length;
    const avgReadiness = count > 0 ? enriched.reduce((s, e) => s + e.readiness.score, 0) / count : 0;
    const totalBlockers = enriched.reduce((s, e) => s + e.readiness.openBlockers, 0);
    const openTasks = enriched.reduce((s, e) => s + (e.readiness.tasksTotal - e.readiness.tasksDone), 0);
    return { count, avgReadiness, totalBlockers, openTasks };
  }, [enriched]);

  const openModal = () => dialogRef.current?.showModal();
  const closeModal = () => dialogRef.current?.close();

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-10 md:px-10 md:py-14">
      {/* Header */}
      <header className="relative overflow-hidden border-b border-line pb-10">
        <div
          aria-hidden="true"
          className="dot-matrix pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 t-label text-muted">
              <span className="text-momo">01</span>
              <span aria-hidden="true" className="h-px w-10 bg-line-strong" />
              <span>Solo Venture Operating System</span>
            </p>
            <h1 className="t-display mt-4 text-[clamp(34px,4.8vw,64px)] text-fg">
              Business <span className="t-em text-momo">Studio</span>
            </h1>
            <p className="mt-4 max-w-[680px] text-[16px] leading-relaxed text-muted">
              Map how each project operates on a zoomable canvas, track requirements and missing keys, plan execution
              tasks, and model expenses against projected revenues.
            </p>
          </div>
          <button type="button" onClick={openModal} className={btnPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New business project
          </button>
        </div>

        {/* Portfolio KPI Strip */}
        <dl className="relative mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="border border-line bg-ink-2/80 p-4">
            <dt className="t-label text-subtle">Projects</dt>
            <dd className="t-display mt-2 text-4xl text-fg">{totals.count}</dd>
          </div>
          <div className="border border-line bg-ink-2/80 p-4">
            <dt className="t-label text-subtle">Avg Readiness</dt>
            <dd className="t-display mt-2 text-4xl text-momo">{Math.round(totals.avgReadiness * 100)}%</dd>
          </div>
          <div className="border border-line bg-ink-2/80 p-4">
            <dt className="t-label text-subtle">Launch Blockers</dt>
            <dd className={`t-display mt-2 text-4xl ${totals.totalBlockers > 0 ? "text-thermal" : "text-ok"}`}>
              {totals.totalBlockers}
            </dd>
          </div>
          <div className="border border-line bg-ink-2/80 p-4">
            <dt className="t-label text-subtle">Open Tasks</dt>
            <dd className="t-display mt-2 text-4xl text-fg">{totals.openTasks}</dd>
          </div>
        </dl>
      </header>

      {/* Filter bar */}
      <search className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label htmlFor="venture-stage-filter" className="t-label shrink-0 text-subtle">
            Stage
          </label>
          <select
            id="venture-stage-filter"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as VentureStage | "all")}
            className="min-w-[180px]"
          >
            {STAGES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-subtle"
            aria-hidden="true"
          />
          <label htmlFor="venture-search" className="sr-only">
            Search projects
          </label>
          <input
            id="venture-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter projects..."
            className={`${input} pl-9`}
          />
        </div>
      </search>

      {/* Venture Dossier Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 border border-dashed border-line-strong bg-ink-2/40 px-6 py-16 text-center">
          <p className="t-display text-3xl text-fg">
            {ventures.length === 0 ? "No business projects yet" : "No projects match this filter"}
          </p>
          <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">
            {ventures.length === 0
              ? "Create your first business project to open the Operations Canvas, Requirements, Missing Keys, Tasks, and Financial Ledger."
              : "Try another stage or clear your search query."}
          </p>
          {ventures.length === 0 && (
            <button type="button" onClick={openModal} className={`${btnPrimary} mt-6`}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create first project
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(({ venture, readiness, finances }) => (
            <Link
              key={venture.id}
              href={`/${lang}/ventures/${venture.id}`}
              className="group flex flex-col border border-line bg-ink-2/70 transition-colors hover:border-momo"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
                <span className={`border px-2 py-0.5 t-label ${STAGE_STYLE[venture.stage]}`}>{venture.stage}</span>
                <span className="flex items-center gap-1 t-label text-subtle transition-colors group-hover:text-momo">
                  Open workspace <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="t-display text-3xl text-fg group-hover:text-momo transition-colors">{venture.name}</h2>
                <p className="mt-2 line-clamp-2 text-[14px] text-muted">
                  {venture.tagline || "No thesis written yet."}
                </p>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between t-label">
                    <span className="text-subtle">Launch Readiness</span>
                    <span className="text-fg">{Math.round(readiness.score * 100)}%</span>
                  </div>
                  <ProgressBar
                    pct={readiness.score}
                    label={`${venture.name} readiness`}
                    tone={readiness.score >= 0.8 ? "ok" : "momo"}
                  />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[13px]">
                  <div>
                    <span className="t-label block text-subtle">Monthly Burn</span>
                    <span className="mt-0.5 block font-mono text-fg">
                      {formatMoney(finances.monthlyBurn, venture.currency)}
                    </span>
                  </div>
                  <div>
                    <span className="t-label block text-subtle">Target Rev / mo</span>
                    <span
                      className={`mt-0.5 block font-mono ${
                        finances.projectedMonthlyRevenue >= finances.monthlyBurn && finances.projectedMonthlyRevenue > 0
                          ? "text-ok"
                          : "text-momo"
                      }`}
                    >
                      {formatMoney(finances.projectedMonthlyRevenue, venture.currency)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-3 t-label text-subtle">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    {venture.nodes.length} nodes
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      readiness.openBlockers > 0 ? "text-thermal" : "text-ok"
                    }`}
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    {readiness.openBlockers} blockers
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {readiness.tasksDone}/{readiness.tasksTotal} tasks
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Native <dialog> modal for creating a venture */}
      <dialog
        ref={dialogRef}
        aria-labelledby="new-venture-title"
        className="m-auto w-[min(94vw,540px)] border border-line-strong bg-ink-2 p-0 text-fg shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h1 id="new-venture-title" className="t-display text-2xl text-fg">
            New <span className="t-em text-momo">Project</span>
          </h1>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close dialog"
            className="flex h-9 w-9 items-center justify-center border border-line text-muted hover:border-momo hover:text-fg"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form action={createAction} className="space-y-5 p-6">
          <input type="hidden" name="lang" value={lang} />

          <div>
            <label htmlFor="new-venture-name" className="block t-label text-subtle">
              Project name <span className="text-thermal">*</span>
            </label>
            <input
              id="new-venture-name"
              name="name"
              type="text"
              required
              maxLength={100}
              autoFocus
              placeholder="e.g. KioskPay SaaS, Urban Logistics..."
              className={`${input} mt-2`}
            />
          </div>

          <div>
            <label htmlFor="new-venture-tagline" className="block t-label text-subtle">
              One-line thesis / value proposition
            </label>
            <textarea
              id="new-venture-tagline"
              name="tagline"
              rows={2}
              maxLength={240}
              placeholder="Who it serves, what problem it solves, and how it makes money."
              className={`${input} mt-2`}
            />
          </div>

          <fieldset>
            <legend className="t-label text-subtle">Base currency</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["XAF", "EUR", "USD"] as Currency[]).map((c, idx) => (
                <label
                  key={c}
                  className="flex min-h-11 cursor-pointer items-center justify-center gap-2 border border-line-strong bg-ink px-3 t-label text-fg has-[:checked]:border-momo has-[:checked]:bg-momo/15 has-[:checked]:text-momo"
                >
                  <input type="radio" name="currency" value={c} defaultChecked={idx === 0} className="accent-momo" />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>

          {createState.error && (
            <p role="alert" className="text-[14px] text-thermal">
              {createState.error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
            <button type="button" onClick={closeModal} className={btn}>
              Cancel
            </button>
            <button type="submit" disabled={creating} className={btnPrimary}>
              {creating ? "Creating..." : "Create & open canvas"}
            </button>
          </div>
        </form>
      </dialog>
    </main>
  );
}
