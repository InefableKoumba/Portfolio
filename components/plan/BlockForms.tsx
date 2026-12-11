"use client";

import { useState } from "react";
import {
  activateElective, deactivateElective, saveElectiveChecklist, saveNote, saveReview, setBlockStatus,
} from "@/lib/plan/actions";
import type { BlockReview, BlockStatus, Note } from "@/lib/plan/types";
import { useAction } from "./useAction";
import { ErrorText, RuleHint, btn, input } from "./ui";

export function StatusSelect({ blockId, status, explicit }: { blockId: string; status: BlockStatus; explicit: boolean }) {
  const { pending, error, run } = useAction();
  return (
    <div>
      <label className="flex flex-wrap items-center gap-3">
        <span className="t-label text-subtle">Status</span>
        <select
          value={explicit ? status : "auto"}
          disabled={pending}
          onChange={(e) => run(() => setBlockStatus(blockId, e.target.value === "auto" ? null : (e.target.value as BlockStatus)))}
          className={`${input} w-auto`}
        >
          <option value="auto">Automatic ({status === "in_progress" ? "in progress" : "not started"})</option>
          <option value="not_started">Not started</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
          <option value="skipped">Skipped</option>
        </select>
      </label>
      <ErrorText error={error} />
    </div>
  );
}

export function NoteEditor({ blockId, note }: { blockId: string; note?: Note }) {
  const { pending, error, run } = useAction();
  const [text, setText] = useState(note?.markdown ?? "");
  const [priv, setPriv] = useState(note?.private ?? false);
  const [saved, setSaved] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveNote(blockId, text, priv), () => setSaved(true));
      }}
    >
      <label className="block">
        <span className="t-label text-subtle">Notes (Markdown)</span>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setSaved(false);
          }}
          rows={8}
          maxLength={20000}
          className={`${input} mt-2 font-mono text-[14px]`}
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-[14px] text-muted">
          <input type="checkbox" checked={priv} onChange={(e) => setPriv(e.target.checked)} className="h-4 w-4 accent-[var(--color-momo)]" />
          Private (only you see it)
        </label>
        <button type="submit" disabled={pending} className={btn}>Save note</button>
        {saved && !pending && <span className="t-label text-ok" role="status">Saved</span>}
      </div>
      <ErrorText error={error} />
    </form>
  );
}

export function ReviewForm({ blockId, review, rule }: { blockId: string; review?: BlockReview; rule: string }) {
  const { pending, error, run } = useAction();
  const [r, setR] = useState({ finished: review?.finished ?? "", slipped: review?.slipped ?? "", changes: review?.changes ?? "" });
  const [saved, setSaved] = useState(false);
  const fields: { key: keyof typeof r; label: string }[] = [
    { key: "finished", label: "What did I finish?" },
    { key: "slipped", label: "What slipped?" },
    { key: "changes", label: "What changes next?" },
  ];
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveReview(blockId, r), () => setSaved(true));
      }}
    >
      <RuleHint n={5} text={rule} />
      {fields.map((f) => (
        <label key={f.key} className="block">
          <span className="t-label text-subtle">{f.label}</span>
          <textarea
            value={r[f.key]}
            onChange={(e) => {
              setR({ ...r, [f.key]: e.target.value });
              setSaved(false);
            }}
            rows={3}
            maxLength={5000}
            className={`${input} mt-2`}
          />
        </label>
      ))}
      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className={btn}>Save review</button>
        {saved && !pending && <span className="t-label text-ok" role="status">Saved</span>}
      </div>
      <ErrorText error={error} />
    </form>
  );
}

export function ElectiveToggle({ id, active }: { id: string; active: boolean }) {
  const { pending, error, run } = useAction();
  return (
    <div>
      {active ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => confirm("Remove this elective from the schedule?") && run(() => deactivateElective(id))}
          className="t-label text-subtle hover:text-thermal"
        >
          Remove from schedule
        </button>
      ) : (
        <button type="button" disabled={pending} onClick={() => run(() => activateElective(id))} className={btn}>
          Activate
        </button>
      )}
      <ErrorText error={error} />
    </div>
  );
}

export function ElectiveEditor({
  id, weeks, reading, projects, doneWhen,
}: { id: string; weeks: number; reading: string[]; projects: string[]; doneWhen: string[] }) {
  const { pending, error, run } = useAction();
  const [v, setV] = useState({ weeks, reading: reading.join("\n"), projects: projects.join("\n"), doneWhen: doneWhen.join("\n") });
  const area = (key: "reading" | "projects" | "doneWhen", label: string) => (
    <label className="block">
      <span className="t-label text-subtle">{label} (one per line)</span>
      <textarea value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })} rows={3} className={`${input} mt-2`} />
    </label>
  );
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveElectiveChecklist(id, v));
      }}
    >
      <label className="block max-w-[160px]">
        <span className="t-label text-subtle">Length (weeks)</span>
        <input type="number" min={1} max={26} value={v.weeks} onChange={(e) => setV({ ...v, weeks: Number(e.target.value) })} className={`${input} mt-2`} />
      </label>
      {area("reading", "Reading")}
      {area("projects", "Projects")}
      {area("doneWhen", "Done when")}
      <p className="text-[13px] text-subtle">Changing the text of an item keeps its tick only if its position stays the same.</p>
      <button type="submit" disabled={pending} className={btn}>Save checklist</button>
      <ErrorText error={error} />
    </form>
  );
}
