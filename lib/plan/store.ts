import "server-only";
import { turso } from "@/lib/turso";
import type {
  ActiveElective, BlockReview, BlockStatus, DayLog, Note, Progress, ProjectLinks, Shift,
} from "./types";
import { EMPTY_PROGRESS } from "./types";

export interface ProgressStore {
  get(): Promise<Progress>;
  setDayLog(date: string, log: DayLog | null): Promise<void>;
  setItemDone(itemId: string, done: boolean, on: string): Promise<void>;
  setBlockStatus(blockId: string, status: BlockStatus | null): Promise<void>;
  setBlockNote(blockId: string, note: Note | null): Promise<void>;
  setProjectLink(itemId: string, links: ProjectLinks): Promise<void>;
  setBlockReview(blockId: string, review: BlockReview): Promise<void>;
  addShift(shift: Shift): Promise<void>;
  undoLastShift(): Promise<void>;
  setElective(id: string, elective: ActiveElective | null): Promise<void>;
  replaceAll(progress: Progress): Promise<void>;
}

type Kind = "day" | "item" | "status" | "note" | "link" | "review" | "shift" | "elective";

const FIELD: Record<Kind, keyof Progress> = {
  day: "dayLogs",
  item: "doneItems",
  status: "blockStatus",
  note: "blockNotes",
  link: "projectLinks",
  review: "reviews",
  shift: "shifts",
  elective: "electives",
};

/**
 * Turso implementation: one key-value table, one row per fact, so each mutation touches a single row.
 * Shifts are keyed by a zero-padded sequence number so "undo" removes the highest one.
 */
class TursoProgressStore implements ProgressStore {
  private ready: Promise<void> | null = null;

  private init() {
    this.ready ??= turso()
      .execute(
        `CREATE TABLE IF NOT EXISTS plan_progress (
          kind TEXT NOT NULL,
          key TEXT NOT NULL,
          value TEXT NOT NULL,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (kind, key)
        )`
      )
      .then(() => undefined)
      .catch((e) => {
        this.ready = null;
        throw e;
      });
    return this.ready;
  }

  private async put(kind: Kind, key: string, value: unknown) {
    await this.init();
    await turso().execute({
      sql: `INSERT INTO plan_progress (kind, key, value) VALUES (?, ?, ?)
            ON CONFLICT(kind, key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP`,
      args: [kind, key, JSON.stringify(value)],
    });
  }

  private async del(kind: Kind, key: string) {
    await this.init();
    await turso().execute({ sql: `DELETE FROM plan_progress WHERE kind = ? AND key = ?`, args: [kind, key] });
  }

  async get(): Promise<Progress> {
    await this.init();
    const res = await turso().execute(`SELECT kind, key, value FROM plan_progress ORDER BY kind, key`);
    const p: Progress = structuredClone(EMPTY_PROGRESS);
    for (const row of res.rows) {
      const kind = String(row.kind) as Kind;
      const field = FIELD[kind];
      if (!field) continue;
      const value = JSON.parse(String(row.value));
      if (kind === "shift") p.shifts.push(value);
      else (p[field] as Record<string, unknown>)[String(row.key)] = value;
    }
    return p;
  }

  setDayLog(date: string, log: DayLog | null) {
    return log ? this.put("day", date, log) : this.del("day", date);
  }
  setItemDone(itemId: string, done: boolean, on: string) {
    return done ? this.put("item", itemId, on) : this.del("item", itemId);
  }
  setBlockStatus(blockId: string, status: BlockStatus | null) {
    return status ? this.put("status", blockId, status) : this.del("status", blockId);
  }
  setBlockNote(blockId: string, note: Note | null) {
    return note ? this.put("note", blockId, note) : this.del("note", blockId);
  }
  setProjectLink(itemId: string, links: ProjectLinks) {
    return links.repo || links.writeup ? this.put("link", itemId, links) : this.del("link", itemId);
  }
  setBlockReview(blockId: string, review: BlockReview) {
    return this.put("review", blockId, review);
  }
  async addShift(shift: Shift) {
    await this.init();
    const res = await turso().execute(`SELECT MAX(key) AS k FROM plan_progress WHERE kind = 'shift'`);
    const next = res.rows[0]?.k ? Number(res.rows[0].k) + 1 : 1;
    await this.put("shift", String(next).padStart(6, "0"), shift);
  }
  async undoLastShift() {
    await this.init();
    await turso().execute(
      `DELETE FROM plan_progress WHERE kind = 'shift' AND key = (SELECT MAX(key) FROM plan_progress WHERE kind = 'shift')`
    );
  }
  setElective(id: string, elective: ActiveElective | null) {
    return elective ? this.put("elective", id, elective) : this.del("elective", id);
  }
  async replaceAll(p: Progress) {
    await this.init();
    const row = (kind: Kind, key: string, value: unknown) => ({
      sql: `INSERT INTO plan_progress (kind, key, value) VALUES (?, ?, ?)`,
      args: [kind, key, JSON.stringify(value)],
    });
    const stmts = [
      { sql: `DELETE FROM plan_progress`, args: [] },
      ...Object.entries(p.dayLogs).map(([k, v]) => row("day", k, v)),
      ...Object.entries(p.doneItems).map(([k, v]) => row("item", k, v)),
      ...Object.entries(p.blockStatus).map(([k, v]) => row("status", k, v)),
      ...Object.entries(p.blockNotes).map(([k, v]) => row("note", k, v)),
      ...Object.entries(p.projectLinks).map(([k, v]) => row("link", k, v)),
      ...Object.entries(p.reviews).map(([k, v]) => row("review", k, v)),
      ...p.shifts.map((v, i) => row("shift", String(i + 1).padStart(6, "0"), v)),
      ...Object.entries(p.electives).map(([k, v]) => row("elective", k, v)),
    ];
    await turso().batch(stmts, "write");
  }
}

export const store: ProgressStore = new TursoProgressStore();
