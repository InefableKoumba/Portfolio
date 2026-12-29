"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { wrap } from "@/components/ui/styles";

export default function PlanNav({ locale, owner }: { locale: string; owner: boolean }) {
  const pathname = usePathname() ?? "";
  const base = `/${locale}/plan`;
  const links = [
    { href: base, label: "Dashboard" },
    { href: `${base}/calendar`, label: "Calendar" },
    { href: `${base}/blocks`, label: "Blocks" },
    { href: `${base}/about`, label: "About" },
    { href: `${base}/owner`, label: owner ? "Owner" : "Sign in" },
  ];
  const isActive = (href: string) => (href === base ? pathname === base : pathname.startsWith(href));

  return (
    <nav aria-label="Learning plan" className="border-b border-line bg-sheet">
      <ul className={`${wrap} no-scrollbar flex items-center gap-6 overflow-x-auto`}>
        {links.map((l) => (
          <li key={l.href} className="shrink-0 last:ms-auto">
            <Link
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`flex min-h-12 items-center border-b-[3px] pt-[3px] t-label ${
                isActive(l.href) ? "border-carbon text-ink" : "border-transparent text-subtle hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
