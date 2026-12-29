"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@phosphor-icons/react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { btnIcon } from "@/components/ui/styles";

type Choice = "system" | "light" | "dark";
type Labels = Dictionary["nav"]["theme"];

// The choice lives in localStorage and is applied through <meta name="color-scheme">, which the
// tokens in globals.css react to. No stored value means "follow the device".
const KEY = "color-scheme";
const listeners = new Set<() => void>();

function readChoice(): Choice {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function applyChoice(choice: Choice) {
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute("content", choice === "system" ? "light dark" : choice);
}

function setChoice(choice: Choice) {
  try {
    if (choice === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {}
  applyChoice(choice);
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    applyChoice(readChoice());
    cb();
  };
  listeners.add(cb);
  mq.addEventListener("change", cb);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener("change", cb);
    window.removeEventListener("storage", onStorage);
  };
}

const isNight = () => {
  const c = readChoice();
  return c === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : c === "dark";
};

/** System / Day / Night, spelled out. Used in the footer and the mobile menu. */
export default function ThemeToggle({ labels }: { labels: Labels }) {
  const choice = useSyncExternalStore<Choice>(subscribe, readChoice, () => "system");
  const options: { id: Choice; text: string }[] = [
    { id: "system", text: labels.system },
    { id: "light", text: labels.day },
    { id: "dark", text: labels.night },
  ];
  return (
    <div role="group" aria-label={labels.label} className="inline-flex rounded-control border border-edge bg-sheet p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={choice === o.id}
          onClick={() => setChoice(o.id)}
          className={`min-h-9 rounded-[6px] px-3 t-label whitespace-nowrap ${
            choice === o.id ? "bg-carbon text-on-carbon" : "text-subtle hover:text-ink"
          }`}
        >
          {o.text}
        </button>
      ))}
    </div>
  );
}

/** One-tap day/night switch for the desktop header. */
export function ThemeIconButton({ labels, className = "" }: { labels: Labels; className?: string }) {
  const night = useSyncExternalStore(subscribe, isNight, () => false);
  const label = night ? labels.to_day : labels.to_night;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        const target: Choice = night ? "light" : "dark";
        const device: Choice = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        setChoice(target === device ? "system" : target);
      }}
      className={`${btnIcon} ${className}`}
    >
      {night ? <SunIcon size={20} aria-hidden="true" /> : <MoonIcon size={20} aria-hidden="true" />}
    </button>
  );
}
