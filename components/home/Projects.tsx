"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import Ticket from "@/components/ui/Ticket";
import { btnSecondaryDense } from "@/components/ui/styles";

export type ProjectItem = {
  id: string;
  name: string;
  platforms: string[];
  description: string;
  link: string;
  image: string;
  logo?: string;
  stack: string[];
};

const FILTERS = ["all", "Web", "Android", "iOS", "Linux"] as const;
type Filter = (typeof FILTERS)[number];

/** One slip per project. The case study is the full page behind it, hence the carbon-copy shadow. */
export default function Projects({
  items,
  ui,
  work,
  locale,
}: {
  items: ProjectItem[];
  ui: Dictionary["work_ui"];
  work: Dictionary["work"];
  locale: Locale;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const matches = (i: ProjectItem, f: Filter) => f === "all" || i.platforms.includes(f);
  const count = (f: Filter) => items.filter((i) => matches(i, f)).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="group" aria-label={ui.filter_label} className="inline-flex rounded-control border border-edge bg-sheet p-0.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`min-h-11 rounded-[6px] px-3 t-label whitespace-nowrap sm:px-4 ${
                filter === f ? "bg-carbon text-on-carbon" : "text-subtle hover:text-ink"
              }`}
            >
              {f === "all" ? ui.all : f}
            </button>
          ))}
        </div>
        <p className="t-small text-subtle tabular-nums" aria-live="polite">
          {count(filter)} / {items.length} {ui.shown}
        </p>
      </div>

      <ul className="mt-8 grid gap-8 md:grid-cols-2 md:gap-10">
        {items.map((item) => {
          const href = `/${locale}/projects/${item.id}`;
          return (
            <li key={item.id} hidden={!matches(item, filter)}>
              <Ticket
                copy
                className="h-full"
                label={item.platforms.join(", ")}
                action={
                  <Link href={href} aria-label={`${work.case_study}: ${item.name}`} className={btnSecondaryDense}>
                    {work.case_study}
                  </Link>
                }
              >
                <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[16/10] overflow-hidden rounded-paper bg-copy">
                  {item.logo ? (
                    <span className="flex h-full w-full items-center justify-center bg-[#f7f4ee] p-8">
                      {/* eslint-disable-next-line @next/next/no-img-element -- SVG/PNG brand logos render crisply with object-contain */}
                      <img
                        src={item.logo}
                        alt=""
                        className="max-h-[62%] max-w-[74%] object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </span>
                  ) : item.image ? (
                    <Image src={item.image} alt="" fill sizes="(max-width: 768px) 92vw, 520px" className="object-cover object-top" />
                  ) : (
                    <span className="flex h-full items-end p-5 t-display text-[clamp(32px,4vw,44px)]">
                      {item.link ? item.link.replace(/^https?:\/\//, "") : item.name}
                    </span>
                  )}
                </Link>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="t-display text-[34px] leading-none">{item.name}</h3>
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${work.visit} ${item.name}`}
                      className="text-link shrink-0 py-2 text-[14px]"
                    >
                      {work.visit}
                    </a>
                  )}
                </div>
                <p className="mt-2 text-[16px] leading-[1.5]">{item.description}</p>
                {item.stack.length > 0 && (
                  <p className="mt-3 t-small text-subtle">
                    <span className="font-bold">{ui.stack}</span> {item.stack.join(", ")}
                  </p>
                )}
              </Ticket>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
