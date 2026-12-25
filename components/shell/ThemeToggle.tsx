"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Scheme = "light" | "dark";

function getSystemScheme(): Scheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function getStoredScheme(): Scheme | null {
  try {
    const v = localStorage.getItem("color-scheme");
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

function applyMeta(value: "light dark" | Scheme) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute("content", value);
}

export default function ThemeToggle({ onPaper = false }: { onPaper?: boolean }) {
  const [rendered, setRendered] = useState<Scheme>("dark");

  useEffect(() => {
    const sync = () => {
      const stored = getStoredScheme();
      applyMeta(stored ?? "light dark");
      setRendered(stored ?? getSystemScheme());
    };
    sync();

    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onSystem = () => {
      if (!getStoredScheme()) setRendered(getSystemScheme());
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "color-scheme") sync();
    };
    mq.addEventListener("change", onSystem);
    window.addEventListener("storage", onStorage);
    return () => {
      mq.removeEventListener("change", onSystem);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggle = () => {
    const target: Scheme = rendered === "dark" ? "light" : "dark";
    const system = getSystemScheme();
    try {
      if (target === system) {
        localStorage.removeItem("color-scheme");
        applyMeta("light dark");
      } else {
        localStorage.setItem("color-scheme", target);
        applyMeta(target);
      }
    } catch {
      applyMeta(target);
    }
    setRendered(target);
  };

  const nextLabel = rendered === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={nextLabel}
      title={nextLabel}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-[3px] border transition-colors ${
        onPaper
          ? "border-print/30 text-print hover:border-thermal hover:text-thermal"
          : "border-line-strong text-fg hover:border-momo hover:text-momo"
      }`}
    >
      {rendered === "dark" ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
