// Builds the heatmap model on the server: one cell per day, block bands and month labels.
import { addDays, diffDays, fmtLong, inRange, isSunday, monthShort } from "./dates";
import { WEEK1_START } from "./data";
import { hoursOf, planDays, type ScheduledEntry } from "./schedule";
import type { DayLog, Progress } from "./types";

export type CellKind = "full" | "minimum" | "missed" | "off" | "empty" | "future";

export interface DayCell {
  date: string;
  col: number;
  row: number;
  kind: CellKind;
  today: boolean;
  restWeek: boolean;
  entryTitle: string | null;
  log?: DayLog;
  label: string;
  editable: boolean;
}

export interface Band {
  id: string;
  title: string;
  rest: boolean;
  startCol: number;
  endCol: number;
}

export interface CalendarModel {
  weeks: number;
  firstCol: number;
  cells: DayCell[];
  bands: Band[];
  months: { col: number; label: string }[];
  todayCol: number | null;
}

const KIND_TEXT: Record<CellKind, string> = {
  full: "full day",
  minimum: "minimum day",
  missed: "missed",
  off: "rest",
  empty: "not logged",
  future: "upcoming",
};

export function buildCalendar(
  sched: ScheduledEntry[],
  progress: Progress,
  today: string,
  range?: { fromWeek: number; toWeek: number }
): CalendarModel {
  const all = planDays(sched);
  const totalWeeks = all.length / 7;
  const fromWeek = Math.max(1, range?.fromWeek ?? 1);
  const toWeek = Math.min(totalWeeks, range?.toWeek ?? totalWeeks);
  const core = sched.filter((e) => e.type !== "elective");
  const cells: DayCell[] = [];

  for (let w = fromWeek; w <= toWeek; w++) {
    for (let r = 0; r < 7; r++) {
      const date = addDays(WEEK1_START, (w - 1) * 7 + r);
      // Latest entry wins where an extended block overlaps the next one.
      const entry = [...core].reverse().find((e) => inRange(date, e.start, e.end)) ?? null;
      const restWeek = entry?.type === "rest";
      const log = progress.dayLogs[date];
      let kind: CellKind;
      if (log?.status === "full" || log?.status === "minimum" || log?.status === "missed") kind = log.status;
      else if (log?.status === "rest" || isSunday(date) || restWeek) kind = "off";
      else kind = date > today ? "future" : "empty";

      const h = hoursOf(log);
      const state = log
        ? `${KIND_TEXT[kind]}${h ? `, ${h} h` : ""}`
        : isSunday(date) ? "Sunday, day off" : restWeek ? "rest week" : KIND_TEXT[kind];
      const extras = [entry && !restWeek ? entry.title : null, log?.note].filter(Boolean);
      const label = `${fmtLong(date)}: ${state}${extras.length ? ` · ${extras.join(" · ")}` : ""}`;
      cells.push({
        date,
        col: w - fromWeek,
        row: r,
        kind,
        today: date === today,
        restWeek,
        entryTitle: entry?.title ?? null,
        log,
        label,
        editable: date <= today,
      });
    }
  }

  const bands: Band[] = core
    .map((e) => ({
      id: e.id,
      title: e.title,
      rest: e.type === "rest",
      startCol: Math.floor(diffDays(WEEK1_START, e.start) / 7) + 1 - fromWeek,
      endCol: Math.floor(diffDays(WEEK1_START, e.end) / 7) + 1 - fromWeek,
    }))
    .filter((b) => b.endCol >= 0 && b.startCol <= toWeek - fromWeek)
    .map((b) => ({ ...b, startCol: Math.max(0, b.startCol), endCol: Math.min(toWeek - fromWeek, b.endCol) }));

  // Cells run week by week, Monday first, so the first cell of a new month is its 1st (or the range start).
  const months: { col: number; label: string }[] = [];
  let lastMonth = "";
  for (const c of cells) {
    const ym = c.date.slice(0, 7);
    if (ym === lastMonth) continue;
    const m = Number(c.date.slice(5, 7));
    months.push({ col: c.col, label: m === 1 || months.length === 0 ? `${monthShort(m)} ${c.date.slice(2, 4)}` : monthShort(m) });
    lastMonth = ym;
  }

  const todayCell = cells.find((c) => c.today);
  return { weeks: toWeek - fromWeek + 1, firstCol: fromWeek, cells, bands, months, todayCol: todayCell ? todayCell.col : null };
}
