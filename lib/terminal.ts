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
