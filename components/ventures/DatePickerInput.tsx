"use client";

import { useMemo, useState } from "react";
import { CalendarBlankIcon, CaretLeftIcon, CaretRightIcon, XIcon } from "@phosphor-icons/react";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function toIso(year: number, month: number, day: number) {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

function parseIso(val: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val);
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]) };
}

function formatDisplay(val: string) {
  const p = parseIso(val);
  if (!p) return "";
  return `${MONTHS[p.month].slice(0, 3)} ${p.day}, ${p.year}`;
}

export default function DatePickerInput({
  id,
  value,
  onChange,
  placeholder = "Select due date",
}: {
  id: string;
  value: string;
  onChange: (isoDate: string) => void;
  placeholder?: string;
}) {
  const today = useMemo(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate(), iso: toIso(d.getFullYear(), d.getMonth(), d.getDate()) };
  }, []);

  const parsed = parseIso(value);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => ({
    year: parsed?.year ?? today.year,
    month: parsed?.month ?? today.month,
  }));

  const daysGrid = useMemo(() => {
    const firstDay = new Date(cursor.year, cursor.month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const cells: ({ day: number; iso: string } | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: toIso(cursor.year, cursor.month, d) });
    }
    return cells;
  }, [cursor]);

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      let m = prev.month + delta;
      let y = prev.year;
      if (m < 0) {
        m = 11;
        y -= 1;
      } else if (m > 11) {
        m = 0;
        y += 1;
      }
      return { year: y, month: m };
    });
  };

  return (
    <div className="relative">
      <div className="flex items-stretch">
        <button
          id={id}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex min-h-11 flex-1 items-center justify-between gap-2 rounded-control border border-edge bg-sheet px-3 py-2 text-left text-[15px] text-ink transition-colors hover:border-carbon focus-visible:border-carbon"
        >
          <span className={value ? "tabular-nums text-[14px] text-ink" : "text-subtle"}>
            {value ? formatDisplay(value) : placeholder}
          </span>
          <CalendarBlankIcon className="h-4 w-4 shrink-0 text-carbon" aria-hidden="true" />
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear date"
            className="flex w-10 items-center justify-center border border-l-0 border-edge bg-desk text-subtle transition-colors hover:text-red"
          >
            <XIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <div
          role="region"
          aria-label="Calendar picker"
          className="mt-2 rounded-control border border-edge bg-sheet p-3 dialog-shadow"
        >
          <div className="flex items-center justify-between border-b border-line pb-2.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center rounded-paper bg-desk text-ink hover:border-carbon hover:text-carbon"
            >
              <CaretLeftIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="t-label text-ink">
              {MONTHS[cursor.month]} {cursor.year}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center rounded-paper bg-desk text-ink hover:border-carbon hover:text-carbon"
            >
              <CaretRightIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((w) => (
              <span key={w} className="py-1 t-small tabular-nums text-subtle">
                {w}
              </span>
            ))}

            {daysGrid.map((cell, idx) => {
              if (!cell) return <span key={`empty-${idx}`} />;
              const isSelected = cell.iso === value;
              const isToday = cell.iso === today.iso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    onChange(cell.iso);
                    setOpen(false);
                  }}
                  className={`flex h-8 w-full items-center justify-center t-small tabular-nums transition-colors ${
                    isSelected
                      ? "bg-carbon font-semibold text-on-carbon"
                      : isToday
                        ? "border border-carbon text-carbon hover:bg-copy"
                        : "text-ink hover:bg-ink/10"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
            <button
              type="button"
              onClick={() => {
                onChange(today.iso);
                setCursor({ year: today.year, month: today.month });
                setOpen(false);
              }}
              className="t-label text-carbon hover:underline"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="t-label text-subtle hover:text-ink"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
