import type { ReactNode } from "react";
import type { BlockStatus } from "@/lib/plan/types";
import { btnPrimaryDense, btnSecondaryDense, chip, input } from "@/components/ui/styles";

export { btnPrimaryDense as btnPrimary, btnSecondaryDense as btn, input };

export function Card({ children, className = "", label, aside }: { children: ReactNode; className?: string; label?: string; aside?: ReactNode }) {
  return (
    <section className={`min-w-0 rounded-paper bg-sheet p-5 md:p-6 ${className}`}>
      {label && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className="t-display text-[24px] leading-[1.1] font-bold">{label}</h2>
          {aside && <div className="t-small text-subtle">{aside}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Flat track, yellow fill, ink marker at the end. Green once `tone="done"`. Pair it with words. */
export function ProgressBar({ pct, label, tone = "meter" }: { pct: number; label: string; tone?: "meter" | "done" }) {
  const v = Math.round(pct * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 w-full overflow-hidden rounded-[2px] bg-copy"
    >
      {v > 0 && (
        <div className={`h-full border-e-[3px] border-ink ${tone === "done" ? "bg-stamp" : "bg-meter"}`} style={{ width: `${v}%` }} />
      )}
    </div>
  );
}

const STATUS: Record<BlockStatus, { label: string; cls: string }> = {
  not_started: { label: "Not started", cls: "bg-line text-ink" },
  in_progress: { label: "In progress", cls: "bg-copy text-ink" },
  done: { label: "Done", cls: "border border-stamp text-stamp" },
  skipped: { label: "Skipped", cls: "bg-line text-ink line-through" },
};

export const statusLabel = (s: BlockStatus) => STATUS[s].label;

export function StatusChip({ status }: { status: BlockStatus }) {
  const s = STATUS[status];
  return <span className={`${chip} ${s.cls}`}>{s.label}</span>;
}

export function RuleHint({ n, text }: { n: number; text: string }) {
  return (
    <p className="border-s-[3px] border-carbon ps-3 text-[15px] leading-relaxed text-subtle">
      <strong className="me-2 text-ink">Rule {n}</strong>
      {text}
    </p>
  );
}

export function ErrorText({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="mt-2 t-label text-red">
      {error}
    </p>
  );
}
