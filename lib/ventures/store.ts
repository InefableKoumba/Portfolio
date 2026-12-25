import "server-only";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { turso } from "@/lib/turso";
import type { Venture } from "./types";

const LOCAL_FILE = path.join(process.cwd(), ".ventures-local.json");

export function venturesStorageMode(): "turso" | "local" {
  return process.env.TURSO_DATABASE_URL ? "turso" : "local";
}

class TursoVentureStore {
  private ready: Promise<void> | null = null;

  private init() {
    this.ready ??= turso()
      .execute(
        `CREATE TABLE IF NOT EXISTS ventures_store (
          id TEXT PRIMARY KEY,
          data TEXT NOT NULL,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`
      )
      .then(() => undefined)
      .catch((e) => {
        this.ready = null;
        throw e;
      });
    return this.ready;
  }

  async list(): Promise<Venture[]> {
    await this.init();
    const res = await turso().execute(`SELECT data FROM ventures_store ORDER BY updated_at DESC`);
    return res.rows.map((r) => JSON.parse(String(r.data)) as Venture);
  }

  async get(id: string): Promise<Venture | null> {
    await this.init();
    const res = await turso().execute({ sql: `SELECT data FROM ventures_store WHERE id = ?`, args: [id] });
    const row = res.rows[0];
    return row ? (JSON.parse(String(row.data)) as Venture) : null;
  }

  async save(venture: Venture): Promise<void> {
    await this.init();
    const stamped: Venture = { ...venture, updatedAt: new Date().toISOString() };
    await turso().execute({
      sql: `INSERT INTO ventures_store (id, data, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP`,
      args: [stamped.id, JSON.stringify(stamped)],
    });
  }

  async remove(id: string): Promise<void> {
    await this.init();
    await turso().execute({ sql: `DELETE FROM ventures_store WHERE id = ?`, args: [id] });
  }
}

class LocalFileVentureStore {
  private async readAll(): Promise<Record<string, Venture>> {
    try {
      const raw = await readFile(LOCAL_FILE, "utf8");
      return JSON.parse(raw) as Record<string, Venture>;
    } catch {
      return {};
    }
  }

  private async writeAll(map: Record<string, Venture>): Promise<void> {
    await writeFile(LOCAL_FILE, JSON.stringify(map, null, 2), "utf8");
  }

  async list(): Promise<Venture[]> {
    const map = await this.readAll();
    return Object.values(map).sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  }

  async get(id: string): Promise<Venture | null> {
    const map = await this.readAll();
    return map[id] ?? null;
  }

  async save(venture: Venture): Promise<void> {
    const map = await this.readAll();
    map[venture.id] = { ...venture, updatedAt: new Date().toISOString() };
    await this.writeAll(map);
  }

  async remove(id: string): Promise<void> {
    const map = await this.readAll();
    delete map[id];
    await this.writeAll(map);
  }
}

const tursoStore = new TursoVentureStore();
const localStore = new LocalFileVentureStore();

function activeStore() {
  if (process.env.TURSO_DATABASE_URL) return tursoStore;
  if (process.env.NODE_ENV !== "production") return localStore;
  throw new Error("TURSO_DATABASE_URL is not set");
}

export const ventureStore = {
  list: () => activeStore().list(),
  get: (id: string) => activeStore().get(id),
  save: (venture: Venture) => activeStore().save(venture),
  remove: (id: string) => activeStore().remove(id),
};
