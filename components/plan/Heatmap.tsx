"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { CalendarModel, CellKind, DayCell } from "@/lib/plan/calendar";
import { dayShort, monthLong } from "@/lib/plan/dates";
import DayLogForm from "./DayLogForm";

const CELL = 13;
const GAP = 3;

const KIND_CLS: Record<CellKind, string> = {
  full: "bg-momo",
  minimum: "bg-momo/45",
  missed: "bg-thermal",
  off: "bg-ink-3",
  empty: "bg-line",
  future: "border border-line-strong",
};

const HATCH = { backgroundImage: "repeating-linear-gradient(135deg, rgb(240 235 225 / 0.09) 0 2px, transparent 2px 5px)" };

function cellClass(c: DayCell) {
  return `${KIND_CLS[c.kind]} ${c.today ? "ring-2 ring-fg ring-offset-1 ring-offset-ink" : ""}`;
}

export function Legend() {
  const items: { kind: CellKind; label: string }[] = [
    { kind: "full", label: "Full day" },
    { kind: "minimum", label: "Minimum day" },
    { kind: "missed", label: "Missed" },
    { kind: "off", label: "Rest / Sunday" },
    { kind: "empty", label: "Not logged" },
    { kind: "future", label: "Upcoming" },
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 t-label text-subtle">
      {items.map((i) => (
        <li key={i.kind} className="flex items-center gap-2">
          <span aria-hidden="true" className={`inline-block h-3 w-3 ${KIND_CLS[i.kind]}`} />
          {i.label}
        </li>
      ))}
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="inline-block h-3 w-3 ring-2 ring-fg ring-offset-1 ring-offset-ink" />
        Today
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="inline-block h-3 w-5 border border-line-strong" style={HATCH} />
        Rest week
      </li>
    </ul>
  );
}

export default function Heatmap({
  model,
  owner,
  compact = false,
}: {
  model: CalendarModel;
  owner: boolean;
  compact?: boolean;
}) {
  const [view, setView] = useState<"weeks" | "months">("weeks");
  const [focus, setFocus] = useState(() => Math.max(0, model.cells.findIndex((c) => c.today)));
  const [hover, setHover] = useState<number | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const byDate = useMemo(() => new Map(model.cells.map((c, i) => [c.date, i])), [model.cells]);

  useEffect(() => {
    const el = scroller.current;
    if (el && model.todayCol !== null && view === "weeks") {
      el.scrollLeft = Math.max(0, model.todayCol * (CELL + GAP) - el.clientWidth / 2);
    }
  }, [model.todayCol, view]);

  const info = model.cells[hover ?? focus] ?? null;
  const selectedCell = selected ? model.cells[byDate.get(selected) ?? -1] : null;

  const move = (to: number) => {
    const i = Math.max(0, Math.min(model.cells.length - 1, to));
    setFocus(i);
    refs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const step: Record<string, number> = view === "weeks"
      ? { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }
      : { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -1, ArrowRight: 1 };
    if (e.key in step) {
      e.preventDefault();
      move(i + step[e.key]);
    } else if (e.key === "Home") {
      e.preventDefault();
      move(0);
    } else if (e.key === "End") {
      e.preventDefault();
      move(model.cells.length - 1);
    }
  };

  const cellButton = (c: DayCell, i: number, extra: string, style?: React.CSSProperties, children?: React.ReactNode) => (
    <button
      key={c.date}
      ref={(el) => {
        refs.current[i] = el;
      }}
      type="button"
      tabIndex={i === focus ? 0 : -1}
      aria-label={c.label}
      aria-pressed={owner ? selected === c.date : undefined}
      onKeyDown={(e) => onKey(e, i)}
      onFocus={() => setFocus(i)}
      onMouseEnter={() => setHover(i)}
      onMouseLeave={() => setHover(null)}
      onClick={() => {
        setFocus(i);
        if (owner && c.editable) setSelected(selected === c.date ? null : c.date);
      }}
      className={`${cellClass(c)} ${extra} ${owner && c.editable ? "cursor-pointer" : "cursor-default"}`}
      style={{ ...(c.restWeek && c.kind === "off" ? HATCH : {}), ...style }}
    >
      {children}
    </button>
  );

  const months = useMemo(() => {
    const groups: { key: string; label: string; lead: number; cells: { c: DayCell; i: number }[] }[] = [];
    model.cells.forEach((c, i) => {
      const key = c.date.slice(0, 7);
      let g = groups.at(-1);
      if (!g || g.key !== key) {
        g = { key, label: `${monthLong(Number(key.slice(5)))} ${key.slice(0, 4)}`, lead: c.row, cells: [] };
        groups.push(g);
      }
      g.cells.push({ c, i });
    });
    return groups;
  }, [model.cells]);

  return (
    <div>
      {!compact && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Calendar view" className="inline-flex border border-line-strong">
            {(["weeks", "months"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className="min-h-10 px-4 t-label text-muted aria-pressed:bg-paper aria-pressed:text-print"
              >
                {v === "weeks" ? "Heatmap" : "Months"}
              </button>
            ))}
          </div>
          <p className="t-label text-subtle">Arrow keys move between days{owner ? ". Enter edits the log." : "."}</p>
        </div>
      )}

      {view === "weeks" ? (
        <div ref={scroller} data-lenis-prevent className="overflow-x-auto pb-3">
          <div
            role="group"
            aria-label="Study days, one column per week"
            className="relative grid"
            style={{
              gridTemplateColumns: `28px repeat(${model.weeks}, ${CELL}px)`,
              gridTemplateRows: `18px 22px repeat(7, ${CELL}px)`,
              gap: GAP,
              width: "max-content",
            }}
          >
            {model.months.map((m) => (
              <span key={`${m.col}-${m.label}`} className="t-label whitespace-nowrap text-[10px] text-subtle" style={{ gridColumn: m.col + 2, gridRow: 1 }}>
                {m.label}
              </span>
            ))}
            {[0, 2, 4, 6].map((r) => (
              <span key={r} aria-hidden="true" className="t-label text-[9px] leading-[13px] text-subtle" style={{ gridColumn: 1, gridRow: r + 3 }}>
                {dayShort(r)}
              </span>
            ))}
            {model.bands.map((b, k) => (
              <span
                key={`band-${b.id}`}
                title={`${b.title}`}
                className={`overflow-hidden whitespace-nowrap px-1 text-[10px] leading-[22px] ${
                  b.rest ? "border border-line-strong text-subtle" : k % 2 ? "bg-fg/[0.07] text-muted" : "bg-fg/[0.12] text-fg"
                }`}
                style={{ gridColumn: `${b.startCol + 2} / ${b.endCol + 3}`, gridRow: 2, ...(b.rest ? HATCH : {}) }}
              >
                {b.rest ? "Rest" : b.title}
              </span>
            ))}
            {model.bands.map((b, k) => (
              <span
                key={`tint-${b.id}`}
                aria-hidden="true"
                className={b.rest ? "" : k % 2 ? "bg-fg/[0.02]" : "bg-fg/[0.045]"}
                style={{ gridColumn: `${b.startCol + 2} / ${b.endCol + 3}`, gridRow: "3 / 10", margin: -1.5 }}
              />
            ))}
            {model.cells.map((c, i) => cellButton(c, i, "relative h-[13px] w-[13px]", { gridColumn: c.col + 2, gridRow: c.row + 3 }))}
          </div>
        </div>
      ) : (
        <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {months.map((g) => (
            <div key={g.key}>
              <p className="mb-3 t-label text-muted">{g.label}</p>
              <div className="grid grid-cols-7 gap-1">
                {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                  <span key={d} aria-hidden="true" className="text-center t-label text-[9px] text-subtle">
                    {dayShort(d).slice(0, 2)}
                  </span>
                ))}
                {Array.from({ length: g.lead }, (_, k) => <span key={`lead-${k}`} />)}
                {g.cells.map(({ c, i }) =>
                  cellButton(
                    c,
                    i,
                    `aspect-square text-[11px] ${c.kind === "full" || c.kind === "missed" ? "text-ink" : "text-muted"}`,
                    undefined,
                    <span aria-hidden="true">{Number(c.date.slice(8))}</span>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <p aria-live="polite" className="mt-3 min-h-6 text-[14px] text-muted">
        {info ? info.label : ""}
      </p>

      {owner && selectedCell && (
        <div className="mt-4 border border-line bg-ink-2/60 p-5">
          <DayLogForm key={selectedCell.date} date={selectedCell.date} log={selectedCell.log} title={`Log ${selectedCell.label.split(":")[0]}`} />
        </div>
      )}
    </div>
  );
}
