"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/plan/actions";

/** Runs a server action in a transition and keeps its error message. */
export function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<ActionResult>, onDone?: () => void) =>
    start(async () => {
      const r = await fn();
      setError(r.error ?? null);
      if (!r.error) onDone?.();
    });
  return { pending, error, run };
}
