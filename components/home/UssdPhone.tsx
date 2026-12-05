"use client";

import { useRef, useState } from "react";

export type UssdOption = { n: string; label: string; href: string; external: boolean };

const KEYS: [string, string][] = [
  ["1", ""],
  ["2", "abc"],
  ["3", "def"],
  ["4", "ghi"],
  ["5", "jkl"],
  ["6", "mno"],
  ["7", "pqrs"],
  ["8", "tuv"],
  ["9", "wxyz"],
  ["*", ""],
  ["0", "+"],
  ["#", ""],
];

/**
 * A feature phone showing a USSD menu, the way Mobile Money is used in Congo.
 * Digits 1–6 open a contact channel; the menu lines are real links too.
 */
export default function UssdPhone({
  dial,
  title,
  options,
  ui,
}: {
  dial: string;
  title: string;
  options: UssdOption[];
  ui: { keypad: string; key: string; opening: string; choose: string };
}) {
  const [typed, setTyped] = useState("");
  const [picked, setPicked] = useState<UssdOption | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const open = (o: UssdOption) => {
    setPicked(o);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPicked(null), 2600);
    if (o.external) window.open(o.href, "_blank", "noopener,noreferrer");
    else window.location.assign(o.href);
  };

  const press = (k: string) => {
    if (navigator.vibrate) navigator.vibrate(8);
    const opt = options.find((o) => o.n === k);
    if (opt) {
      setTyped(k);
      open(opt);
      return;
    }
    if (k === "*") setTyped("");
    else setTyped((t) => (t + k).slice(-10));
  };

  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <div className="rounded-[44px] bg-gradient-to-b from-[#2b2822] to-[#141210] p-5 pb-7 shadow-[0_50px_90px_-30px_rgb(0_0_0/0.95),inset_0_1px_0_rgb(255_255_255/0.08)] ring-1 ring-black">
        <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-black/70" />
        {/* screen */}
        <div className="lcd rounded-[10px] p-4 font-mono text-[13px] leading-[1.55]" aria-live="polite">
          <div className="flex items-center justify-between text-[11px]">
            <span>{dial}</span>
            <span aria-hidden="true" className="flex items-end gap-[2px]">
              {[3, 5, 7, 9].map((h) => (
                <span key={h} className="w-[3px] bg-current" style={{ height: h }} />
              ))}
            </span>
          </div>
          <div className="my-2 h-px bg-current opacity-40" />
          {picked ? (
            <div className="flex min-h-[176px] flex-col justify-center">
              <p className="uppercase">{ui.opening}</p>
              <p className="mt-1 text-[18px] uppercase">{picked.label}</p>
              <p className="mt-3 animate-pulse">▮▮▮▮▯▯</p>
            </div>
          ) : (
            <div className="min-h-[176px]">
              <p className="mb-1 uppercase">{title}</p>
              <ul>
                {options.map((o) => (
                  <li key={o.n}>
                    <a
                      href={o.href}
                      {...(o.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      onClick={(e) => {
                        e.preventDefault();
                        open(o);
                      }}
                      className="-mx-1 flex gap-2 px-1 uppercase hover:bg-[#1f2618] hover:text-[#a7b394] focus-visible:bg-[#1f2618] focus-visible:text-[#a7b394] focus-visible:outline-none"
                    >
                      <span>{o.n}.</span>
                      <span>{o.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-2 flex items-center justify-between text-[11px] uppercase">
            <span>{typed ? typed : ui.choose}</span>
            <span aria-hidden="true">{typed ? "▮" : ""}</span>
          </div>
        </div>
        {/* soft keys */}
        <div className="mt-5 grid grid-cols-3 items-center gap-3 px-2" aria-hidden="true">
          <span className="h-2 rounded-full bg-ok/70" />
          <span className="mx-auto h-9 w-16 rounded-full bg-[#0b0a08] shadow-[inset_0_2px_4px_rgb(0_0_0/0.8)] ring-1 ring-white/5" />
          <span className="h-2 rounded-full bg-thermal/70" />
        </div>
        {/* keypad */}
        <div role="group" aria-label={ui.keypad} className="mt-5 grid grid-cols-3 gap-2.5">
          {KEYS.map(([k, letters]) => (
            <button
              key={k}
              type="button"
              aria-label={`${ui.key} ${k}${options.find((o) => o.n === k) ? ` — ${options.find((o) => o.n === k)!.label}` : ""}`}
              onClick={() => press(k)}
              className="group flex h-12 flex-col items-center justify-center rounded-[14px] bg-[#0f0e0c] text-paper shadow-[0_3px_0_#050504,inset_0_1px_0_rgb(255_255_255/0.06)] transition-[transform,box-shadow,background-color] active:translate-y-[3px] active:shadow-none hover:bg-[#1b1915]"
            >
              <span className="t-display text-[22px] leading-none group-hover:text-momo">{k}</span>
              <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-subtle">{letters}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
