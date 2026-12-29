import type { ReactNode } from "react";

/** A section title and, optionally, one plain sentence under it. No eyebrow, no highlighted word. */
export default function SectionHeading({ id, title, children }: { id?: string; title: string; children?: ReactNode }) {
  return (
    <div>
      <h2 id={id} className="t-display text-[clamp(40px,6vw,72px)]">
        {title}
      </h2>
      {children && <p className="mt-4 max-w-[60ch] text-[18px] leading-[1.5] text-subtle">{children}</p>}
    </div>
  );
}
