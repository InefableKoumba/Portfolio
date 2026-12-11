// Pure schedule logic: entries, adjusted dates, statuses, progress, schedule slip, streaks.
// No I/O and no timezone: callers pass `today` as a DateStr.
import { ELECTIVES, ENTRIES, TOTAL_WEEKS, WEEK1_START } from "./data";
import { HOURS } from "./content";
import { addDays, diffDays, inRange, isSunday, mondayOf, nextMonday } from "./dates";
import type { BlockStatus, DateStr, DayLog, Progress, Shift } from "./types";

export type EntryType = "study" | "rest" | "elective";
export type ItemKind = "reading" | "project" | "done";

export interface Item {
  id: string;
  kind: ItemKind;
  text: string;
  light?: boolean;
}

export interface Entry {
  id: string;
  type: EntryType;
  title: string;
  phase: string | null;
  weekStart: number;
  weekEnd: number;
  plannedStart: DateStr;
  plannedEnd: DateStr;
  reading: string[];
  lightReading: string[];
  projects: string[];
  doneWhen: string[];
  /** For electives: why you'd pick it and its nominal duration. */
  pickIf?: string;
  duration?: string;
}

export interface ScheduledEntry extends Entry {
  start: DateStr;
  end: DateStr;
  shifted: boolean;
}

export const plannedStart = (weekStart: number): DateStr => addDays(WEEK1_START, 7 * (weekStart - 1));
export const plannedEnd = (weekEnd: number): DateStr => addDays(WEEK1_START, 7 * weekEnd - 1);
export const weekOf = (d: DateStr): number => Math.floor(diffDays(WEEK1_START, d) / 7) + 1;
export const PLAN_END: DateStr = plannedEnd(TOTAL_WEEKS);

const CORE: Entry[] = ENTRIES.map((e) => ({
  id: e.id,
  type: e.type,
  title: e.title,
  phase: e.phase,
  weekStart: e.weekStart,
  weekEnd: e.weekEnd,
  plannedStart: plannedStart(e.weekStart),
  plannedEnd: plannedEnd(e.weekEnd),
  reading: e.type === "study" ? e.reading : [],
  lightReading: e.type === "study" ? e.lightReading : [],
  projects: e.type === "study" ? e.projects : [],
  doneWhen: e.type === "study" ? e.doneWhen : [],
}));

/** Core entries plus the electives the owner has activated, in schedule order. */
export function allEntries(progress: Progress): Entry[] {
  const electives: Entry[] = ELECTIVES.filter((el) => progress.electives[el.id])
    .map((el) => {
      const a = progress.electives[el.id];
      const weekStart = weekOf(a.start);
      return {
        id: el.id,
        type: "elective" as const,
        title: el.title,
        phase: null,
        weekStart,
        weekEnd: weekStart + a.weeks - 1,
        plannedStart: a.start,
        plannedEnd: addDays(a.start, 7 * a.weeks - 1),
        reading: a.reading,
        lightReading: [],
        projects: a.projects,
        doneWhen: a.doneWhen,
        pickIf: el.pickIf,
        duration: el.duration,
      };
    })
    .sort((x, y) => (x.plannedStart < y.plannedStart ? -1 : 1));
  return [...CORE, ...electives];
}

export const isStudy = (e: Entry) => e.type !== "rest";

/** Checklist items, with IDs generated from the data: `${id}.reading.${i}`, `.project.${i}`, `.done.${i}`. */
export function itemsOf(e: Entry): Item[] {
  const reading = [...e.reading.map((t) => ({ t, light: false })), ...e.lightReading.map((t) => ({ t, light: true }))];
  return [
    ...reading.map(({ t, light }, i) => ({ id: `${e.id}.reading.${i}`, kind: "reading" as const, text: t, light })),
    ...e.projects.map((t, i) => ({ id: `${e.id}.project.${i}`, kind: "project" as const, text: t })),
    ...e.doneWhen.map((t, i) => ({ id: `${e.id}.done.${i}`, kind: "done" as const, text: t })),
  ];
}

/** Adjusted dates: planned + 7 × the weeks of every shift that moved (or, for the end, extended) the entry. */
export function schedule(entries: Entry[], shifts: Shift[]): ScheduledEntry[] {
  return entries.map((e) => {
    let move = 0;
    let extend = 0;
    for (const s of shifts) {
      if (s.moved.includes(e.id)) move += s.weeks;
      if (s.extended.includes(e.id)) extend += s.weeks;
    }
    return {
      ...e,
      start: addDays(e.plannedStart, 7 * move),
      end: addDays(e.plannedEnd, 7 * (move + extend)),
      shifted: move + extend !== 0,
    };
  });
}

/**
 * Explicit status if the owner set one; otherwise implied by the calendar: an entry whose adjusted range
 * contains today is in progress. Rest weeks are always date-driven.
 */
export function statusOf(e: ScheduledEntry, progress: Progress, today: DateStr): BlockStatus {
  if (e.type === "rest") return today > e.end ? "done" : inRange(today, e.start, e.end) ? "in_progress" : "not_started";
  return progress.blockStatus[e.id] ?? (inRange(today, e.start, e.end) ? "in_progress" : "not_started");
}

/** Builds a shift: every not-started entry moves, every in-progress entry keeps its start and ends later. */
export function makeShift(progress: Progress, today: DateStr, weeks: number, reason?: string): Shift {
  const sched = schedule(allEntries(progress), progress.shifts);
  const moved: string[] = [];
  const extended: string[] = [];
  for (const e of sched) {
    const st = statusOf(e, progress, today);
    if (st === "not_started") moved.push(e.id);
    else if (st === "in_progress") extended.push(e.id);
  }
  return { appliedOn: today, weeks, ...(reason ? { reason } : {}), moved, extended };
}

export function blockProgress(e: Entry, progress: Progress) {
  const items = itemsOf(e);
  const done = items.filter((i) => progress.doneItems[i.id]).length;
  return { done, total: items.length, pct: items.length ? done / items.length : 0 };
}

/** Ticked ÷ total across all core study blocks (rest weeks and electives excluded). */
export function overallProgress(progress: Progress) {
  let done = 0;
  let total = 0;
  for (const e of CORE) {
    if (e.type !== "study") continue;
    const p = blockProgress(e, progress);
    done += p.done;
    total += p.total;
  }
  return { done, total, pct: total ? done / total : 0 };
}

export type ScheduleState =
  | { kind: "countdown"; days: number }
  | { kind: "complete" }
  | {
      kind: "active";
      expected: ScheduledEntry;
      actual: ScheduledEntry | null;
      /** Positive: ahead. Negative: behind. */
      slipWeeks: number;
      warn: boolean;
    };

const resolved = (s: BlockStatus) => s === "done" || s === "skipped";

export function scheduleState(sched: ScheduledEntry[], progress: Progress, today: DateStr): ScheduleState {
  const core = sched.filter((e) => e.type !== "elective");
  const first = core[0];
  const last = core[core.length - 1];
  if (today < first.start) return { kind: "countdown", days: diffDays(today, first.start) };
  if (today > last.end) return { kind: "complete" };

  // Entries can overlap after an in-progress block is extended; prefer the latest one containing today.
  const containing = core.filter((e) => inRange(today, e.start, e.end));
  const expected = containing[containing.length - 1] ?? core.find((e) => e.start > today) ?? last;
  const studies = core.filter((e) => e.type === "study");
  const actual = studies.find((e) => !resolved(statusOf(e, progress, today))) ?? null;

  let slipWeeks = 0;
  if (actual) {
    let compareTo: ScheduledEntry | undefined = expected;
    if (expected.type === "rest") {
      // A rest week belongs to finishing the block before it; being on either side of it is on track.
      const idx = core.indexOf(expected);
      const before = core.slice(0, idx).reverse().find((e) => e.type === "study");
      const after = core.slice(idx + 1).find((e) => e.type === "study");
      compareTo = actual === before || actual === after ? undefined : (after ?? before);
    }
    if (compareTo) slipWeeks = Math.round(diffDays(compareTo.start, actual.start) / 7);
  }

  let warn = false;
  if (actual) {
    const span = diffDays(actual.start, actual.end) + 1;
    const left = Math.max(0, diffDays(today, actual.end) + 1);
    warn = blockProgress(actual, progress).pct < 0.5 && left / span < 0.25;
  }
  return { kind: "active", expected, actual, slipWeeks, warn };
}

export const hoursOf = (log: DayLog | undefined): number =>
  !log ? 0 : (log.hours ?? (log.status === "full" ? HOURS.full : log.status === "minimum" ? HOURS.minimum : 0));

export function isRestDay(d: DateStr, sched: ScheduledEntry[]): boolean {
  return isSunday(d) || sched.some((e) => e.type === "rest" && inRange(d, e.start, e.end));
}

/**
 * Consecutive logged study days (full or minimum) ending today, or yesterday if today isn't logged yet.
 * Sundays, rest weeks and days logged as rest neither count nor break it.
 */
export function streak(progress: Progress, sched: ScheduledEntry[], today: DateStr): number {
  const start = sched[0].start;
  let d = today;
  const t = progress.dayLogs[today];
  if (!t || t.status === "missed") d = addDays(today, -1);
  if (t?.status === "missed") return 0;
  let n = 0;
  while (d >= start) {
    const log = progress.dayLogs[d];
    if (log?.status === "full" || log?.status === "minimum") n++;
    else if (!(isRestDay(d, sched) || log?.status === "rest")) break;
    d = addDays(d, -1);
  }
  return n;
}

export function weekHours(progress: Progress, today: DateStr): number {
  const mon = mondayOf(today);
  let h = 0;
  for (let i = 0; i < 7; i++) h += hoursOf(progress.dayLogs[addDays(mon, i)]);
  return h;
}

/** Where a newly activated elective starts: the Monday after today or after the last scheduled entry. */
export function electiveStart(progress: Progress, today: DateStr): DateStr {
  const sched = schedule(allEntries(progress), progress.shifts);
  const lastEnd = sched.reduce((m, e) => (e.end > m ? e.end : m), sched[0].end);
  return nextMonday(lastEnd > today ? lastEnd : today);
}

/** "8–10 weeks" → 10. */
export function electiveWeeks(duration: string): number {
  const nums = duration.match(/\d+/g)?.map(Number) ?? [6];
  return Math.max(...nums);
}

/** Every calendar day the calendar shows: week 1's Monday to the later of the planned or adjusted end. */
export function planDays(sched: ScheduledEntry[]): DateStr[] {
  const end = sched.filter((e) => e.type !== "elective").reduce((m, e) => (e.end > m ? e.end : m), PLAN_END);
  const days: DateStr[] = [];
  for (let d = WEEK1_START; d <= end; d = addDays(d, 1)) days.push(d);
  return days;
}
