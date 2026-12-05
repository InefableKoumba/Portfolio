// Helpers for the "Le Terminal" design system. Pure functions, safe on server and client.

import { PROJECTS_DATA } from "@/app/[lang]/projects-data";

/**
 * Deterministic decorative barcode for a string (Code-39-ish rhythm, not a real symbology).
 * Returns bar widths in units; even indices are bars, odd are gaps.
 */
export function barcode(seed: string, length = 42): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const out: number[] = [2, 1, 1, 1]; // start guard
  for (let i = 0; i < length; i++) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    out.push(1 + (Math.abs(h) % 3));
  }
  out.push(1, 1, 2); // end guard
  return out;
}

/** Map a skill label (as written in the dictionaries) to a pattern that finds it in a project's stack. */
const SKILL_PATTERNS: [RegExp, RegExp][] = [
  [/^go$/i, /\b(go|golang)\b/i],
  [/typescript/i, /typescript/i],
  [/^python$/i, /python/i],
  [/flutter|dart/i, /flutter|\bdart\b/i],
  [/react native/i, /react native/i],
  [/next\.js/i, /next\.js/i],
  [/nestjs/i, /nestjs/i],
  [/docker/i, /docker/i],
  [/\bsas\b/i, /\bsas\b/i],
  [/postgres/i, /postgres/i],
  [/pgvector/i, /pgvector/i],
  [/pandas/i, /pandas/i],
  [/redis/i, /redis/i],
  [/linux/i, /linux/i],
  [/bash/i, /\bbash\b/i],
  [/tcp/i, /tcp\/ip/i],
  [/nginx/i, /nginx/i],
  [/cloudflare/i, /cloudflare/i],
  [/aws/i, /\baws\b/i],
  [/github actions/i, /github actions/i],
];

export function projectsUsingSkill(label: string, projectIds: string[]): string[] {
  const entry = SKILL_PATTERNS.find(([test]) => test.test(label));
  if (!entry) return [];
  const pattern = entry[1];
  return projectIds.filter((id) => {
    const p = PROJECTS_DATA[id];
    if (!p) return false;
    return Object.values(p.techStack).flat().some((t) => pattern.test(t));
  });
}

/** Figures shown on the counter. Every number is derived from data on the page. */
export function terminalStats(input: {
  projectIds: string[];
  certifications: number;
  earliestYear: number;
}) {
  const onStores = input.projectIds.filter((id) => {
    const l = PROJECTS_DATA[id]?.links;
    return Boolean(l?.appStore || l?.playStore);
  }).length;
  return {
    products: input.projectIds.length,
    stores: onStores,
    certs: input.certifications,
    since: input.earliestYear,
  };
}

/** Earliest 4-digit year mentioned in a list of period strings ("OCT 2021 — DEC 2022"). */
export function earliestYear(periods: string[]): number {
  const years = periods.flatMap((p) => (p.match(/\b(19|20)\d{2}\b/g) ?? []).map(Number));
  return Math.min(...years);
}

export const pad = (n: number, width = 2) => String(n).padStart(width, "0");
