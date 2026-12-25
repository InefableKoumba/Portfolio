import type { ReactNode } from "react";

/** Compact page header for the plan pages. */
export default function PlanHeader({ kicker, title, em, lead, children }: { kicker: string; title: string; em?: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden">
      <div aria-hidden="true" className="dot-matrix absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="relative mx-auto max-w-[1440px] px-5 pt-12 pb-10 md:px-10 md:pt-16 md:pb-12">
        <p className="flex items-center gap-3 t-label text-muted">
          <span className="text-momo">{kicker}</span>
          <span aria-hidden="true" className="h-px w-10 bg-line-strong" />
          <span>Systems &amp; infrastructure plan</span>
        </p>
        <h1 className="t-display mt-5 text-[clamp(32px,4.5vw,64px)] text-fg">
          {title} {em && <span className="t-em text-momo">{em}</span>}
        </h1>
        {lead && <p className="mt-6 max-w-[760px] text-[17px] leading-relaxed text-muted">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
