"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowLeft,
  Check,
  Download,
  LayoutDashboard,
  ListChecks,
  Network,
  Save,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { deleteVentureAction, saveVentureAction } from "@/lib/ventures/actions";
import type { Venture } from "@/lib/ventures/types";
import { btn } from "@/components/plan/ui";
import OverviewTab from "./OverviewTab";
import OperationsCanvas from "./OperationsCanvas";
import TasksTab from "./TasksTab";
import FinancesTab from "./FinancesTab";

type TabKey = "overview" | "canvas" | "tasks" | "finances";

const TABS: { key: TabKey; label: string; Icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "Overview", Icon: LayoutDashboard },
  { key: "canvas", label: "Operations Canvas", Icon: Network },
  { key: "tasks", label: "Tasks", Icon: ListChecks },
  { key: "finances", label: "Finances", Icon: Wallet },
];

export default function VentureWorkspace({ initialVenture, lang }: { initialVenture: Venture; lang: string }) {
  const [venture, setVenture] = useState<Venture>(initialVenture);
  const [tab, setTab] = useState<TabKey>("overview");
  const [saveState, setSaveState] = useState<"saved" | "dirty" | "saving" | "error">("saved");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef(venture);

  useEffect(() => {
    latestRef.current = venture;
  }, [venture]);

  const persist = useCallback(async (data: Venture) => {
    setSaveState("saving");
    setErrorMsg(null);
    const res = await saveVentureAction(data);
    if (res.error) {
      setSaveState("error");
      setErrorMsg(res.error);
    } else {
      setSaveState("saved");
    }
  }, []);

  const handleChange = useCallback(
    (updater: (v: Venture) => Venture) => {
      setVenture((prev) => {
        const next = updater(prev);
        latestRef.current = next;
        return next;
      });
      setSaveState("dirty");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        void persist(latestRef.current);
      }, 900);
    },
    [persist]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(venture, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${venture.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "venture"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const confirmDelete = () => {
    startDelete(async () => {
      const res = await deleteVentureAction(venture.id, lang);
      if (res?.error) {
        setErrorMsg(res.error);
        deleteDialogRef.current?.close();
      }
    });
  };

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-8 md:px-10 md:py-10">
      {/* Top Workspace Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div className="min-w-0">
          <Link
            href={`/${lang}/ventures`}
            className="inline-flex items-center gap-1.5 t-label text-subtle transition-colors hover:text-momo"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All projects
          </Link>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <h1 className="t-display text-[clamp(26px,3.4vw,42px)] text-fg">{venture.name}</h1>
            <span className="border border-momo/50 px-2 py-0.5 t-label text-momo">{venture.stage}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span role="status" className="mr-1 inline-flex items-center gap-1.5 t-label text-subtle">
            {saveState === "saved" && (
              <>
                <Check className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                Saved
              </>
            )}
            {saveState === "saving" && <span className="text-momo">Saving...</span>}
            {saveState === "dirty" && <span className="text-momo">Unsaved changes</span>}
            {saveState === "error" && <span className="text-thermal">Save failed</span>}
          </span>

          <button
            type="button"
            onClick={() => void persist(latestRef.current)}
            disabled={saveState === "saving"}
            className={btn}
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save
          </button>

          <button type="button" onClick={exportJson} className={btn} title="Export project as JSON">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            JSON
          </button>

          <button
            type="button"
            onClick={() => deleteDialogRef.current?.showModal()}
            aria-label="Delete project"
            className="inline-flex min-h-11 items-center justify-center border border-line-strong px-3 text-subtle transition-colors hover:border-thermal hover:text-thermal"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {errorMsg && (
        <p role="alert" className="mt-4 border border-thermal/50 bg-thermal/10 px-4 py-2.5 text-[14px] text-thermal">
          {errorMsg}
        </p>
      )}

      {/* Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Project sections"
        className="mt-4 flex items-center gap-1 overflow-x-auto border-b border-line no-scrollbar"
      >
        {TABS.map(({ key, label, Icon }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3.5 t-label transition-colors ${
                active ? "border-momo text-fg" : "border-transparent text-muted hover:text-fg"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-momo" : "text-subtle"}`} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <div className="mt-6">
        {tab === "overview" && <OverviewTab venture={venture} onChange={handleChange} onNavigate={setTab} />}
        {tab === "canvas" && <OperationsCanvas venture={venture} onChange={handleChange} />}
        {tab === "tasks" && <TasksTab venture={venture} onChange={handleChange} />}
        {tab === "finances" && <FinancesTab venture={venture} onChange={handleChange} />}
      </div>

      {/* Native <dialog> delete confirmation */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-venture-title"
        className="m-auto w-[min(92vw,440px)] border border-line-strong bg-ink-2 p-0 text-fg shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h1 id="delete-venture-title" className="t-display text-2xl text-thermal">
            Delete Project?
          </h1>
          <button
            type="button"
            onClick={() => deleteDialogRef.current?.close()}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center text-muted hover:text-fg"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="space-y-5 p-5">
          <p className="text-[14px] leading-relaxed text-muted">
            Permanently delete <strong className="text-fg">{venture.name}</strong>, including its operations canvas,
            requirements, missing keys, tasks, and financial projections? This cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-3">
            <button type="button" autoFocus onClick={() => deleteDialogRef.current?.close()} className={btn}>
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={confirmDelete}
              className="inline-flex min-h-11 items-center justify-center gap-2 bg-thermal px-5 t-label text-ink transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete permanently"}
            </button>
          </div>
        </div>
      </dialog>
    </main>
  );
}
