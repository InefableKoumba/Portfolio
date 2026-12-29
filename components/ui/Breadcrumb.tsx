import Link from "next/link";

export default function Breadcrumb({ label, items, current }: { label: string; items: { href: string; label: string }[]; current: string }) {
  return (
    <nav aria-label={label} className="t-small text-subtle">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((i) => (
          <li key={i.href} className="flex items-center gap-2">
            <Link href={i.href} className="font-bold text-carbon hover:underline">
              {i.label}
            </Link>
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page" className="font-bold text-ink">
          {current}
        </li>
      </ol>
    </nav>
  );
}
