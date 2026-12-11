import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadPlan } from "@/lib/plan/load";
import { ENTRIES, PHASES } from "@/lib/plan/data";
import { RULES } from "@/lib/plan/content";
import { diffDays, fmtDate, fmtRange } from "@/lib/plan/dates";
import { blockProgress, itemsOf, statusOf, type ItemKind } from "@/lib/plan/schedule";
import { Card, ProgressBar, StatusChip } from "@/components/plan/ui";
import Checklist, { type ChecklistItem } from "@/components/plan/Checklist";
import Markdown from "@/components/plan/Markdown";
import { ElectiveEditor, NoteEditor, ReviewForm, StatusSelect } from "@/components/plan/BlockForms";
import StoreNotice from "../../StoreNotice";

type Props = { params: Promise<{ lang: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const e = ENTRIES.find((x) => x.id === id);
  return { title: e?.title ?? "Block" };
}

export default async function BlockPage({ params }: Props) {
  const { lang, id } = await params;
  const { owner, progress, today, sched, storeError } = await loadPlan();
  const base = `/${lang}/plan`;
  const i = sched.findIndex((e) => e.id === id);
  if (i < 0) notFound();
  const e = sched[i];
  const prev = sched.slice(0, i).reverse().find((x) => x.type !== "rest");
  const next = sched.slice(i + 1).find((x) => x.type !== "rest");
  const status = statusOf(e, progress, today);
  const phase = PHASES.find((p) => p.id === e.phase);
  const note = progress.blockNotes[e.id];
  const review = progress.reviews[e.id];

  const items = itemsOf(e);
  const section = (kind: ItemKind): ChecklistItem[] =>
    items
      .filter((x) => x.kind === kind)
      .map((x) => ({ id: x.id, text: x.text, light: x.light, doneOn: progress.doneItems[x.id], links: progress.projectLinks[x.id], project: kind === "project" }));
  const p = blockProgress(e, progress);
  const daysLeft = diffDays(today, e.end) + 1;

  return (
    <article>
      <header className="relative overflow-hidden">
        <div aria-hidden="true" className="dot-matrix absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto max-w-[1440px] px-5 pt-10 pb-10 md:px-10 md:pt-14">
          <Link href={`${base}/blocks`} className="group inline-flex items-center gap-2 t-label text-muted hover:text-momo">
            <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span> All blocks
          </Link>
          <p className="mt-8 t-label text-momo">
            {e.type === "rest" ? "Rest week" : e.type === "elective" ? "Elective" : phase?.title} · Weeks {e.weekStart}–{e.weekEnd}
          </p>
          <h1 className="t-display mt-4 text-[clamp(40px,6.5vw,96px)] text-fg">{e.title}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <StatusChip status={status} />
            <span className="text-[15px] text-muted">{fmtRange(e.start, e.end)}</span>
            {e.shifted && <span className="text-[14px] text-subtle">Planned {fmtRange(e.plannedStart, e.plannedEnd)}</span>}
            {status === "in_progress" && daysLeft > 0 && <span className="t-label text-subtle">{daysLeft} days left</span>}
          </div>
          {e.type !== "rest" && (
            <div className="mt-6 flex max-w-[560px] items-center gap-3">
              <ProgressBar pct={p.pct} label={`${e.title} progress`} />
              <span className="t-label shrink-0 text-subtle">{p.done}/{p.total}</span>
            </div>
          )}
          {owner && e.type !== "rest" && (
            <div className="mt-6">
              <StatusSelect blockId={e.id} status={status} explicit={Boolean(progress.blockStatus[e.id])} />
            </div>
          )}
        </div>
      </header>
      <StoreNotice show={storeError} />

      <div className="mx-auto grid max-w-[1440px] gap-5 px-5 md:px-10 lg:grid-cols-[1.4fr_1fr]">
        {e.type === "rest" ? (
          <Card label="This week" className="lg:col-span-2">
            <p className="text-[17px] text-muted">No new material: finish the project, write it up, and review.</p>
            <p className="mt-3 text-[15px] text-subtle">{RULES[1]}</p>
          </Card>
        ) : (
          <>
            <div className="space-y-5">
              {e.type === "elective" && e.pickIf && (
                <Card label="Pick it if">
                  <p className="text-muted">{e.pickIf}</p>
                </Card>
              )}
              <Card label="Reading">
                {section("reading").length ? <Checklist items={section("reading")} owner={owner} /> : <p className="text-subtle">No reading listed.</p>}
              </Card>
              <Card label="Projects">
                {section("project").length ? <Checklist items={section("project")} owner={owner} /> : <p className="text-subtle">No projects listed.</p>}
              </Card>
              <Card label="Done when">
                {section("done").length ? <Checklist items={section("done")} owner={owner} /> : <p className="text-subtle">No checks listed.</p>}
              </Card>
              {owner && e.type === "elective" && progress.electives[e.id] && (
                <Card label="Edit checklist">
                  <ElectiveEditor id={e.id} {...progress.electives[e.id]} />
                </Card>
              )}
            </div>

            <div className="space-y-5">
              <Card label="Notes" aside={note?.private ? <span className="text-thermal">Private</span> : undefined}>
                {owner ? (
                  <NoteEditor blockId={e.id} note={note} />
                ) : note ? (
                  <Markdown source={note.markdown} />
                ) : (
                  <p className="text-subtle">No notes yet.</p>
                )}
                {owner && note && !note.private && note.markdown.trim() && (
                  <details className="mt-5 border-t border-line pt-4">
                    <summary className="cursor-pointer t-label text-subtle">Preview as visitors see it</summary>
                    <div className="mt-3"><Markdown source={note.markdown} /></div>
                  </details>
                )}
              </Card>

              {(owner || review) && (
                <Card label="Block review" aside={review ? <span>{fmtDate(review.writtenOn)}</span> : undefined}>
                  {owner ? (
                    <ReviewForm blockId={e.id} review={review} rule={RULES[4]} />
                  ) : (
                    review && (
                      <dl className="space-y-4">
                        {([["What did I finish?", review.finished], ["What slipped?", review.slipped], ["What changes next?", review.changes]] as const).map(([q, a]) => (
                          <div key={q}>
                            <dt className="t-label text-subtle">{q}</dt>
                            <dd className="mt-1 whitespace-pre-line text-muted">{a || "—"}</dd>
                          </div>
                        ))}
                      </dl>
                    )
                  )}
                </Card>
              )}
            </div>
          </>
        )}

        <nav aria-label="Other blocks" className="flex flex-wrap justify-between gap-4 border-t border-line pt-6 lg:col-span-2">
          {prev ? (
            <Link href={`${base}/blocks/${prev.id}`} className="t-label text-muted hover:text-momo">← {prev.title}</Link>
          ) : <span />}
          {next && <Link href={`${base}/blocks/${next.id}`} className="t-label text-muted hover:text-momo">{next.title} →</Link>}
        </nav>
      </div>
    </article>
  );
}
