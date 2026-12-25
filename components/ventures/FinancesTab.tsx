"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { computeFinances, formatMoney, makeId } from "@/lib/ventures/metrics";
import type { ExpenseItem, ExpenseType, FinanceScenario, RevenueStream, Venture } from "@/lib/ventures/types";
import { btnPrimary, Card, input } from "@/components/plan/ui";

const SCENARIOS: { value: FinanceScenario; label: string; hint: string }[] = [
  { value: "conservative", label: "Conservative", hint: "0.6×" },
  { value: "base", label: "Base", hint: "1.0×" },
  { value: "optimistic", label: "Optimistic", hint: "1.5×" },
];

const EXPENSE_LABELS: Record<ExpenseType, string> = {
  capex: "One-time (CapEx)",
  opex: "Monthly (OpEx)",
  cogs: "Variable (COGS/mo)",
};

export default function FinancesTab({
  venture,
  onChange,
}: {
  venture: Venture;
  onChange: (updater: (v: Venture) => Venture) => void;
}) {
  const [scenario, setScenario] = useState<FinanceScenario>("base");

  // Expense form
  const [expTitle, setExpTitle] = useState("");
  const [expType, setExpType] = useState<ExpenseType>("opex");
  const [expPlanned, setExpPlanned] = useState("");
  const [expActual, setExpActual] = useState("");
  const [expCategory, setExpCategory] = useState("Operations");

  // Revenue form
  const [revTitle, setRevTitle] = useState("");
  const [revPrice, setRevPrice] = useState("");
  const [revUnits, setRevUnits] = useState("");
  const [revActual, setRevActual] = useState("");

  const summary = computeFinances(venture, scenario);
  const maxCumAbs = Math.max(1, ...summary.projection12m.map((p) => Math.abs(p.cumulative)));

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim()) return;
    const item: ExpenseItem = {
      id: makeId("exp"),
      title: expTitle.trim(),
      type: expType,
      category: expCategory.trim() || "General",
      planned: Math.max(0, Number(expPlanned) || 0),
      actual: Math.max(0, Number(expActual) || 0),
      notes: "",
    };
    onChange((v) => ({ ...v, expenses: [item, ...v.expenses] }));
    setExpTitle("");
    setExpPlanned("");
    setExpActual("");
  };

  const addRevenue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revTitle.trim()) return;
    const item: RevenueStream = {
      id: makeId("rev"),
      title: revTitle.trim(),
      unitPrice: Math.max(0, Number(revPrice) || 0),
      monthlyUnits: Math.max(0, Number(revUnits) || 0),
      actualMonthly: Math.max(0, Number(revActual) || 0),
      notes: "",
    };
    onChange((v) => ({ ...v, revenues: [item, ...v.revenues] }));
    setRevTitle("");
    setRevPrice("");
    setRevUnits("");
    setRevActual("");
  };

  return (
    <div className="space-y-6">
      {/* Scenario Switcher + Top Financial KPIs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-ink-2/70 px-5 py-3.5">
        <label htmlFor="finance-scenario" className="t-label text-subtle">
          Revenue projection scenario
        </label>
        <select
          id="finance-scenario"
          value={scenario}
          onChange={(e) => setScenario(e.target.value as FinanceScenario)}
          className="min-w-[220px]"
        >
          {SCENARIOS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label} ({s.hint})
            </option>
          ))}
        </select>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="border border-line bg-ink-2/70 p-4">
          <dt className="t-label text-subtle">Startup CapEx</dt>
          <dd className="t-display mt-2 text-3xl text-fg">{formatMoney(summary.capexPlanned, venture.currency)}</dd>
          <p className="mt-1 t-label text-subtle">Actual: {formatMoney(summary.capexActual, venture.currency)}</p>
        </div>

        <div className="border border-line bg-ink-2/70 p-4">
          <dt className="t-label text-subtle">Monthly Burn</dt>
          <dd className="t-display mt-2 text-3xl text-thermal">{formatMoney(summary.monthlyBurn, venture.currency)}</dd>
          <p className="mt-1 t-label text-subtle">
            Incl. {formatMoney(summary.nodeMonthlyCosts, venture.currency)} from canvas
          </p>
        </div>

        <div className="border border-line bg-ink-2/70 p-4">
          <dt className="t-label text-subtle">Projected Rev / mo</dt>
          <dd className="t-display mt-2 text-3xl text-ok">
            {formatMoney(summary.projectedMonthlyRevenue, venture.currency)}
          </dd>
          <p className="mt-1 t-label text-subtle">
            Actual: {formatMoney(summary.actualMonthlyRevenue, venture.currency)}
          </p>
        </div>

        <div className="border border-line bg-ink-2/70 p-4">
          <dt className="t-label text-subtle">Monthly Net</dt>
          <dd className={`t-display mt-2 text-3xl ${summary.monthlyNet >= 0 ? "text-ok" : "text-thermal"}`}>
            {formatMoney(summary.monthlyNet, venture.currency)}
          </dd>
          <p className="mt-1 t-label text-subtle">
            Break-even: {summary.breakEvenMonth ? `Month ${summary.breakEvenMonth}` : "Beyond 12m"}
          </p>
        </div>

        <div className="border border-line bg-ink-2/70 p-4">
          <dt className="t-label text-subtle">Capital to Launch</dt>
          <dd className="t-display mt-2 text-3xl text-momo">{formatMoney(summary.capitalNeeded, venture.currency)}</dd>
          <p className="mt-1 t-label text-subtle">CapEx + 3m runway</p>
        </div>
      </dl>

      {/* Expenses & Revenue Streams side-by-side */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Expenses */}
        <Card label={`Expenses Ledger (${venture.expenses.length})`}>
          <form onSubmit={addExpense} className="space-y-3 border-b border-line pb-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="exp-title" className="block t-label text-subtle">
                  Expense item
                </label>
                <input
                  id="exp-title"
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="e.g. VPS, Domain, Legal fees, Ads"
                  className={`${input} mt-1`}
                />
              </div>
              <div>
                <label htmlFor="exp-type" className="block t-label text-subtle">
                  Cost type
                </label>
                <select
                  id="exp-type"
                  value={expType}
                  onChange={(e) => setExpType(e.target.value as ExpenseType)}
                  className={`${input} mt-1`}
                >
                  <option value="opex">Monthly Recurring (OpEx)</option>
                  <option value="capex">One-time Startup (CapEx)</option>
                  <option value="cogs">Variable Monthly (COGS)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="exp-cat" className="block t-label text-subtle">
                  Category
                </label>
                <input
                  id="exp-cat"
                  type="text"
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className={`${input} mt-1`}
                />
              </div>
              <div>
                <label htmlFor="exp-planned" className="block t-label text-subtle">
                  Planned ({venture.currency})
                </label>
                <input
                  id="exp-planned"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={expPlanned}
                  onChange={(e) => setExpPlanned(e.target.value)}
                  className={`${input} mt-1 font-mono`}
                />
              </div>
              <div>
                <label htmlFor="exp-actual" className="block t-label text-subtle">
                  Actual spent
                </label>
                <input
                  id="exp-actual"
                  type="number"
                  min={0}
                  step="any"
                  value={expActual}
                  onChange={(e) => setExpActual(e.target.value)}
                  placeholder="0"
                  className={`${input} mt-1 font-mono`}
                />
              </div>
            </div>

            <button type="submit" className={btnPrimary}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add expense
            </button>
          </form>

          {summary.nodeMonthlyCosts > 0 && (
            <div className="mt-4 flex items-center justify-between border border-momo/40 bg-momo/10 px-3.5 py-2.5 text-[13px]">
              <span className="text-momo">Synced from Operations Canvas nodes (monthly)</span>
              <span className="font-mono text-momo">{formatMoney(summary.nodeMonthlyCosts, venture.currency)}</span>
            </div>
          )}

          <ul className="mt-4 space-y-2">
            {venture.expenses.length === 0 && (
              <li className="text-[14px] text-muted">No expenses logged yet.</li>
            )}
            {venture.expenses.map((ex) => (
              <li key={ex.id} className="flex items-center justify-between gap-3 border border-line bg-ink px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-fg">{ex.title}</p>
                  <p className="mt-0.5 t-label text-subtle">
                    {EXPENSE_LABELS[ex.type]} · {ex.category}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right font-mono text-[13px]">
                    <p className="text-fg">{formatMoney(ex.planned, venture.currency)}</p>
                    {ex.actual > 0 && (
                      <p className="text-[11px] text-muted">Act: {formatMoney(ex.actual, venture.currency)}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete expense ${ex.title}`}
                    onClick={() => onChange((v) => ({ ...v, expenses: v.expenses.filter((x) => x.id !== ex.id) }))}
                    className="text-subtle hover:text-thermal"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        {/* Revenue Streams */}
        <Card label={`Revenue Streams (${venture.revenues.length})`}>
          <form onSubmit={addRevenue} className="space-y-3 border-b border-line pb-5">
            <div>
              <label htmlFor="rev-title" className="block t-label text-subtle">
                Revenue stream / offer
              </label>
              <input
                id="rev-title"
                type="text"
                required
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="e.g. Pro Subscription, Setup Fee, Commission"
                className={`${input} mt-1`}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="rev-price" className="block t-label text-subtle">
                  Unit price ({venture.currency})
                </label>
                <input
                  id="rev-price"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={revPrice}
                  onChange={(e) => setRevPrice(e.target.value)}
                  className={`${input} mt-1 font-mono`}
                />
              </div>
              <div>
                <label htmlFor="rev-units" className="block t-label text-subtle">
                  Target units / mo
                </label>
                <input
                  id="rev-units"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={revUnits}
                  onChange={(e) => setRevUnits(e.target.value)}
                  className={`${input} mt-1 font-mono`}
                />
              </div>
              <div>
                <label htmlFor="rev-actual" className="block t-label text-subtle">
                  Actual / mo
                </label>
                <input
                  id="rev-actual"
                  type="number"
                  min={0}
                  step="any"
                  value={revActual}
                  onChange={(e) => setRevActual(e.target.value)}
                  placeholder="0"
                  className={`${input} mt-1 font-mono`}
                />
              </div>
            </div>

            <button type="submit" className={btnPrimary}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add revenue stream
            </button>
          </form>

          <ul className="mt-4 space-y-2">
            {venture.revenues.length === 0 && (
              <li className="text-[14px] text-muted">No revenue streams modeled yet.</li>
            )}
            {venture.revenues.map((r) => {
              const baseMonthly = r.unitPrice * r.monthlyUnits;
              return (
                <li key={r.id} className="flex items-center justify-between gap-3 border border-line bg-ink px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-fg">{r.title}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-subtle">
                      {formatMoney(r.unitPrice, venture.currency)} × {r.monthlyUnits} / mo
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right font-mono text-[13px]">
                      <p className="text-ok">{formatMoney(baseMonthly, venture.currency)}/mo</p>
                      {r.actualMonthly > 0 && (
                        <p className="text-[11px] text-muted">
                          Act: {formatMoney(r.actualMonthly, venture.currency)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete revenue stream ${r.title}`}
                      onClick={() => onChange((v) => ({ ...v, revenues: v.revenues.filter((x) => x.id !== r.id) }))}
                      className="text-subtle hover:text-thermal"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* 12-Month Cumulative Cash-Flow Ledger */}
      <Card
        label="12-Month Cumulative Cash-Flow Projection"
        aside={
          <span className="t-label text-momo">
            {summary.breakEvenMonth ? `Break-even at Month ${summary.breakEvenMonth}` : "Not breaking even within 12m"}
          </span>
        }
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {summary.projection12m.map((p) => {
            const pct = Math.min(100, Math.max(8, Math.round((Math.abs(p.cumulative) / maxCumAbs) * 100)));
            const positive = p.cumulative >= 0;
            const isBE = summary.breakEvenMonth === p.month;
            return (
              <div
                key={p.month}
                className={`flex flex-col justify-between border p-2.5 ${
                  isBE ? "border-momo bg-momo/10" : "border-line bg-ink"
                }`}
              >
                <div className="flex items-center justify-between t-label">
                  <span className="text-subtle">M{p.month}</span>
                  {isBE && <span className="text-momo">BE</span>}
                </div>
                <div className="my-3 flex h-24 items-end">
                  <div
                    className={`w-full transition-all ${positive ? "bg-ok" : "bg-thermal/80"}`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <p className={`truncate font-mono text-[11px] ${positive ? "text-ok" : "text-thermal"}`}>
                  {formatMoney(p.cumulative, venture.currency)}
                </p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
