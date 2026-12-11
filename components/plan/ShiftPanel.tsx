"use client";

import { useState } from "react";
import { pushBack, undoShift } from "@/lib/plan/actions";
import type { Shift } from "@/lib/plan/types";
import { useAction } from "./useAction";
import { ErrorText, RuleHint, btn, input } from "./ui";

export default function ShiftPanel({ shifts, rule }: { shifts: Shift[]; rule: string }) {
  const { pending, error, run } = useAction();
  const [weeks, setWeeks] = useState(1);
  const [reason, setReason] = useState("");
  const last = shifts.at(-1);
  const total = shifts.reduce((s, x) => s + x.weeks, 0);

  return (
    <div className="space-y-4">
      <RuleHint n={1} text={rule} />
      <form
        className="grid gap-2 sm:grid-cols-[120px_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          if (!confirm(`Push every block that hasn't started back by ${weeks} week${weeks > 1 ? "s" : ""}?`)) return;
          run(() => pushBack(weeks, reason), () => setReason(""));
        }}
      >
        <label>
          <span className="sr-only">Weeks</span>
          <select value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className={input}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n} week{n > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Reason (optional)</span>
          <input value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" className={input} />
        </label>
        <button type="submit" disabled={pending} className={btn}>
          Push schedule back
        </button>
      </form>
      {last && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[14px] text-muted">
          <span>
            {shifts.length} shift{shifts.length > 1 ? "s" : ""}, {total} week{total > 1 ? "s" : ""} in total. Last: +{last.weeks} on {last.appliedOn}
            {last.reason ? `, “${last.reason}”` : ""}.
          </span>
          <button type="button" disabled={pending} onClick={() => run(() => undoShift())} className="t-label text-subtle hover:text-thermal">
            Undo last shift
          </button>
        </div>
      )}
      <ErrorText error={error} />
    </div>
  );
}
