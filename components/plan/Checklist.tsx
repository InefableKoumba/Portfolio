"use client";

import { useState } from "react";
import { CheckIcon, CircleIcon } from "@phosphor-icons/react";
import { saveLinks, toggleItem } from "@/lib/plan/actions";
import { fmtDate } from "@/lib/plan/dates";
import type { ProjectLinks } from "@/lib/plan/types";
import { useAction } from "./useAction";
import { ErrorText, btn, input } from "./ui";

export interface ChecklistItem {
  id: string;
  text: string;
  light?: boolean;
  doneOn?: string;
  links?: ProjectLinks;
  project?: boolean;
}

function Links({ links }: { links?: ProjectLinks }) {
  if (!links?.repo && !links?.writeup) return null;
  return (
    <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
      {links.repo && (
        <a href={links.repo} target="_blank" rel="noopener noreferrer" className="text-link text-[14px]">
          Repository
        </a>
      )}
      {links.writeup && (
        <a href={links.writeup} target="_blank" rel="noopener noreferrer" className="text-link text-[14px]">
          Write-up
        </a>
      )}
    </span>
  );
}

function LinkEditor({ item, onClose }: { item: ChecklistItem; onClose: () => void }) {
  const { pending, error, run } = useAction();
  const [repo, setRepo] = useState(item.links?.repo ?? "");
  const [writeup, setWriteup] = useState(item.links?.writeup ?? "");
  return (
    <form
      className="mt-3 grid gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveLinks(item.id, repo, writeup), onClose);
      }}
    >
      <label className="block">
        <span className="t-label text-subtle">GitHub URL</span>
        <input type="url" value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/…" className={`${input} mt-1`} />
      </label>
      <label className="block">
        <span className="t-label text-subtle">Write-up URL (optional)</span>
        <input type="url" value={writeup} onChange={(e) => setWriteup(e.target.value)} placeholder="https://…" className={`${input} mt-1`} />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={btn}>Save links</button>
        <button type="button" onClick={onClose} className="t-label px-3 text-subtle hover:text-ink">Cancel</button>
      </div>
      <ErrorText error={error} />
    </form>
  );
}

function Row({ item, owner }: { item: ChecklistItem; owner: boolean }) {
  const { pending, error, run } = useAction();
  const [editing, setEditing] = useState(false);
  const done = Boolean(item.doneOn);

  return (
    <li className="border-b border-line py-3.5 last:border-b-0">
      <div className="flex items-start gap-3">
        {owner ? (
          <input
            type="checkbox"
            checked={done}
            disabled={pending}
            onChange={(e) => run(() => toggleItem(item.id, e.target.checked))}
            aria-label={item.text}
            className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-stamp"
          />
        ) : (
          <span aria-hidden="true" className={`mt-0.5 w-5 shrink-0 ${done ? "text-stamp" : "text-subtle"}`}>
            {done ? <CheckIcon size={18} aria-hidden="true" /> : <CircleIcon size={18} aria-hidden="true" />}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className={`text-[15px] leading-relaxed ${done ? "text-subtle" : "text-ink"}`}>
            {!owner && <span className="sr-only">{done ? "Done: " : "Not done: "}</span>}
            {item.text}
            {item.light && <span className="ml-2 t-label text-subtle">Light reading</span>}
          </p>
          {done && <p className="t-label mt-1 text-stamp">Done {fmtDate(item.doneOn!)}</p>}
          {item.project && <Links links={item.links} />}
          {item.project && owner && !editing && (
            <button type="button" onClick={() => setEditing(true)} className="mt-1.5 t-label text-subtle hover:text-ink">
              {item.links?.repo || item.links?.writeup ? "Edit links" : "+ Add GitHub link"}
            </button>
          )}
          {editing && <LinkEditor item={item} onClose={() => setEditing(false)} />}
          <ErrorText error={error} />
        </div>
      </div>
    </li>
  );
}

export default function Checklist({ items, owner }: { items: ChecklistItem[]; owner: boolean }) {
  return (
    <ul>
      {items.map((i) => (
        <Row key={i.id} item={i} owner={owner} />
      ))}
    </ul>
  );
}
