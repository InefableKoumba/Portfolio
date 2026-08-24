import fs from "fs";
import path from "path";
import { turso, initDb, DbPostIdea } from "../lib/turso";

export interface PostIdea {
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
  status?: "not_started" | "in_progress" | "written" | "scheduled" | "posted";
  notes?: string;
  published_url?: string;
}

function parseMarkdownFile(
  filePath: string,
  source: "koyeba" | "mybgr" | "voltenai",
  source_label: string,
): PostIdea[] {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const ideas: PostIdea[] = [];

  let currentBatch = "Batch 1";
  let currentIdea: (Partial<PostIdea> & { rawTopic?: string }) | null = null;
  let currentField: string | null = null;
  let currentFieldVal: string[] = [];

  const cleanVal = (val: string) => {
    return val.replace(/^[\*_"'\s]+|[\*_"'\s]+$/g, "").trim();
  };

  const flushField = () => {
    if (!currentIdea || !currentField) return;
    const rawVal = currentFieldVal.join("\n").trim();
    const val = cleanVal(rawVal);

    if (currentField === "series") currentIdea.series = val;
    else if (currentField === "workingTitle") currentIdea.title = val;
    else if (currentField === "whyValuable") currentIdea.why_valuable = rawVal;
    else if (currentField === "engineeringInsight")
      currentIdea.engineering_insight = rawVal;
    else if (currentField === "targetAudience")
      currentIdea.target_audience = val;
    else if (currentField === "suggestedFormat")
      currentIdea.suggested_format = val;
    else if (currentField === "difficulty") currentIdea.difficulty = val;
    else if (currentField === "supportingArtifacts")
      currentIdea.supporting_artifacts = rawVal
        .replace(/\n*---+\s*$/g, "")
        .trim();
    currentField = null;
    currentFieldVal = [];
  };

  const flushIdea = () => {
    flushField();
    if (currentIdea && currentIdea.number) {
      const finalTitle =
        currentIdea.title ||
        currentIdea.rawTopic ||
        currentIdea.series ||
        `Idea ${currentIdea.number}`;
      ideas.push({
        id: `${source}-${currentIdea.number}`,
        source,
        source_label,
        number: currentIdea.number,
        batch: currentIdea.batch || currentBatch,
        topic: currentIdea.rawTopic || null,
        title: finalTitle,
        series: currentIdea.series || "General",
        why_valuable: currentIdea.why_valuable || "",
        engineering_insight: currentIdea.engineering_insight || "",
        target_audience: currentIdea.target_audience || "",
        suggested_format: currentIdea.suggested_format || "",
        difficulty: currentIdea.difficulty || "Intermediate",
        supporting_artifacts: currentIdea.supporting_artifacts || "",
        status: "not_started",
        notes: "",
        published_url: "",
      });
    }
    currentIdea = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const batchMatch = line.match(/^#+\s+(Batch\s+\d+.*)/i);
    if (batchMatch) {
      currentBatch = batchMatch[1].trim();
      continue;
    }

    const ideaHeaderMatch = line.match(
      /^###\s+(?:Idea\s+(\d+)(?::\s*(.*))?|(\d+)\.\s*(.*))/i,
    );
    if (ideaHeaderMatch) {
      flushIdea();
      const numStr = ideaHeaderMatch[1] || ideaHeaderMatch[3];
      const inlineTopic = ideaHeaderMatch[2] || ideaHeaderMatch[4] || "";
      const num = parseInt(numStr, 10);
      currentIdea = {
        number: num,
        batch: currentBatch,
        rawTopic: inlineTopic.trim() || undefined,
      };
      continue;
    }

    if (!currentIdea) continue;

    const fieldMatch = line.match(/^(?:[\*\-]\s+)?\*\*([^*]+)\*\*:?\s*(.*)$/);
    if (fieldMatch) {
      flushField();
      const key = fieldMatch[1].trim().toLowerCase().replace(/:$/, "").trim();
      const rest = fieldMatch[2] || "";

      if (key.includes("series")) {
        currentField = "series";
      } else if (key.includes("working title") || key.includes("title")) {
        currentField = "workingTitle";
      } else if (
        key.includes("why") ||
        key.includes("valuable") ||
        key.includes("proposition")
      ) {
        currentField = "whyValuable";
      } else if (key.includes("insight")) {
        currentField = "engineeringInsight";
      } else if (key.includes("target audience") || key.includes("audience")) {
        currentField = "targetAudience";
      } else if (key.includes("suggested format") || key.includes("format")) {
        currentField = "suggestedFormat";
      } else if (key.includes("difficulty")) {
        currentField = "difficulty";
      } else if (
        key.includes("supporting artifacts") ||
        key.includes("artifacts")
      ) {
        currentField = "supportingArtifacts";
      } else {
        currentField = "other";
      }

      currentFieldVal = [rest];
      continue;
    }

    if (currentField) {
      currentFieldVal.push(line);
    }
  }

  flushIdea();
  return ideas;
}

async function run() {
  const rootDir = process.cwd();
  const koyebaIdeas = parseMarkdownFile(
    path.join(rootDir, "koyeba_post_ideas.md"),
    "koyeba",
    "Koyeba Mobile",
  );
  const mybgrIdeas = parseMarkdownFile(
    path.join(rootDir, "mybgr_ideas.md"),
    "mybgr",
    "MyBGR",
  );
  const voltenaiIdeas = parseMarkdownFile(
    path.join(rootDir, "voltenai_post_ideas.md"),
    "voltenai",
    "VoltenAI",
  );

  const allIdeas = [...koyebaIdeas, ...mybgrIdeas, ...voltenaiIdeas];
  console.log(`Parsed total of ${allIdeas.length} ideas.`);

  // Write TypeScript dataset file
  const outPath = path.join(rootDir, "app/[lang]/post-ideas/ideas-data.ts");
  const tsContent = `// Auto-generated post ideas from markdown files
import { DbPostIdea } from "@/lib/turso";

export const INITIAL_POST_IDEAS: DbPostIdea[] = ${JSON.stringify(allIdeas, null, 2)};
`;
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, tsContent, "utf-8");
  console.log(`Wrote dataset to ${outPath}`);

  // Seed into Turso DB
  console.log("Connecting to Turso and initializing tables...");
  await initDb();

  console.log("Seeding all 300 ideas to Turso database...");
  const batchSize = 25;
  for (let i = 0; i < allIdeas.length; i += batchSize) {
    const batch = allIdeas.slice(i, i + batchSize);
    const statements = batch.map((idea) => ({
      sql: `
        INSERT INTO post_ideas (
          id, source, source_label, number, batch, topic, title, series,
          why_valuable, engineering_insight, target_audience, suggested_format,
          difficulty, supporting_artifacts, status, notes, published_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'not_started', '', '')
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
          supporting_artifacts = excluded.supporting_artifacts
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
      ],
    }));

    await turso.batch(statements, "write");
    console.log(
      `Seeded items ${i + 1} to ${Math.min(i + batchSize, allIdeas.length)}`,
    );
  }

  const countRes = await turso.execute(
    "SELECT count(*) as count FROM post_ideas",
  );
  console.log("Turso post_ideas count:", countRes.rows[0]);
}

run().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
