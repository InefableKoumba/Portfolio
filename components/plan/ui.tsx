import type { ReactNode } from "react";
import type { BlockStatus } from "@/lib/plan/types";

export function Card({ children, className = "", label, aside }: { children: ReactNode; className?: string; label?: string; aside?: ReactNode }) {
  return (
    <section className={`border border-line bg-ink-2/60 ${className}`}>
      {label && (
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5 t-label text-subtle">
          <h2>{label}</h2>
          {aside}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function ProgressBar({ pct, label, tone = "momo" }: { pct: number; label: string; tone?: "momo" | "ok" }) {
  const v = Math.round(pct * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 w-full overflow-hidden bg-line"
    >
      <div className={`h-full ${tone === "ok" ? "bg-ok" : "bg-momo"}`} style={{ width: `${v}%` }} />
    </div>
  );
}

const STATUS: Record<BlockStatus, { label: string; cls: string; mark: string }> = {
  not_started: { label: "Not started", cls: "border-line-strong text-subtle", mark: "○" },
  in_progress: { label: "In progress", cls: "border-momo/60 text-momo", mark: "◐" },
  done: { label: "Done", cls: "border-ok/60 text-ok", mark: "●" },
  skipped: { label: "Skipped", cls: "border-line-strong text-muted line-through", mark: "–" },
};

export const statusLabel = (s: BlockStatus) => STATUS[s].label;

export function StatusChip({ status }: { status: BlockStatus }) {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2 py-0.5 t-label ${s.cls}`}>
      <span aria-hidden="true">{s.mark}</span>
      {s.label}
    </span>
  );
}

export function RuleHint({ n, text }: { n: number; text: string }) {
  return (
    <p className="border-l-2 border-momo/60 pl-3 text-[14px] leading-relaxed text-muted">
      <span className="t-label mr-2 text-momo">Rule {n}</span>
      {text}
    </p>
  );
}

export function ErrorText({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="mt-2 text-[14px] text-thermal">
      {error}
    </p>
  );
}

export const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 border border-line-strong px-4 t-label text-fg transition-colors hover:border-momo hover:text-momo disabled:opacity-50 disabled:pointer-events-none";
export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 bg-paper px-5 t-label text-print transition-colors hover:bg-momo disabled:opacity-50 disabled:pointer-events-none";
export const input =
  "w-full border border-line-strong bg-ink px-3 py-2.5 text-[15px] text-fg placeholder:text-subtle focus:border-momo focus:outline-none";
