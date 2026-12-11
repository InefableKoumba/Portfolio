"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "@/app/[lang]/dictionaries";
import { requireOwner, signIn, signOut } from "./auth";
import { ELECTIVES, WEEK1_START } from "./data";
import { todayStr } from "./dates";
import { allEntries, electiveStart, electiveWeeks, isStudy, itemsOf, makeShift } from "./schedule";
import { store } from "./store";
import type { BlockStatus, DayLog } from "./types";
import * as v from "./validate";
import { InputError } from "./validate";

export type ActionResult = { error?: string };

/** Every mutation: check the owner cookie, run, refresh the plan pages. Only input errors reach the client. */
async function owned(fn: () => Promise<void>): Promise<ActionResult> {
  try {
    await requireOwner();
    await fn();
  } catch (e) {
    if (e instanceof InputError) return { error: e.message };
    if (e instanceof Error && e.message === "Unauthorized") return { error: "Sign in as the owner to edit." };
    console.error("[plan] action failed:", e);
    return { error: "Could not save. Try again." };
  }
  revalidatePath("/[lang]/plan", "layout");
  return {};
}

async function entryById(id: unknown) {
  if (typeof id !== "string") throw new InputError("Unknown block");
  const progress = await store.get();
  const entry = allEntries(progress).find((e) => e.id === id);
  if (!entry) throw new InputError("Unknown block");
  return { entry, progress };
}

async function itemById(id: unknown) {
  if (typeof id !== "string") throw new InputError("Unknown item");
  const progress = await store.get();
  for (const e of allEntries(progress)) {
    const item = itemsOf(e).find((i) => i.id === id);
    if (item) return { item, entry: e, progress };
  }
  throw new InputError("Unknown item");
}

// ---------- Auth ----------

export async function signInAction(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const lang = String(form.get("lang") ?? "fr");
  const ok = await signIn(String(form.get("passphrase") ?? ""));
  if (!ok) return { error: "That passphrase is not right." };
  redirect(`/${hasLocale(lang) ? lang : "fr"}/plan`);
}

export async function signOutAction(form: FormData): Promise<void> {
  const lang = String(form.get("lang") ?? "fr");
  await signOut();
  redirect(`/${hasLocale(lang) ? lang : "fr"}/plan`);
}

// ---------- Days ----------

export async function logDay(date: string, log: DayLog | null): Promise<ActionResult> {
  return owned(async () => {
    if (!v.isDateLike(date) || date < WEEK1_START) throw new InputError("That date is outside the plan.");
    if (date > todayStr()) throw new InputError("You can't log a day that hasn't happened yet.");
    await store.setDayLog(date, log ? v.dayLog(log) : null);
  });
}

// ---------- Blocks ----------

export async function toggleItem(itemId: string, done: boolean): Promise<ActionResult> {
  return owned(async () => {
    const { item } = await itemById(itemId);
    await store.setItemDone(item.id, done === true, todayStr());
  });
}

export async function setBlockStatus(blockId: string, status: BlockStatus | null): Promise<ActionResult> {
  return owned(async () => {
    const { entry } = await entryById(blockId);
    if (!isStudy(entry)) throw new InputError("Rest weeks follow the calendar.");
    await store.setBlockStatus(entry.id, status === null ? null : v.blockStatus(status));
  });
}

export async function saveNote(blockId: string, markdown: string, isPrivate: boolean): Promise<ActionResult> {
  return owned(async () => {
    const { entry } = await entryById(blockId);
    const note = v.note({ markdown, private: isPrivate === true, updatedAt: new Date().toISOString() });
    await store.setBlockNote(entry.id, note.markdown.trim() ? note : null);
  });
}

export async function saveLinks(itemId: string, repo: string, writeup: string): Promise<ActionResult> {
  return owned(async () => {
    const { item } = await itemById(itemId);
    if (item.kind !== "project") throw new InputError("Links belong to projects.");
    await store.setProjectLink(item.id, v.projectLinks({ repo, writeup }));
  });
}

export async function saveReview(
  blockId: string,
  review: { finished: string; slipped: string; changes: string }
): Promise<ActionResult> {
  return owned(async () => {
    const { entry } = await entryById(blockId);
    if (!isStudy(entry)) throw new InputError("Rest weeks have no review.");
    await store.setBlockReview(entry.id, v.review({ ...review, writtenOn: todayStr() }));
  });
}

// ---------- Reschedule ----------

export async function pushBack(weeks: number, reason: string): Promise<ActionResult> {
  return owned(async () => {
    const progress = await store.get();
    const shift = makeShift(progress, todayStr(), weeks, reason?.trim() || undefined);
    if (shift.moved.length === 0 && shift.extended.length === 0) throw new InputError("Nothing left to move.");
    await store.addShift(v.shift(shift));
  });
}

export async function undoShift(): Promise<ActionResult> {
  return owned(() => store.undoLastShift());
}

// ---------- Electives ----------

export async function activateElective(id: string): Promise<ActionResult> {
  return owned(async () => {
    const el = ELECTIVES.find((e) => e.id === id);
    if (!el) throw new InputError("Unknown elective");
    const progress = await store.get();
    if (progress.electives[id]) return;
    await store.setElective(id, {
      start: electiveStart(progress, todayStr()),
      weeks: electiveWeeks(el.duration),
      reading: [el.title],
      projects: [],
      doneWhen: [],
    });
  });
}

export async function deactivateElective(id: string): Promise<ActionResult> {
  return owned(async () => {
    if (!ELECTIVES.some((e) => e.id === id)) throw new InputError("Unknown elective");
    await store.setElective(id, null);
  });
}

export async function saveElectiveChecklist(
  id: string,
  lists: { reading: string; projects: string; doneWhen: string; weeks: number }
): Promise<ActionResult> {
  return owned(async () => {
    const progress = await store.get();
    const current = progress.electives[id];
    if (!current) throw new InputError("Activate the elective first.");
    const lines = (s: string) => String(s ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
    await store.setElective(
      id,
      v.elective({
        ...current,
        weeks: Number(lists.weeks),
        reading: lines(lists.reading),
        projects: lines(lists.projects),
        doneWhen: lines(lists.doneWhen),
      })
    );
  });
}

// ---------- Backup ----------

export async function importProgress(json: string): Promise<ActionResult> {
  return owned(async () => {
    if (typeof json !== "string" || json.length > 5_000_000) throw new InputError("The file is too large.");
    let data: unknown;
    try {
      data = JSON.parse(json);
    } catch {
      throw new InputError("The file is not valid JSON.");
    }
    await store.replaceAll(v.progress(data));
  });
}
