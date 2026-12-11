"use client";

import { useState } from "react";
import { logDay } from "@/lib/plan/actions";
import type { DayLog, DayStatus } from "@/lib/plan/types";
import { useAction } from "./useAction";
import { ErrorText, input } from "./ui";

const OPTIONS: { status: DayStatus; label: string; sub: string; cls: string }[] = [
  { status: "full", label: "Full day", sub: "5 h", cls: "aria-pressed:bg-momo aria-pressed:text-ink aria-pressed:border-momo" },
  { status: "minimum", label: "Minimum", sub: "2 h", cls: "aria-pressed:bg-momo/45 aria-pressed:text-fg aria-pressed:border-momo/60" },
  { status: "missed", label: "Missed", sub: "0 h", cls: "aria-pressed:bg-thermal aria-pressed:text-ink aria-pressed:border-thermal" },
  { status: "rest", label: "Rest", sub: "off", cls: "aria-pressed:bg-ink-3 aria-pressed:text-fg aria-pressed:border-fg/50" },
];

/** One log entry per date: clicking a status saves it, clicking another overwrites it. */
export default function DayLogForm({ date, log, title }: { date: string; log?: DayLog; title?: string }) {
  const { pending, error, run } = useAction();
  const [hours, setHours] = useState(log?.hours?.toString() ?? "");
  const [note, setNote] = useState(log?.note ?? "");
  const [more, setMore] = useState(Boolean(log?.hours || log?.note));

  const save = (status: DayStatus) =>
    run(() =>
      logDay(date, {
        status,
        ...(hours.trim() ? { hours: Number(hours) } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      })
    );

  return (
    <div aria-busy={pending}>
      {title && <p className="mb-3 t-label text-subtle">{title}</p>}
      <div className="grid grid-cols-4 gap-2">
        {OPTIONS.map((o) => (
          <button
            key={o.status}
            type="button"
            disabled={pending}
            aria-pressed={log?.status === o.status}
            onClick={() => save(o.status)}
            className={`flex min-h-14 flex-col items-center justify-center border border-line-strong px-1 text-center transition-colors hover:border-momo disabled:opacity-60 ${o.cls}`}
          >
            <span className="text-[14px] font-medium leading-tight">{o.label}</span>
            <span className="t-label text-[10px] opacity-75">{o.sub}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more} className="t-label text-subtle hover:text-fg">
          {more ? "− Hide hours and note" : "+ Hours or note"}
        </button>
        {log && (
          <button type="button" disabled={pending} onClick={() => run(() => logDay(date, null))} className="t-label text-subtle hover:text-thermal">
            Clear log
          </button>
        )}
      </div>
      {more && (
        <div className="mt-3 grid gap-2 sm:grid-cols-[110px_1fr]">
          <label className="block">
            <span className="sr-only">Hours</span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              max={24}
              step={0.25}
              placeholder="Hours"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className={input}
            />
          </label>
          <label className="block">
            <span className="sr-only">One-line note</span>
            <input
              type="text"
              maxLength={500}
              placeholder="One-line note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={input}
            />
          </label>
          <p className="t-label text-[10px] text-subtle sm:col-span-2">Saved with the next status you pick.</p>
        </div>
      )}
      <ErrorText error={error} />
    </div>
  );
}
