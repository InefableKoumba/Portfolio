/** A calendar date as `YYYY-MM-DD`. Never parsed through `new Date(string)`. */
export type DateStr = string;

export type BlockStatus = "not_started" | "in_progress" | "done" | "skipped";
export type DayStatus = "full" | "minimum" | "missed" | "rest";
export type PhaseId = "foundations" | "machine" | "distributed";

export interface Phase {
  id: string;
  title: string;
  range: string;
  goal: string;
}

interface CoreBase {
  id: string;
  phase: string;
  weekStart: number;
  weekEnd: number;
  start: DateStr;
  end: DateStr;
  title: string;
}

export interface StudyBlock extends CoreBase {
  type: "study";
  reading: string[];
  lightReading: string[];
  projects: string[];
  doneWhen: string[];
}

export interface RestBlock extends CoreBase {
  type: "rest";
}

export type CoreEntry = StudyBlock | RestBlock;

export interface Elective {
  id: string;
  title: string;
  duration: string;
  pickIf: string;
}

export interface DayLog {
  status: DayStatus;
  hours?: number;
  note?: string;
}
export interface Note {
  markdown: string;
  private: boolean;
  updatedAt: string;
}
export interface ProjectLinks {
  repo?: string;
  writeup?: string;
}
export interface BlockReview {
  finished: string;
  slipped: string;
  changes: string;
  writtenOn: DateStr;
}
/**
 * One "push schedule back" event. `moved` and `extended` record which entries it applied to when it was
 * made, so adjusted dates stay computed (never overwritten) and the last shift can be undone.
 */
export interface Shift {
  appliedOn: DateStr;
  weeks: number;
  reason?: string;
  moved: string[];
  extended: string[];
}
/** An elective the owner activated after the core plan, with its own editable checklist. */
export interface ActiveElective {
  start: DateStr;
  weeks: number;
  reading: string[];
  projects: string[];
  doneWhen: string[];
}

export interface Progress {
  dayLogs: Record<DateStr, DayLog>;
  doneItems: Record<string, DateStr>;
  blockStatus: Record<string, BlockStatus>;
  blockNotes: Record<string, Note>;
  projectLinks: Record<string, ProjectLinks>;
  reviews: Record<string, BlockReview>;
  shifts: Shift[];
  electives: Record<string, ActiveElective>;
}

export const EMPTY_PROGRESS: Progress = {
  dayLogs: {},
  doneItems: {},
  blockStatus: {},
  blockNotes: {},
  projectLinks: {},
  reviews: {},
  shifts: [],
  electives: {},
};
