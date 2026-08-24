import { createClient } from "@libsql/client";

const TURSO_URL =
  process.env.TURSO_DATABASE_URL ||
  "libsql://portfolio-inefablekoumba.aws-eu-west-1.turso.io";

const TURSO_TOKEN =
  process.env.TURSO_AUTH_TOKEN ||
  "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3ODc1NzQyNjcsImlkIjoiMDFhMDMzYmEtNWYwMS03MThjLTg3NjUtZmUwMjBhNGQxYWVhIiwia2lkIjoieHo3VG5nSHN0TmZMRm1DUEZBZUhualBFbW84VmhNUDJka1gzbUdKTUxWcyIsInJpZCI6IjAwZDY3N2FjLWFiZjAtNDhhMS1iNzJmLTdlNWVmYjRlZDFjOSJ9.Yyp7gRFhwf2sEglIt4VjrQg1S45hBHHndV2iZ2fKmeA194p1dJCqPfQSAn10wHNgd3qJm5fnPiv7RJ-IXcINBw";

export const turso = createClient({
  url: TURSO_URL,
  authToken: TURSO_TOKEN,
});

export type PostIdeaStatus =
  | "not_started"
  | "in_progress"
  | "written"
  | "scheduled"
  | "posted";

export interface DbPostIdea {
  id: string;
  source: "koyeba" | "mybgr" | "voltenai";
  source_label: string;
  number: number;
  batch: string;
  topic?: string | null;
  title: string;
  series: string;
  why_valuable: string;
  engineering_insight: string;
  target_audience: string;
  suggested_format: string;
  difficulty: string;
  supporting_artifacts: string;
  status: PostIdeaStatus;
  notes: string;
  published_url: string;
  created_at?: string;
  updated_at?: string;
}

export async function initDb(): Promise<void> {
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS post_ideas (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL,
      source_label TEXT NOT NULL,
      number INTEGER NOT NULL,
      batch TEXT NOT NULL,
      topic TEXT,
      title TEXT NOT NULL,
      series TEXT NOT NULL,
      why_valuable TEXT NOT NULL,
      engineering_insight TEXT NOT NULL,
      target_audience TEXT NOT NULL,
      suggested_format TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      supporting_artifacts TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'not_started',
      notes TEXT DEFAULT '',
      published_url TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await turso.execute(`
    CREATE INDEX IF NOT EXISTS idx_post_ideas_source ON post_ideas(source);
  `);
  await turso.execute(`
    CREATE INDEX IF NOT EXISTS idx_post_ideas_status ON post_ideas(status);
  `);
  await turso.execute(`
    CREATE INDEX IF NOT EXISTS idx_post_ideas_series ON post_ideas(series);
  `);
}

export async function getAllPostIdeas(): Promise<DbPostIdea[]> {
  await initDb();
  const res = await turso.execute({
    sql: `SELECT * FROM post_ideas ORDER BY source ASC, number ASC`,
    args: [],
  });

  return res.rows.map((r) => ({
    id: String(r.id),
    source: r.source as "koyeba" | "mybgr" | "voltenai",
    source_label: String(r.source_label),
    number: Number(r.number),
    batch: String(r.batch),
    topic: r.topic ? String(r.topic) : null,
    title: String(r.title),
    series: String(r.series),
    why_valuable: String(r.why_valuable),
    engineering_insight: String(r.engineering_insight),
    target_audience: String(r.target_audience),
    suggested_format: String(r.suggested_format),
    difficulty: String(r.difficulty),
    supporting_artifacts: String(r.supporting_artifacts),
    status: (r.status as PostIdeaStatus) || "not_started",
    notes: r.notes ? String(r.notes) : "",
    published_url: r.published_url ? String(r.published_url) : "",
    created_at: r.created_at ? String(r.created_at) : undefined,
    updated_at: r.updated_at ? String(r.updated_at) : undefined,
  }));
}

export async function updatePostIdeaStatus(
  id: string,
  data: {
    status?: PostIdeaStatus;
    notes?: string;
    published_url?: string;
  }
): Promise<DbPostIdea | null> {
  await initDb();

  const updates: string[] = ["updated_at = CURRENT_TIMESTAMP"];
  const args: (string | number)[] = [];

  if (data.status !== undefined) {
    updates.push("status = ?");
    args.push(data.status);
  }
  if (data.notes !== undefined) {
    updates.push("notes = ?");
    args.push(data.notes);
  }
  if (data.published_url !== undefined) {
    updates.push("published_url = ?");
    args.push(data.published_url);
  }

  args.push(id);

  await turso.execute({
    sql: `UPDATE post_ideas SET ${updates.join(", ")} WHERE id = ?`,
    args,
  });

  const res = await turso.execute({
    sql: `SELECT * FROM post_ideas WHERE id = ? LIMIT 1`,
    args: [id],
  });

  if (res.rows.length === 0) return null;
  const r = res.rows[0];
  return {
    id: String(r.id),
    source: r.source as "koyeba" | "mybgr" | "voltenai",
    source_label: String(r.source_label),
    number: Number(r.number),
    batch: String(r.batch),
    topic: r.topic ? String(r.topic) : null,
    title: String(r.title),
    series: String(r.series),
    why_valuable: String(r.why_valuable),
    engineering_insight: String(r.engineering_insight),
    target_audience: String(r.target_audience),
    suggested_format: String(r.suggested_format),
    difficulty: String(r.difficulty),
    supporting_artifacts: String(r.supporting_artifacts),
    status: (r.status as PostIdeaStatus) || "not_started",
    notes: r.notes ? String(r.notes) : "",
    published_url: r.published_url ? String(r.published_url) : "",
    created_at: r.created_at ? String(r.created_at) : undefined,
    updated_at: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export async function upsertPostIdea(
  idea: Omit<DbPostIdea, "created_at" | "updated_at">
): Promise<void> {
  await turso.execute({
    sql: `
      INSERT INTO post_ideas (
        id, source, source_label, number, batch, topic, title, series,
        why_valuable, engineering_insight, target_audience, suggested_format,
        difficulty, supporting_artifacts, status, notes, published_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        source = excluded.source,
        source_label = excluded.source_label,
        number = excluded.number,
        batch = excluded.batch,
        topic = excluded.topic,
        title = excluded.title,
        series = excluded.series,
        why_valuable = excluded.why_valuable,
        engineering_insight = excluded.engineering_insight,
        target_audience = excluded.target_audience,
        suggested_format = excluded.suggested_format,
        difficulty = excluded.difficulty,
        supporting_artifacts = excluded.supporting_artifacts,
        updated_at = CURRENT_TIMESTAMP
    `,
    args: [
      idea.id,
      idea.source,
      idea.source_label,
      idea.number,
      idea.batch,
      idea.topic || null,
      idea.title,
      idea.series,
      idea.why_valuable,
      idea.engineering_insight,
      idea.target_audience,
      idea.suggested_format,
      idea.difficulty,
      idea.supporting_artifacts,
      idea.status || "not_started",
      idea.notes || "",
      idea.published_url || "",
    ],
  });
}
