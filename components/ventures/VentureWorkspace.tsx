"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeftIcon, CheckIcon, DownloadSimpleIcon, FloppyDiskIcon, ListChecksIcon, SquaresFourIcon, TrashIcon, TreeStructureIcon, WalletIcon, XIcon } from "@phosphor-icons/react";
import { deleteVentureAction, saveVentureAction } from "@/lib/ventures/actions";
import type { Venture } from "@/lib/ventures/types";
import { btn } from "@/components/plan/ui";
import OverviewTab from "./OverviewTab";
import OperationsCanvas from "./OperationsCanvas";
import TasksTab from "./TasksTab";
import FinancesTab from "./FinancesTab";

type TabKey = "overview" | "canvas" | "tasks" | "finances";

const TABS: { key: TabKey; label: string; Icon: typeof SquaresFourIcon }[] = [
  { key: "overview", label: "Overview", Icon: SquaresFourIcon },
  { key: "canvas", label: "Operations canvas", Icon: TreeStructureIcon },
  { key: "tasks", label: "Tasks", Icon: ListChecksIcon },
  { key: "finances", label: "Finances", Icon: WalletIcon },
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
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-6 md:py-10">
      {/* Top Workspace Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div className="min-w-0">
          <Link
            href={`/${lang}/ventures`}
            className="inline-flex items-center gap-1.5 t-label text-subtle transition-colors hover:text-carbon"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
            All projects
          </Link>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <h1 className="t-display text-[clamp(34px,4.5vw,52px)]">{venture.name}</h1>
            <span className="rounded-chip bg-copy px-2 py-0.5 t-label capitalize">{venture.stage}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span role="status" className="mr-1 inline-flex items-center gap-1.5 t-label text-subtle">
            {saveState === "saved" && (
              <>
                <CheckIcon className="h-4 w-4 text-stamp" aria-hidden="true" />
                Saved
              </>
            )}
            {saveState === "saving" && <span className="text-carbon">Saving…</span>}
            {saveState === "dirty" && <span className="text-carbon">Unsaved changes</span>}
            {saveState === "error" && <span className="text-red">Save failed</span>}
          </span>

          <button
            type="button"
            onClick={() => void persist(latestRef.current)}
            disabled={saveState === "saving"}
            className={btn}
          >
            <FloppyDiskIcon className="h-4 w-4" aria-hidden="true" />
            Save
          </button>

          <button type="button" onClick={exportJson} className={btn} title="Export project as JSON">
            <DownloadSimpleIcon className="h-4 w-4" aria-hidden="true" />
            JSON
          </button>

          <button
            type="button"
            onClick={() => deleteDialogRef.current?.showModal()}
            aria-label="Delete project"
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-edge px-3 text-subtle transition-colors hover:border-red hover:text-red"
          >
            <TrashIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {errorMsg && (
        <p role="alert" className="mt-4 rounded-paper border border-red bg-red/10 px-4 py-2.5 text-[14px] text-red">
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
              className={`inline-flex shrink-0 items-center gap-2 border-b-[3px] px-4 py-3.5 t-label transition-colors ${
                active ? "border-carbon text-ink" : "border-transparent text-subtle hover:text-ink"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-carbon" : "text-subtle"}`} aria-hidden="true" />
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
        className="m-auto w-[min(92vw,440px)] rounded-control border border-edge bg-sheet p-0 text-ink dialog-shadow"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h1 id="delete-venture-title" className="t-display text-2xl text-red">
            Delete project?
          </h1>
          <button
            type="button"
            onClick={() => deleteDialogRef.current?.close()}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center text-subtle hover:text-ink"
          >
            <XIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="space-y-5 p-5">
          <p className="text-[14px] leading-relaxed text-subtle">
            Permanently delete <strong className="text-ink">{venture.name}</strong>, including its operations canvas,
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
              className="inline-flex min-h-11 items-center justify-center rounded-control gap-2 bg-red px-5 t-label text-on-carbon transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {deleting ? "Deleting…" : "Delete permanently"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
