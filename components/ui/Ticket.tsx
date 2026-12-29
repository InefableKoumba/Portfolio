import type { ReactNode } from "react";

/**
 * A paper slip with a perforated tear-off stub. The stub always holds one action; without an action,
 * use a plain sheet instead. `copy` adds the carbon-copy shadow: there is a full page behind this slip.
 * The pink stub is reserved for the one thing that asks something of the visitor: getting in touch.
 */
export default function Ticket({
  children,
  label,
  action,
  tone = "copy",
  copy = false,
  className = "",
}: {
  children: ReactNode;
  label: ReactNode;
  action: ReactNode;
  tone?: "copy" | "pink";
  copy?: boolean;
  className?: string;
}) {
  return (
    <article className={`ticket ${className}`} data-copy={copy ? "" : undefined}>
      <div className="ticket-body">{children}</div>
      <div className="ticket-stub" data-tone={tone}>
        <strong className="text-[15px] leading-snug">{label}</strong>
        {action}
      </div>
    </article>
  );
}
