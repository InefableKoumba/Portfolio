import type { ReactNode } from "react";

/**
 * Page section with the two-column "ledger" layout:
 * section title in a narrow left column, content on the right.
 * Stacks on small screens.
 */
export default function Section({
  id,
  title,
  aside,
  children,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="border-t border-line">
      <div className="mx-auto max-w-[1120px] px-6 md:px-10 py-20 md:py-28 grid gap-10 md:grid-cols-[200px_1fr] md:gap-16">
        <header>
          <h2 className="font-serif text-[28px] leading-tight text-fg">{title}</h2>
          {aside && <div className="mt-3 text-sm text-subtle">{aside}</div>}
        </header>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
