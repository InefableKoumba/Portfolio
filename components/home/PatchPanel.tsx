"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type PanelDomain = {
  id: string;
  title: string;
  desc: string;
  skills: { label: string; projects: string[] }[];
};
export type PanelProject = { id: string; name: string };

type Cable = { key: string; d: string; color: string; skill: string; project: string };

const COLORS: Record<string, string> = {
  software: "var(--color-momo)",
  data: "var(--color-thermal)",
  networks: "var(--color-ok)",
};
const colorOf = (id: string) => COLORS[id] ?? "var(--color-paper)";
const skillKey = (domain: string, label: string) => `${domain}:${label}`;

export default function PatchPanel({
  domains,
  projects,
  labels,
}: {
  domains: PanelDomain[];
  projects: PanelProject[];
  labels: { projects: string; legendCable: string; legendPort: string; hint: string };
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [cables, setCables] = useState<Cable[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [active, setActive] = useState<{ type: "skill" | "project"; key: string } | null>(null);

  const measure = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const box = board.getBoundingClientRect();
    if (box.width < 900) {
      setCables([]);
      return;
    }
    setSize({ w: box.width, h: box.height });
    const out: Cable[] = [];
    for (const dom of domains) {
      for (const s of dom.skills) {
        const port = board.querySelector<HTMLElement>(`[data-port="${CSS.escape(skillKey(dom.id, s.label))}"]`);
        if (!port) continue;
        const pr = port.getBoundingClientRect();
        const x1 = pr.left + pr.width / 2 - box.left;
        const y1 = pr.bottom - box.top - 4;
        for (const pid of s.projects) {
          const jack = board.querySelector<HTMLElement>(`[data-jack="${CSS.escape(pid)}"]`);
          if (!jack) continue;
          const jr = jack.getBoundingClientRect();
          const x2 = jr.left - box.left + 10;
          const y2 = jr.top + jr.height / 2 - box.top;
          const sag = 60 + Math.abs(x2 - x1) * 0.18;
          const d = `M${x1},${y1} C${x1},${y1 + sag} ${x2 - Math.max(80, (x2 - x1) * 0.45)},${y2 + sag * 0.35} ${x2},${y2}`;
          out.push({ key: `${dom.id}:${s.label}>${pid}`, d, color: colorOf(dom.id), skill: skillKey(dom.id, s.label), project: pid });
        }
      }
    }
    setCables(out);
  }, [domains]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(() => measure());
    if (boardRef.current) ro.observe(boardRef.current);
    // fonts change label widths
    document.fonts?.ready.then(() => measure());
    return () => ro.disconnect();
  }, [measure]);

  const hasCables = cables.length > 0;

  // Pin the panel and patch the cables in, one domain after another.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !hasCables) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root, start: "top top+=72", end: "+=110%", pin: true, scrub: 0.6, anticipatePin: 1 },
      });
      for (const dom of domains) {
        const group = gsap.utils.toArray<SVGPathElement>(`[data-cable-domain="${dom.id}"]`);
        tl.fromTo(group, { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.04, duration: 1, ease: "none" });
        tl.to(`[data-port-led="${dom.id}"]`, { opacity: 1, duration: 0.2 }, "<");
      }
    }, root);
    return () => ctx.revert();
  }, [hasCables, domains]);

  const skillLit = (key: string) =>
    !active ||
    (active.type === "skill" ? active.key === key : cables.some((c) => c.skill === key && c.project === active.key));
  const projectLit = (id: string) =>
    !active ||
    (active.type === "project" ? active.key === id : cables.some((c) => c.project === id && c.skill === active.key));
  const cableLit = (c: Cable) => !active || (active.type === "skill" ? c.skill === active.key : c.project === active.key);

  return (
    <div ref={rootRef}>
      <div ref={boardRef} className="relative hidden rounded-[8px] bg-ink-2 p-8 ring-1 ring-line-strong lg:block">
        <div aria-hidden="true" className="dot-matrix absolute inset-0 rounded-[8px] opacity-60" />
        <div className="relative grid grid-cols-[1fr_250px] gap-16">
          <div className="space-y-6">
            {domains.map((dom) => (
              <div key={dom.id} className="rounded-[6px] bg-ink-3 p-5 ring-1 ring-black/70">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="t-display text-[28px] text-fg">
                    <span className="mr-3 inline-block h-3 w-3 rounded-full align-middle" style={{ background: colorOf(dom.id) }} />
                    {dom.title}
                  </h3>
                  <p className="max-w-[360px] text-right text-[13px] leading-snug text-subtle">{dom.desc}</p>
                </div>
                <ul className="mt-5 grid grid-cols-8 gap-3">
                  {dom.skills.map((s) => {
                    const key = skillKey(dom.id, s.label);
                    const used = s.projects.length > 0;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          data-port={key}
                          onMouseEnter={() => setActive({ type: "skill", key })}
                          onMouseLeave={() => setActive(null)}
                          onFocus={() => setActive({ type: "skill", key })}
                          onBlur={() => setActive(null)}
                          className={`group flex w-full flex-col items-center gap-2 transition-opacity duration-300 ${skillLit(key) ? "opacity-100" : "opacity-30"}`}
                        >
                          <span
                            data-port-led={used ? dom.id : undefined}
                            className={`h-1.5 w-1.5 rounded-full ${used ? "opacity-20" : "opacity-15"}`}
                            style={{ background: used ? colorOf(dom.id) : "var(--color-subtle)" }}
                          />
                          <span className="relative flex h-9 w-11 items-end justify-center rounded-[3px] bg-black pb-1 shadow-[inset_0_3px_6px_rgb(0_0_0/0.9)] ring-1 ring-line-strong">
                            <span className="h-3 w-6 rounded-t-[2px] border border-b-0 border-line-strong" />
                          </span>
                          <span className="min-h-[2.4em] text-center font-mono text-[10px] uppercase leading-tight tracking-[0.06em] text-muted">
                            {s.label}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div>
            <p className="t-label text-subtle">{labels.projects}</p>
            <ul className="mt-4 space-y-2">
              {projects.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    data-jack={p.id}
                    onMouseEnter={() => setActive({ type: "project", key: p.id })}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive({ type: "project", key: p.id })}
                    onBlur={() => setActive(null)}
                    className={`flex w-full items-center gap-3 rounded-[4px] bg-ink-3 py-2 pl-2 pr-3 text-left ring-1 ring-black/70 transition-opacity duration-300 ${
                      projectLit(p.id) ? "opacity-100" : "opacity-30"
                    }`}
                  >
                    <span className="h-5 w-5 shrink-0 rounded-full bg-black shadow-[inset_0_2px_4px_rgb(0_0_0/0.9)] ring-1 ring-line-strong" />
                    <span className="t-display truncate text-[22px] leading-none text-fg">{p.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {hasCables && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            width={size.w}
            height={size.h}
            viewBox={`0 0 ${size.w} ${size.h}`}
          >
            {cables.map((c) => (
              <path
                key={c.key}
                d={c.d}
                pathLength={1}
                data-cable-domain={c.key.split(":")[0]}
                fill="none"
                stroke={c.color}
                strokeWidth={cableLit(c) && active ? 3.2 : 2.2}
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset={0}
                style={{ opacity: cableLit(c) ? (active ? 1 : 0.42) : 0.04, transition: "opacity 300ms, stroke-width 300ms" }}
              />
            ))}
          </svg>
        )}
      </div>

      {/* Small screens: the same data as an LED matrix */}
      <div className="lg:hidden">
        <ol className="mb-8 flex flex-wrap gap-x-4 gap-y-1 t-label text-subtle">
          {projects.map((p, i) => (
            <li key={p.id}>
              <span className="text-muted">{i + 1}</span> {p.name}
            </li>
          ))}
        </ol>
        {domains.map((dom) => (
          <div key={dom.id} className="mt-10 first:mt-0">
            <h3 className="t-display flex items-center gap-3 text-[30px] text-fg">
              <span className="inline-block h-3 w-3 rounded-full" style={{ background: colorOf(dom.id) }} />
              {dom.title}
            </h3>
            <p className="mt-1 text-[14px] text-subtle">{dom.desc}</p>
            <ul className="mt-4 border-t border-line">
              {dom.skills.map((s) => (
                <li key={s.label} className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                  <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-fg">{s.label}</span>
                  <span className="flex gap-1" aria-label={s.projects.map((id) => projects.find((p) => p.id === id)?.name).join(", ")}>
                    {projects.map((p) => (
                      <span
                        key={p.id}
                        title={p.name}
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: s.projects.includes(p.id) ? colorOf(dom.id) : "var(--color-line)" }}
                      />
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-2 t-label text-subtle md:grid-cols-2 md:gap-10">
        <p>— {labels.legendCable}</p>
        <p>○ {labels.legendPort}</p>
        <p className="hidden text-muted lg:block">↳ {labels.hint}</p>
      </div>
    </div>
  );
}
