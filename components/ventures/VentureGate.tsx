"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { ventureSignInAction, type VentureActionResult } from "@/lib/ventures/actions";
import { btnPrimary, input } from "@/components/plan/ui";

export default function VentureGate({ lang, authConfigured }: { lang: string; authConfigured: boolean }) {
  const [state, action, pending] = useActionState<VentureActionResult, FormData>(ventureSignInAction, {});
  const [show, setShow] = useState(false);

  return (
    <main className="mx-auto max-w-[560px] px-5 py-20 md:px-10 md:py-28">
      <div className="border border-line bg-ink-2/80 p-7 md:p-9">
        <div className="flex items-center gap-3 t-label text-momo">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Private workspace</span>
        </div>
        <h1 className="t-display mt-4 text-[clamp(36px,5vw,56px)] text-fg">
          Venture <span className="t-em text-momo">Terminal</span>
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Single-operator business studio. Sign in with your owner passphrase to access your projects, operating
          diagrams, missing keys, and financial models.
        </p>

        {!authConfigured ? (
          <p role="alert" className="mt-6 border border-thermal/50 bg-thermal/10 px-4 py-3 text-[14px] text-thermal">
            <code>PLAN_OWNER_SECRET</code> is not configured in this environment. Set it in your deployment settings to
            unlock sign-in.
          </p>
        ) : (
          <form action={action} className="mt-6 space-y-4">
            <input type="hidden" name="lang" value={lang} />
            <div>
              <label htmlFor="venture-passphrase" className="block t-label text-subtle">
                Owner passphrase
              </label>
              <div className="relative mt-2">
                <input
                  id="venture-passphrase"
                  name="passphrase"
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  className={`${input} pr-12`}
                  placeholder="Enter passphrase"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-pressed={show}
                  aria-label={show ? "Hide passphrase" : "Show passphrase"}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted transition-colors hover:text-fg"
                >
                  {show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>
            {state.error && (
              <p role="alert" className="text-[14px] text-thermal">
                {state.error}
              </p>
            )}
            <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
              {pending ? "Unlocking..." : "Unlock workspace"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
