import "server-only";
import { isOwner } from "./auth";
import { store } from "./store";
import { todayStr } from "./dates";
import { allEntries, schedule } from "./schedule";
import { EMPTY_PROGRESS, type Progress } from "./types";

/**
 * Everything a plan page needs, read on the server. Private notes are removed before anything reaches a
 * visitor. If the store is unreachable the plan still renders, without progress.
 */
export async function loadPlan() {
  const owner = await isOwner();
  let progress: Progress;
  let storeError = false;
  try {
    progress = await store.get();
  } catch (e) {
    console.error("[plan] progress store unavailable:", e);
    progress = structuredClone(EMPTY_PROGRESS);
    storeError = true;
  }
  if (!owner) {
    progress.blockNotes = Object.fromEntries(Object.entries(progress.blockNotes).filter(([, n]) => !n.private));
  }
  const today = todayStr();
  const entries = allEntries(progress);
  const sched = schedule(entries, progress.shifts);
  return { owner, progress, today, sched, storeError };
}
