// Shape checks for anything that crosses the trust boundary (server action arguments, imported JSON).
import { isDateStr } from "./dates";
import type {
  ActiveElective, BlockReview, BlockStatus, DayLog, DayStatus, Note, Progress, ProjectLinks, Shift,
} from "./types";

/** A user-facing input problem: its message is safe to show. */
export class InputError extends Error {}

export const LIMITS = { note: 20_000, line: 500, review: 5_000, url: 500, reason: 200, items: 30 } as const;

const BLOCK_STATUSES: BlockStatus[] = ["not_started", "in_progress", "done", "skipped"];
const DAY_STATUSES: DayStatus[] = ["full", "minimum", "missed", "rest"];

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number): string => {
  if (typeof v !== "string") throw new InputError("Expected text");
  if (v.length > max) throw new InputError(`Text is longer than ${max} characters`);
  return v;
};
const optStr = (v: unknown, max: number) => (v === undefined || v === "" ? undefined : str(v, max));
const date = (v: unknown) => {
  if (!isDateStr(v)) throw new InputError("Expected a YYYY-MM-DD date");
  return v;
};
const strList = (v: unknown, max: number): string[] => {
  if (!Array.isArray(v) || v.length > LIMITS.items) throw new InputError("Expected a list");
  return v.map((x) => str(x, max));
};

export function blockStatus(v: unknown): BlockStatus {
  if (!BLOCK_STATUSES.includes(v as BlockStatus)) throw new InputError("Unknown status");
  return v as BlockStatus;
}

export function dayLog(v: unknown): DayLog {
  if (!isObj(v) || !DAY_STATUSES.includes(v.status as DayStatus)) throw new InputError("Unknown day status");
  const out: DayLog = { status: v.status as DayStatus };
  if (v.hours !== undefined && v.hours !== null) {
    const h = Number(v.hours);
    if (!Number.isFinite(h) || h < 0 || h > 24) throw new InputError("Hours must be between 0 and 24");
    out.hours = Math.round(h * 4) / 4;
  }
  const note = optStr(v.note, LIMITS.line);
  if (note) out.note = note;
  return out;
}

export function url(v: unknown): string | undefined {
  const s = optStr(v, LIMITS.url)?.trim();
  if (!s) return undefined;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    throw new InputError("Enter a full URL, starting with https://");
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new InputError("Links must use http or https");
  return u.toString();
}

export function projectLinks(v: unknown): ProjectLinks {
  if (!isObj(v)) throw new InputError("Expected links");
  const out: ProjectLinks = {};
  const repo = url(v.repo);
  const writeup = url(v.writeup);
  if (repo) out.repo = repo;
  if (writeup) out.writeup = writeup;
  return out;
}

export function note(v: unknown): Note {
  if (!isObj(v)) throw new InputError("Expected a note");
  return { markdown: str(v.markdown, LIMITS.note), private: v.private === true, updatedAt: str(v.updatedAt, 40) };
}

export function review(v: unknown): BlockReview {
  if (!isObj(v)) throw new InputError("Expected a review");
  return {
    finished: str(v.finished, LIMITS.review),
    slipped: str(v.slipped, LIMITS.review),
    changes: str(v.changes, LIMITS.review),
    writtenOn: date(v.writtenOn),
  };
}

export function shift(v: unknown): Shift {
  if (!isObj(v)) throw new InputError("Expected a shift");
  const weeks = Number(v.weeks);
  if (!Number.isInteger(weeks) || weeks < 1 || weeks > 8) throw new InputError("Shift by 1 to 8 weeks");
  const out: Shift = {
    appliedOn: date(v.appliedOn),
    weeks,
    moved: strList(v.moved, 64),
    extended: strList(v.extended, 64),
  };
  const reason = optStr(v.reason, LIMITS.reason);
  if (reason) out.reason = reason;
  return out;
}

export function elective(v: unknown): ActiveElective {
  if (!isObj(v)) throw new InputError("Expected an elective");
  const weeks = Number(v.weeks);
  if (!Number.isInteger(weeks) || weeks < 1 || weeks > 26) throw new InputError("Electives last 1 to 26 weeks");
  return {
    start: date(v.start),
    weeks,
    reading: strList(v.reading, LIMITS.line),
    projects: strList(v.projects, LIMITS.line),
    doneWhen: strList(v.doneWhen, LIMITS.line),
  };
}

function record<T>(v: unknown, key: (k: string) => void, val: (x: unknown) => T): Record<string, T> {
  if (v === undefined) return {};
  if (!isObj(v)) throw new InputError("Expected an object");
  const out: Record<string, T> = {};
  for (const [k, x] of Object.entries(v)) {
    key(k);
    out[k] = val(x);
  }
  return out;
}

/** Validates a full progress export. Throws with a readable message on the first problem. */
export function progress(v: unknown): Progress {
  if (!isObj(v)) throw new InputError("The file is not a progress export");
  const id = (k: string) => str(k, 120);
  return {
    dayLogs: record(v.dayLogs, date, dayLog),
    doneItems: record(v.doneItems, id, date),
    blockStatus: record(v.blockStatus, id, blockStatus),
    blockNotes: record(v.blockNotes, id, note),
    projectLinks: record(v.projectLinks, id, projectLinks),
    reviews: record(v.reviews, id, review),
    shifts: Array.isArray(v.shifts) ? v.shifts.map(shift) : [],
    electives: record(v.electives, id, elective),
  };
}

export const isDateLike = isDateStr;
