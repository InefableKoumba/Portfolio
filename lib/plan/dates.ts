// Calendar-date arithmetic on `YYYY-MM-DD` strings. Everything goes through day numbers counted in UTC,
// so results never depend on the server's or the browser's timezone.
import type { DateStr } from "./types";

export const PLAN_TIMEZONE = "Africa/Brazzaville";

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

export function isDateStr(s: unknown): s is DateStr {
  if (typeof s !== "string") return false;
  const m = ISO.exec(s);
  if (!m) return false;
  return fromDayNumber(toDayNumber(s)) === s;
}

export function toDayNumber(d: DateStr): number {
  const m = ISO.exec(d);
  if (!m) throw new Error(`Invalid date: ${d}`);
  return Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY_MS);
}

export function fromDayNumber(n: number): DateStr {
  const dt = new Date(n * DAY_MS);
  const y = dt.getUTCFullYear();
  const mo = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const da = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${mo}-${da}`;
}

export const addDays = (d: DateStr, n: number): DateStr => fromDayNumber(toDayNumber(d) + n);
/** b − a in days. */
export const diffDays = (a: DateStr, b: DateStr): number => toDayNumber(b) - toDayNumber(a);
/** 0 = Monday … 6 = Sunday. */
export const weekday = (d: DateStr): number => (((toDayNumber(d) + 3) % 7) + 7) % 7;
export const isSunday = (d: DateStr) => weekday(d) === 6;
export const mondayOf = (d: DateStr): DateStr => addDays(d, -weekday(d));
export const nextMonday = (d: DateStr): DateStr => addDays(d, 7 - weekday(d));
export const inRange = (d: DateStr, start: DateStr, end: DateStr) => d >= start && d <= end;

/** Today in the plan's timezone. `PLAN_TODAY` (YYYY-MM-DD) overrides it, for previews and testing. */
export function todayStr(now = new Date()): DateStr {
  const forced = process.env.PLAN_TODAY;
  if (forced && isDateStr(forced)) return forced;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PLAN_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAYS_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const parts = (d: DateStr) => {
  const [y, m, day] = d.split("-").map(Number);
  return { y, m, day };
};

/** "Tue 12 Jan 2027" */
export function fmtLong(d: DateStr): string {
  const { y, m, day } = parts(d);
  return `${DAYS[weekday(d)]} ${day} ${MONTHS[m - 1]} ${y}`;
}
/** "Tuesday 12 January 2027" */
export function fmtFull(d: DateStr): string {
  const { y, m, day } = parts(d);
  return `${DAYS_LONG[weekday(d)]} ${day} ${MONTHS_LONG[m - 1]} ${y}`;
}
/** "12 Jan 2027" */
export function fmtDate(d: DateStr): string {
  const { y, m, day } = parts(d);
  return `${day} ${MONTHS[m - 1]} ${y}`;
}
/** "12 Jan" */
export function fmtShort(d: DateStr): string {
  const { m, day } = parts(d);
  return `${day} ${MONTHS[m - 1]}`;
}
/** "12 Jan – 24 Jan 2027", collapsing the year when both dates share it. */
export function fmtRange(a: DateStr, b: DateStr): string {
  return a.slice(0, 4) === b.slice(0, 4) ? `${fmtShort(a)} – ${fmtDate(b)}` : `${fmtDate(a)} – ${fmtDate(b)}`;
}
export const monthShort = (m: number) => MONTHS[m - 1];
export const monthLong = (m: number) => MONTHS_LONG[m - 1];
export const dayShort = (i: number) => DAYS[i];
