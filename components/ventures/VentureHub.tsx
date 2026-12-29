"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState } from "react";
import { KeyIcon, MagnifyingGlassIcon, PlusIcon, StackIcon, TrendUpIcon, XIcon } from "@phosphor-icons/react";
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
  idea: "border-transparent bg-desk text-subtle",
  validation: "border-transparent bg-canary text-ink",
  building: "border-transparent bg-copy text-ink",
  live: "border-stamp text-stamp",
  paused: "border-red text-red",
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
    <div className="mx-auto max-w-[1440px] px-4 py-10 md:px-6 md:py-14">
      {/* Header */}
      <header>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="t-display text-[clamp(40px,6vw,68px)]">
              Business studio
            </h1>
            <p className="mt-4 max-w-[680px] text-[18px] leading-[1.55]">
              Map how each project operates on a zoomable canvas, track requirements and missing keys, plan execution
              tasks, and model expenses against projected revenues.
            </p>
          </div>
          <button type="button" onClick={openModal} className={btnPrimary}>
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
            New business project
          </button>
        </div>

        {/* One ruled ledger of totals */}
        <dl className="mt-8 grid-cols-2 md:grid-cols-4 grid gap-px overflow-hidden rounded-paper bg-line">
          <div className="bg-sheet p-5">
            <dt className="t-label text-subtle">Projects</dt>
            <dd className="t-display mt-2 text-4xl text-ink">{totals.count}</dd>
          </div>
          <div className="bg-sheet p-5">
            <dt className="t-label text-subtle">Average readiness</dt>
            <dd className="t-display mt-2 text-4xl">{Math.round(totals.avgReadiness * 100)}%</dd>
          </div>
          <div className="bg-sheet p-5">
            <dt className="t-label text-subtle">Launch blockers</dt>
            <dd className={`t-display mt-2 text-4xl ${totals.totalBlockers > 0 ? "text-red" : "text-stamp"}`}>
              {totals.totalBlockers}
            </dd>
          </div>
          <div className="bg-sheet p-5">
            <dt className="t-label text-subtle">Open tasks</dt>
            <dd className="t-display mt-2 text-4xl text-ink">{totals.openTasks}</dd>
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
          <MagnifyingGlassIcon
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
        <div className="mt-10 rounded-paper bg-sheet px-6 py-12">
          <p className="t-display text-3xl text-ink">
            {ventures.length === 0 ? "No business projects yet" : "No projects match this filter"}
          </p>
          <p className="mt-3 max-w-[56ch] text-[15px] text-subtle">
            {ventures.length === 0
              ? "Create your first business project to open the operations canvas, requirements, missing keys, tasks and financial ledger."
              : "Try another stage or clear your search query."}
          </p>
          {ventures.length === 0 && (
            <button type="button" onClick={openModal} className={`${btnPrimary} mt-6`}>
              <PlusIcon className="h-4 w-4" aria-hidden="true" />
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
              className="group flex flex-col rounded-paper bg-sheet"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
                <span className={`rounded-chip border px-2 py-0.5 t-label capitalize ${STAGE_STYLE[venture.stage]}`}>{venture.stage}</span>
                <span className="flex items-center gap-1 t-label text-subtle transition-colors group-hover:text-carbon">
                  Open workspace
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="t-display text-[34px] leading-none group-hover:text-carbon">{venture.name}</h2>
                <p className="mt-2 line-clamp-2 text-[14px] text-subtle">
                  {venture.tagline || "No thesis written yet."}
                </p>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between t-label">
                    <span className="text-subtle">Launch readiness</span>
                    <span className="text-ink">{Math.round(readiness.score * 100)}%</span>
                  </div>
                  <ProgressBar
                    pct={readiness.score}
                    label={`${venture.name} readiness`}
                    tone={readiness.score >= 0.8 ? "done" : "meter"}
                  />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[14px]">
                  <div>
                    <span className="t-label block text-subtle">Monthly burn</span>
                    <span className="mt-0.5 block tabular-nums text-ink">
                      {formatMoney(finances.monthlyBurn, venture.currency)}
                    </span>
                  </div>
                  <div>
                    <span className="t-label block text-subtle">Target revenue / mo</span>
                    <span
                      className={`mt-0.5 block tabular-nums ${
                        finances.projectedMonthlyRevenue >= finances.monthlyBurn && finances.projectedMonthlyRevenue > 0
                          ? "text-stamp"
                          : "text-carbon"
                      }`}
                    >
                      {formatMoney(finances.projectedMonthlyRevenue, venture.currency)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-3 t-label text-subtle">
                  <span className="inline-flex items-center gap-1.5">
                    <StackIcon className="h-4 w-4" aria-hidden="true" />
                    {venture.nodes.length} nodes
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      readiness.openBlockers > 0 ? "text-red" : "text-stamp"
                    }`}
                  >
                    <KeyIcon className="h-4 w-4" aria-hidden="true" />
                    {readiness.openBlockers} {readiness.openBlockers === 1 ? "blocker" : "blockers"}
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1.5">
                    <TrendUpIcon className="h-4 w-4" aria-hidden="true" />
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
        className="m-auto w-[min(94vw,540px)] rounded-control border border-edge bg-sheet p-0 text-ink dialog-shadow"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h1 id="new-venture-title" className="t-display text-2xl text-ink">
            New project
          </h1>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close dialog"
            className="flex h-9 w-9 items-center justify-center rounded-control border border-line text-subtle hover:border-carbon hover:text-ink"
          >
            <XIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form action={createAction} className="space-y-5 p-6">
          <input type="hidden" name="lang" value={lang} />

          <div>
            <label htmlFor="new-venture-name" className="block t-label text-subtle">
              Project name <span className="text-red">*</span>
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
                  className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border border-edge bg-sheet px-3 t-label has-[:checked]:border-carbon has-[:checked]:bg-copy"
                >
                  <input type="radio" name="currency" value={c} defaultChecked={idx === 0} className="accent-carbon" />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>

          {createState.error && (
            <p role="alert" className="text-[14px] text-red">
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
    </div>
  );
}
