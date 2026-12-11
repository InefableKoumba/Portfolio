"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function PlanNav({ locale, owner }: { locale: string; owner: boolean }) {
  const pathname = usePathname() ?? "";
  const base = `/${locale}/plan`;
  const links = [
    { href: base, label: "Dashboard" },
    { href: `${base}/calendar`, label: "Calendar" },
    { href: `${base}/blocks`, label: "Blocks" },
    { href: `${base}/about`, label: "About" },
  ];
  const isActive = (href: string) => (href === base ? pathname === base : pathname.startsWith(href));

  return (
    <nav aria-label="Learning plan" className="border-y border-line">
      <div className="mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-5 no-scrollbar md:px-10">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isActive(l.href) ? "page" : undefined}
            className={`shrink-0 border-b-2 px-3 py-3.5 t-label transition-colors ${
              isActive(l.href) ? "border-momo text-fg" : "border-transparent text-muted hover:text-fg"
            }`}
          >
            {l.label}
          </Link>
        ))}
        <Link
          href={`${base}/owner`}
          aria-current={pathname.startsWith(`${base}/owner`) ? "page" : undefined}
          className="ml-auto flex shrink-0 items-center gap-2 px-3 py-3.5 t-label text-subtle transition-colors hover:text-fg"
        >
          {owner && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ok" />}
          {owner ? "Owner" : "Sign in"}
        </Link>
      </div>
    </nav>
  );
}
