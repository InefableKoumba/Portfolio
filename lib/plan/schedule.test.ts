// Run with `npm run test:plan`. It runs twice, under UTC+1 and UTC−8, to catch off-by-one dates.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ENTRIES } from "./data";
import { addDays, fmtLong, isDateStr, weekday } from "./dates";
import {
  allEntries,
  itemsOf,
  makeShift,
  planDays,
  plannedEnd,
  plannedStart,
  schedule,
  scheduleState,
  streak,
} from "./schedule";
import { EMPTY_PROGRESS, type Progress } from "./types";

const fresh = (patch: Partial<Progress> = {}): Progress => ({ ...structuredClone(EMPTY_PROGRESS), ...patch });
const byId = (p: Progress, id: string) => schedule(allEntries(p), p.shifts).find((e) => e.id === id)!;

test("week 1 is Mon 2027-01-04 → Sun 2027-01-10; week 84 ends Sun 2028-08-13", () => {
  assert.equal(plannedStart(1), "2027-01-04");
  assert.equal(plannedEnd(1), "2027-01-10");
  assert.equal(plannedEnd(84), "2028-08-13");
  assert.equal(weekday("2027-01-04"), 0);
  assert.equal(weekday("2028-08-13"), 6);
});

test("all 22 entries' computed dates match section 9", () => {
  assert.equal(ENTRIES.length, 22);
  for (const e of ENTRIES) {
    assert.equal(plannedStart(e.weekStart), e.start, `${e.id} start`);
    assert.equal(plannedEnd(e.weekEnd), e.end, `${e.id} end`);
  }
});

test("date arithmetic crosses DST, month and leap-year edges", () => {
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2027-03-27", 2), "2027-03-29");
  assert.equal(addDays("2027-12-31", 1), "2028-01-01");
  assert.equal(fmtLong("2027-01-12"), "Tue 12 Jan 2027");
  assert.ok(!isDateStr("2027-02-30"));
});

test("calendar shows 588 days", () => {
  const p = fresh();
  const days = planDays(schedule(allEntries(p), p.shifts));
  assert.equal(days.length, 588);
  assert.equal(days[0], "2027-01-04");
  assert.equal(days.at(-1), "2028-08-13");
});

test("item IDs are generated from the data", () => {
  const ids = itemsOf(allEntries(fresh()).find((e) => e.id === "math")!).map((i) => i.id);
  assert.deepEqual(ids, [
    "math.reading.0", "math.reading.1", "math.reading.2", "math.reading.3",
    "math.project.0", "math.project.1", "math.done.0", "math.done.1",
  ]);
});

test("pushing back 2 weeks moves not-started blocks and the current end; undo restores", () => {
  const today = "2027-02-10"; // inside "foundations" (weeks 4–8)
  const p = fresh({ blockStatus: { math: "done" } });
  p.shifts.push(makeShift(p, today, 2));

  assert.equal(byId(p, "math").start, "2027-01-04");
  assert.equal(byId(p, "math").end, "2027-01-24");
  assert.equal(byId(p, "foundations").start, "2027-01-25");
  assert.equal(byId(p, "foundations").end, "2027-03-14");
  assert.equal(byId(p, "discrete").start, "2027-03-15");
  assert.equal(byId(p, "rest-1").start, "2027-04-19");
  assert.equal(byId(p, "rest-7").end, "2028-08-27");

  p.shifts.pop();
  assert.equal(byId(p, "foundations").end, "2027-02-28");
  assert.equal(byId(p, "discrete").start, "2027-03-01");
});

test("schedule status: countdown, on track, behind, ahead, complete", () => {
  const p = fresh();
  const sched = () => schedule(allEntries(p), p.shifts);

  assert.deepEqual(scheduleState(sched(), p, "2026-12-11"), { kind: "countdown", days: 24 });
  assert.equal(scheduleState(sched(), p, "2028-08-14").kind, "complete");

  const onTrack = scheduleState(sched(), p, "2027-01-06");
  assert.ok(onTrack.kind === "active" && onTrack.slipWeeks === 0 && onTrack.expected.id === "math");

  // Mid-March, still on math: discrete started week 9, math week 1 → 8 weeks behind.
  const behind = scheduleState(sched(), p, "2027-03-10");
  assert.ok(behind.kind === "active" && behind.slipWeeks === -8 && behind.actual?.id === "math");

  p.blockStatus = { math: "done" };
  const ahead = scheduleState(sched(), p, "2027-01-20");
  assert.ok(ahead.kind === "active" && ahead.slipWeeks === 3);

  // Rest week right after discrete, with discrete unfinished: still on track.
  p.blockStatus = { math: "done", foundations: "done" };
  const rest = scheduleState(sched(), p, "2027-04-07");
  assert.ok(rest.kind === "active" && rest.slipWeeks === 0 && rest.expected.id === "rest-1");
});

test("streak skips Sundays and rest weeks, breaks on a missed day", () => {
  const p = fresh();
  const s = schedule(allEntries(p), p.shifts);
  // Fri 8, Sat 9, (Sun 10 off), Mon 11
  p.dayLogs = {
    "2027-01-07": { status: "missed" },
    "2027-01-08": { status: "full" },
    "2027-01-09": { status: "minimum" },
    "2027-01-11": { status: "full" },
  };
  assert.equal(streak(p, s, "2027-01-11"), 3);
  assert.equal(streak(p, s, "2027-01-12"), 3);
});
