import Link from "next/link";
import { diffDays, monthShort } from "@/lib/plan/dates";
import type { ScheduledEntry } from "@/lib/plan/schedule";

/** Planned bars for every study block, with the adjusted bar laid over them when a block has moved. */
export default function Gantt({ entries, base, today }: { entries: ScheduledEntry[]; base: string; today: string }) {
  const studies = entries.filter((e) => e.type !== "rest");
  const start = entries[0].plannedStart;
  const end = entries.reduce((m, e) => (e.end > m ? e.end : m), entries[0].end);
  const span = diffDays(start, end) + 1;
  const pct = (d: string) => (diffDays(start, d) / span) * 100;
  const width = (a: string, b: string) => ((diffDays(a, b) + 1) / span) * 100;

  const months: { at: number; label: string }[] = [];
  const [y0, m0] = start.split("-").map(Number);
  for (let y = y0, m = m0; ; m === 12 ? ((m = 1), y++) : m++) {
    const d = `${y}-${String(m).padStart(2, "0")}-01`;
    if (d > end) break;
    if (d >= start) months.push({ at: pct(d), label: m === 1 ? `${monthShort(m)} ${String(y).slice(2)}` : monthShort(m).slice(0, 1) });
  }
  const todayAt = today >= start && today <= end ? pct(today) : null;

  return (
    <figure aria-label="Gantt chart of the study blocks" className="border border-line bg-ink-2/60 p-4 md:p-5">
      <div className="grid grid-cols-[minmax(0,120px)_1fr] gap-x-3 md:grid-cols-[220px_1fr]">
        <span />
        <div className="relative mb-2 h-4">
          {months.map((m) => (
            <span key={m.at} className="absolute t-label text-[9px] text-subtle" style={{ left: `${m.at}%` }}>
              {m.label}
            </span>
          ))}
        </div>
        {studies.map((e) => (
          <div key={e.id} className="contents">
            <Link href={`${base}/blocks/${e.id}`} className="truncate py-1 text-[13px] text-muted hover:text-momo">
              {e.title}
            </Link>
            <div className="relative my-1.5 h-3 bg-line/40">
              {todayAt !== null && <span aria-hidden="true" className="absolute inset-y-[-6px] w-px bg-fg/60" style={{ left: `${todayAt}%` }} />}
              <span
                className={`absolute inset-y-0 ${e.shifted ? "border border-dashed border-subtle" : e.type === "elective" ? "bg-ok/70" : "bg-momo"}`}
                style={{ left: `${pct(e.plannedStart)}%`, width: `${width(e.plannedStart, e.plannedEnd)}%` }}
                title={`${e.title}: planned`}
              />
              {e.shifted && (
                <span
                  className="absolute inset-y-[2px] bg-momo"
                  style={{ left: `${pct(e.start)}%`, width: `${width(e.start, e.end)}%` }}
                  title={`${e.title}: adjusted`}
                />
              )}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-4 flex flex-wrap gap-x-5 gap-y-2 t-label text-subtle">
        <span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-5 bg-momo" /> Scheduled</span>
        <span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-5 border border-dashed border-subtle" /> Planned, before shifts</span>
        <span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-px bg-fg/60" /> Today</span>
      </figcaption>
    </figure>
  );
}
