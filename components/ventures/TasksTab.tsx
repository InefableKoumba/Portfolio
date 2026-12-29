"use client";

import { useRef, useState } from "react";
import { CalendarBlankIcon, CaretLeftIcon, CaretRightIcon, DotsSixVerticalIcon, PlusIcon, TrashIcon, XIcon } from "@phosphor-icons/react";
import { makeId } from "@/lib/ventures/metrics";
import type { TaskPriority, TaskStatus, Venture, VentureTask } from "@/lib/ventures/types";
import { btn, btnPrimary, input } from "@/components/plan/ui";
import DatePickerInput from "./DatePickerInput";

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "backlog", label: "Backlog" },
  { status: "in_progress", label: "In progress" },
  { status: "done", label: "Done" },
];

const PRI_CLS: Record<TaskPriority, string> = {
  high: "border-red text-red",
  medium: "border-transparent bg-canary text-ink",
  low: "border-transparent bg-sheet text-subtle",
};

export default function TasksTab({
  venture,
  onChange,
}: {
  venture: Venture;
  onChange: (updater: (v: Venture) => Venture) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  // Add Task dialog form state
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [nodeId, setNodeId] = useState("");
  const [notes, setNotes] = useState("");
  const [initialStatus, setInitialStatus] = useState<TaskStatus>("backlog");
  const [pendingDelete, setPendingDelete] = useState<VentureTask | null>(null);

  // Board filter & Trello drag-and-drop state
  const [filterNode, setFilterNode] = useState("all");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<TaskStatus | null>(null);
  const [overCardId, setOverCardId] = useState<string | null>(null);

  const nodeTitle = (id?: string) => venture.nodes.find((n) => n.id === id)?.title;

  const openAddDialog = (status: TaskStatus = "backlog") => {
    setInitialStatus(status);
    dialogRef.current?.showModal();
  };

  const closeAddDialog = () => {
    dialogRef.current?.close();
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const task: VentureTask = {
      id: makeId("tsk"),
      title: title.trim(),
      status: initialStatus,
      priority,
      dueDate: dueDate || undefined,
      nodeId: nodeId || undefined,
      notes: notes.trim(),
    };
    onChange((v) => ({ ...v, tasks: [task, ...v.tasks] }));
    setTitle("");
    setDueDate("");
    setNotes("");
    closeAddDialog();
  };

  const moveTask = (id: string, targetStatus: TaskStatus, beforeCardId?: string | null) => {
    onChange((v) => {
      const moving = v.tasks.find((t) => t.id === id);
      if (!moving) return v;
      const updated: VentureTask = { ...moving, status: targetStatus };
      const rest = v.tasks.filter((t) => t.id !== id);

      if (beforeCardId && beforeCardId !== id) {
        const idx = rest.findIndex((t) => t.id === beforeCardId);
        if (idx !== -1) {
          rest.splice(idx, 0, updated);
          return { ...v, tasks: rest };
        }
      }
      return { ...v, tasks: [...rest, updated] };
    });
  };

  const requestDeleteTask = (task: VentureTask) => {
    setPendingDelete(task);
    deleteDialogRef.current?.showModal();
  };

  const confirmDeleteTask = () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    onChange((v) => ({ ...v, tasks: v.tasks.filter((t) => t.id !== id) }));
    setPendingDelete(null);
    deleteDialogRef.current?.close();
  };

  const cancelDeleteTask = () => {
    setPendingDelete(null);
    deleteDialogRef.current?.close();
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedId(taskId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", taskId);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setOverCol(null);
    setOverCardId(null);
  };

  const handleColumnDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (overCol !== status) setOverCol(status);
  };

  const handleColumnDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    const id = draggedId || e.dataTransfer.getData("text/plain");
    if (id) moveTask(id, status, overCardId);
    handleDragEnd();
  };

  const visibleTasks =
    filterNode === "all" ? venture.tasks : venture.tasks.filter((t) => t.nodeId === filterNode);

  return (
    <div className="space-y-5">
      {/* Top Action & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-paper bg-sheet px-4 py-3.5">
        <div className="flex items-center gap-3">
          <label htmlFor="tasks-node-filter" className="t-label shrink-0 text-subtle">
            Filter by node
          </label>
          <select
            id="tasks-node-filter"
            value={filterNode}
            onChange={(e) => setFilterNode(e.target.value)}
            className="min-w-[200px]"
          >
            <option value="all">All nodes ({venture.tasks.length})</option>
            {venture.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.title} ({venture.tasks.filter((t) => t.nodeId === n.id).length})
              </option>
            ))}
          </select>
        </div>

        <button type="button" onClick={() => openAddDialog("backlog")} className={btnPrimary}>
          <PlusIcon className="h-4 w-4" aria-hidden="true" />
          Add task
        </button>
      </div>

      {/* Trello-like Drag & Drop Kanban Board */}
      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((col, colIdx) => {
          const items = visibleTasks.filter((t) => t.status === col.status);
          const isDropTarget = overCol === col.status && draggedId !== null;

          return (
            <section
              key={col.status}
              onDragOver={(e) => handleColumnDragOver(e, col.status)}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setOverCol((prev) => (prev === col.status ? null : prev));
                }
              }}
              onDrop={(e) => handleColumnDrop(e, col.status)}
              className={`flex min-h-[380px] flex-col rounded-paper border transition-colors ${
                isDropTarget ? "border-carbon bg-copy/40" : "border-transparent bg-sheet"
              }`}
            >
              <header className="flex items-center justify-between border-b border-line px-4 py-3">
                <div className="flex items-center gap-2">
                  <h2 className="t-display text-[24px] leading-none">{col.label}</h2>
                  <span className="t-small tabular-nums text-subtle">{items.length}</span>
                </div>
                <button
                  type="button"
                  onClick={() => openAddDialog(col.status)}
                  aria-label={`Add task to ${col.label}`}
                  className="flex h-7 w-7 items-center justify-center rounded-control border border-line text-subtle transition-colors hover:border-carbon hover:text-carbon"
                >
                  <PlusIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </header>

              <div className="flex-1 space-y-2.5 p-3.5">
                {items.length === 0 && (
                  <p className="rounded-paper border border-dashed border-edge px-4 py-8 text-[14px] text-subtle">
                    Drop a task here or click + to add.
                  </p>
                )}

                {items.map((t) => {
                  const isDragging = draggedId === t.id;
                  const isOverCard = overCardId === t.id && draggedId !== null && draggedId !== t.id;

                  return (
                    <article
                      key={t.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, t.id)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setOverCol(col.status);
                        setOverCardId(t.id);
                      }}
                      className={`group cursor-grab rounded-paper border bg-desk p-3.5 transition-all active:cursor-grabbing ${
                        isDragging
                          ? "scale-[0.98] border-carbon opacity-45"
                          : isOverCard
                            ? "border-t-2 border-t-carbon border-x-line border-b-line"
                            : "border-transparent hover:border-edge"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <DotsSixVerticalIcon
                          className="mt-0.5 h-4 w-4 shrink-0 text-subtle opacity-60 transition-opacity group-hover:opacity-100"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-[14px] leading-snug ${
                              t.status === "done" ? "text-subtle line-through" : "text-ink"
                            }`}
                          >
                            {t.title}
                          </p>
                          {t.notes && <p className="mt-1 line-clamp-2 text-[14px] text-subtle">{t.notes}</p>}
                        </div>
                        <button
                          type="button"
                          aria-label={`Delete task ${t.title}`}
                          onClick={() => requestDeleteTask(t)}
                          className="shrink-0 text-subtle hover:text-red"
                        >
                          <TrashIcon className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-6 t-label">
                        <span className={`rounded-chip border px-1.5 py-0.5 capitalize ${PRI_CLS[t.priority]}`}>{t.priority}</span>
                        {t.dueDate && (
                          <span className="inline-flex items-center gap-1 text-subtle">
                            <CalendarBlankIcon className="h-4 w-4" aria-hidden="true" />
                            {t.dueDate}
                          </span>
                        )}
                        {t.nodeId && nodeTitle(t.nodeId) && (
                          <span className="rounded-chip bg-copy px-1.5 py-0.5 text-ink">{nodeTitle(t.nodeId)}</span>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 pl-6">
                        {colIdx > 0 ? (
                          <button
                            type="button"
                            onClick={() => moveTask(t.id, COLUMNS[colIdx - 1].status)}
                            className="inline-flex items-center gap-1 t-label text-subtle hover:text-carbon"
                          >
                            <CaretLeftIcon className="h-4 w-4" aria-hidden="true" />
                            {COLUMNS[colIdx - 1].label}
                          </button>
                        ) : (
                          <span />
                        )}
                        {colIdx < COLUMNS.length - 1 && (
                          <button
                            type="button"
                            onClick={() => moveTask(t.id, COLUMNS[colIdx + 1].status)}
                            className="inline-flex items-center gap-1 t-label text-carbon hover:underline"
                          >
                            {COLUMNS[colIdx + 1].label}
                            <CaretRightIcon className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Native <dialog> modal for adding a task */}
      <dialog
        ref={dialogRef}
        aria-labelledby="add-task-dialog-title"
        className="m-auto w-[min(94vw,520px)] rounded-control border border-edge bg-sheet p-0 text-ink dialog-shadow"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h1 id="add-task-dialog-title" className="t-display text-2xl text-ink">
            Add task
          </h1>
          <button
            type="button"
            onClick={closeAddDialog}
            aria-label="Close dialog"
            className="flex h-9 w-9 items-center justify-center rounded-control border border-line text-subtle hover:border-carbon hover:text-ink"
          >
            <XIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={addTask} className="space-y-4 p-6">
          <div>
            <label htmlFor="dialog-task-title" className="block t-label text-subtle">
              Task title <span className="text-red">*</span>
            </label>
            <input
              id="dialog-task-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to get built or executed?"
              className={`${input} mt-1.5`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dialog-task-status" className="block t-label text-subtle">
                Column
              </label>
              <select
                id="dialog-task-status"
                value={initialStatus}
                onChange={(e) => setInitialStatus(e.target.value as TaskStatus)}
                className={`${input} mt-1.5`}
              >
                <option value="backlog">Backlog</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label htmlFor="dialog-task-pri" className="block t-label text-subtle">
                Priority
              </label>
              <select
                id="dialog-task-pri"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className={`${input} mt-1.5`}
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="dialog-task-due" className="block t-label text-subtle">
              Due date
            </label>
            <div className="mt-1.5">
              <DatePickerInput id="dialog-task-due" value={dueDate} onChange={setDueDate} />
            </div>
          </div>

          <div>
            <label htmlFor="dialog-task-node" className="block t-label text-subtle">
              Linked canvas node
            </label>
            <select
              id="dialog-task-node"
              value={nodeId}
              onChange={(e) => setNodeId(e.target.value)}
              className={`${input} mt-1.5`}
            >
              <option value="">Unlinked</option>
              {venture.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dialog-task-notes" className="block t-label text-subtle">
              Notes (optional)
            </label>
            <textarea
              id="dialog-task-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Acceptance criteria, links, context..."
              className={`${input} mt-1.5`}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
            <button type="button" onClick={closeAddDialog} className={btn}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary}>
              <PlusIcon className="h-4 w-4" aria-hidden="true" />
              Create task
            </button>
          </div>
        </form>
      </dialog>

      {/* Native <dialog> confirmation for deleting a task */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-task-dialog-title"
        onCancel={() => setPendingDelete(null)}
        className="m-auto w-[min(92vw,420px)] rounded-control border border-edge bg-sheet p-0 text-ink dialog-shadow"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h1 id="delete-task-dialog-title" className="t-display text-2xl text-red">
            Delete task?
          </h1>
          <button
            type="button"
            onClick={cancelDeleteTask}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center text-subtle hover:text-ink"
          >
            <XIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="space-y-5 p-5">
          <p className="text-[14px] leading-relaxed text-subtle">
            Remove <strong className="text-ink">{pendingDelete?.title}</strong> from this project&apos;s task board?
          </p>
          <div className="flex items-center justify-end gap-3">
            <button type="button" autoFocus onClick={cancelDeleteTask} className={btn}>
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDeleteTask}
              className="inline-flex min-h-11 items-center justify-center rounded-control gap-2 bg-red px-5 t-label text-on-carbon transition-opacity hover:opacity-90"
            >
              Delete task
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
