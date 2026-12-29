"use client";

import { useActionState, useRef, useState } from "react";
import { importProgress, signInAction, signOutAction } from "@/lib/plan/actions";
import { useAction } from "./useAction";
import { ErrorText, btn, btnPrimary, input } from "./ui";

export function SignInForm({ locale }: { locale: string }) {
  const [state, action, pending] = useActionState(signInAction, {});
  return (
    <form action={action} className="max-w-[420px] space-y-3">
      <input type="hidden" name="lang" value={locale} />
      <label className="block">
        <span className="t-label text-subtle">Passphrase</span>
        <input type="password" name="passphrase" required autoComplete="current-password" className={`${input} mt-2`} />
      </label>
      <button type="submit" disabled={pending} className={btnPrimary}>Sign in</button>
      <ErrorText error={state.error ?? null} />
    </form>
  );
}

export function SignOutForm({ locale }: { locale: string }) {
  return (
    <form action={signOutAction}>
      <input type="hidden" name="lang" value={locale} />
      <button type="submit" className={btn}>Sign out</button>
    </form>
  );
}

export function Backup({ locale }: { locale: string }) {
  const { pending, error, run } = useAction();
  const [done, setDone] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-4">
      <a href={`/${locale}/plan/export`} className={btn} download>
        Download progress (JSON)
      </a>
      <div>
        <label className="block">
          <span className="t-label text-subtle">Restore from a JSON export. This replaces all current progress.</span>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="mt-2 block w-full text-[14px] text-subtle file:mr-3 file:rounded-control file:border-[1.5px] file:border-solid file:border-ink file:bg-transparent file:font-bold file:px-3 file:py-2 file:text-ink"
            onChange={() => setDone(false)}
          />
        </label>
        <button
          type="button"
          disabled={pending}
          className={`${btn} mt-3`}
          onClick={async () => {
            const f = file.current?.files?.[0];
            if (!f) return;
            if (!confirm("Replace all current progress with this file?")) return;
            const text = await f.text();
            run(() => importProgress(text), () => setDone(true));
          }}
        >
          Import
        </button>
        {done && <p role="status" className="mt-2 t-label text-stamp">Progress restored.</p>}
        <ErrorText error={error} />
      </div>
    </div>
  );
}
