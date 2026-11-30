import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary";

const base =
  "inline-flex items-center gap-2 h-11 px-5 rounded-[6px] text-[15px] font-medium transition-colors duration-150";

const variants: Record<Variant, string> = {
  primary: "bg-fg text-bg hover:bg-accent",
  secondary: "border border-line-strong text-fg hover:border-fg",
};

/** Button-styled link. External hrefs open in a new tab. */
export default function ButtonLink({
  href,
  variant = "primary",
  children,
}: {
  href: string;
  variant?: Variant;
  children: ReactNode;
}) {
  const className = `${base} ${variants[variant]}`;
  const external = /^https?:\/\//.test(href) || href.endsWith(".pdf");

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
