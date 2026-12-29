import type { ReactNode } from "react";
import { wrap } from "@/components/ui/styles";

/** Page title for the plan pages. */
export default function PlanHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className={`${wrap} py-10 md:py-14`}>
      <h1 className="t-display text-[clamp(40px,6vw,68px)]">{title}</h1>
      {lead && <p className="mt-4 max-w-[62ch] text-[18px] leading-[1.55]">{lead}</p>}
      {children}
    </header>
  );
}
