"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Cpu,
  DollarSign,
  Flag,
  KeyRound,
  LayoutGrid,
  Link2,
  ListChecks,
  Maximize,
  Maximize2,
  Minimize,
  Plus,
  Trash2,
  Users,
  Workflow,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { formatMoney, makeId } from "@/lib/ventures/metrics";
import type { OpEdge, OpEdgeKind, OpNode, OpNodeKind, OpNodeStatus, Venture } from "@/lib/ventures/types";
import { btn, input } from "@/components/plan/ui";

const NODE_W = 228;
const NODE_H = 104;
const GRID = 20;

const snap = (v: number) => Math.round(v / GRID) * GRID;

const KIND_META: Record<
  OpNodeKind,
  { label: string; accent: string; border: string; badge: string; Icon: typeof Workflow }
> = {
  process: {
    label: "Process",
    accent: "bg-momo",
    border: "border-momo/60",
    badge: "text-momo",
    Icon: Workflow,
  },
  system: {
    label: "System / Tool",
    accent: "bg-fg",
    border: "border-line-strong",
    badge: "text-fg",
    Icon: Cpu,
  },
  revenue: {
    label: "Revenue",
    accent: "bg-ok",
    border: "border-ok/60",
    badge: "text-ok",
    Icon: DollarSign,
  },
  external: {
    label: "External",
    accent: "bg-muted",
    border: "border-line-strong",
    badge: "text-muted",
    Icon: Users,
  },
  milestone: {
    label: "Gate",
    accent: "bg-thermal",
    border: "border-thermal/60",
    badge: "text-thermal",
    Icon: Flag,
  },
};

const EDGE_STYLE: Record<OpEdgeKind, { stroke: string; dash?: string; label: string }> = {
  work: { stroke: "#aaa498", label: "Work flow" },
  money: { stroke: "#34b36c", label: "Money flow" },
  depends: { stroke: "#f4c21b", dash: "6 5", label: "Depends on" },
};

function bezierPath(x1: number, y1: number, x2: number, y2: number) {
  const dx = Math.max(60, Math.abs(x2 - x1) * 0.45);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

export default function OperationsCanvas({
  venture,
  onChange,
}: {
  venture: Venture;
  onChange: (updater: (v: Venture) => Venture) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ x: 40, y: 40, zoom: 1 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(venture.nodes[0]?.id ?? null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [pointerWorld, setPointerWorld] = useState<{ x: number; y: number } | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const dragRef = useRef<
    | { mode: "pan"; startX: number; startY: number; origX: number; origY: number }
    | { mode: "node"; nodeId: string; startX: number; startY: number; origX: number; origY: number }
    | null
  >(null);

  const nodeMap = useMemo(() => new Map(venture.nodes.map((n) => [n.id, n])), [venture.nodes]);

  const linkedStats = useMemo(() => {
    const tasks = new Map<string, number>();
    const keys = new Map<string, number>();
    for (const t of venture.tasks) {
      if (t.nodeId && t.status !== "done") tasks.set(t.nodeId, (tasks.get(t.nodeId) ?? 0) + 1);
    }
    for (const k of venture.missingKeys) {
      if (k.nodeId && k.status !== "secured") keys.set(k.nodeId, (keys.get(k.nodeId) ?? 0) + 1);
    }
    return { tasks, keys };
  }, [venture.tasks, venture.missingKeys]);

  const screenToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: (clientX - rect.left - view.x) / view.zoom,
        y: (clientY - rect.top - view.y) / view.zoom,
      };
    },
    [view]
  );

  // Smooth wheel zoom toward cursor
  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    setView((prev) => {
      const nextZoom = Math.min(2, Math.max(0.25, Number((prev.zoom * factor).toFixed(3))));
      const ratio = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        x: mx - (mx - prev.x) * ratio,
        y: my - (my - prev.y) * ratio,
      };
    });
  }, []);

  const zoomBy = (factor: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const cx = rect ? rect.width / 2 : 400;
    const cy = rect ? rect.height / 2 : 280;
    setView((prev) => {
      const nextZoom = Math.min(2, Math.max(0.25, Number((prev.zoom * factor).toFixed(3))));
      const ratio = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const fitView = useCallback(() => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || venture.nodes.length === 0) {
      setView({ x: 40, y: 40, zoom: 1 });
      return;
    }
    const minX = Math.min(...venture.nodes.map((n) => n.x));
    const minY = Math.min(...venture.nodes.map((n) => n.y));
    const maxX = Math.max(...venture.nodes.map((n) => n.x + NODE_W));
    const maxY = Math.max(...venture.nodes.map((n) => n.y + NODE_H));
    const pad = 64;
    const bw = Math.max(200, maxX - minX + pad * 2);
    const bh = Math.max(160, maxY - minY + pad * 2);
    const z = Math.min(1.15, Math.max(0.35, Math.min(rect.width / bw, rect.height / bh)));
    setView({
      zoom: Number(z.toFixed(3)),
      x: (rect.width - (maxX - minX) * z) / 2 - minX * z,
      y: (rect.height - (maxY - minY) * z) / 2 - minY * z,
    });
  }, [venture.nodes]);

  // Cancel connect mode or exit fullscreen on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (connectFromId) {
        setConnectFromId(null);
      } else if (isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [connectFromId, isFullscreen]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.button !== 1) return;
    if (connectFromId) {
      setConnectFromId(null);
      return;
    }
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setIsPanning(true);
    dragRef.current = {
      mode: "pan",
      startX: e.clientX,
      startY: e.clientY,
      origX: view.x,
      origY: view.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (connectFromId) {
      setPointerWorld(screenToWorld(e.clientX, e.clientY));
    }
    const drag = dragRef.current;
    if (!drag) return;
    if (drag.mode === "pan") {
      setView((prev) => ({
        ...prev,
        x: drag.origX + (e.clientX - drag.startX),
        y: drag.origY + (e.clientY - drag.startY),
      }));
    } else if (drag.mode === "node") {
      const dx = (e.clientX - drag.startX) / view.zoom;
      const dy = (e.clientY - drag.startY) / view.zoom;
      const nx = snap(drag.origX + dx);
      const ny = snap(drag.origY + dy);
      onChange((v) => ({
        ...v,
        nodes: v.nodes.map((n) => (n.id === drag.nodeId ? { ...n, x: nx, y: ny } : n)),
      }));
    }
  };

  const handleCanvasPointerUp = () => {
    dragRef.current = null;
    setIsPanning(false);
  };

  const startNodeDrag = (e: React.PointerEvent, node: OpNode) => {
    e.stopPropagation();
    if (connectFromId) {
      if (connectFromId !== node.id) {
        addEdge(connectFromId, node.id);
      }
      setConnectFromId(null);
      return;
    }
    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
    dragRef.current = {
      mode: "node",
      nodeId: node.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y,
    };
    containerRef.current?.setPointerCapture(e.pointerId);
  };

  const addNode = (kind: OpNodeKind) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const cx = rect ? (rect.width / 2 - view.x) / view.zoom - NODE_W / 2 : 200;
    const cy = rect ? (rect.height / 2 - view.y) / view.zoom - NODE_H / 2 : 160;
    const jitter = (venture.nodes.length % 5) * 24;
    const node: OpNode = {
      id: makeId("node"),
      title: `New ${KIND_META[kind].label}`,
      kind,
      status: "planned",
      x: snap(cx + jitter),
      y: snap(cy + jitter),
      monthlyCost: 0,
      notes: "",
    };
    onChange((v) => ({ ...v, nodes: [...v.nodes, node] }));
    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
  };

  const addEdge = (from: string, to: string, kind: OpEdgeKind = "work") => {
    if (from === to) return;
    const exists = venture.edges.some((ed) => ed.from === from && ed.to === to);
    if (exists) return;
    const edge: OpEdge = { id: makeId("edge"), from, to, kind, label: "" };
    onChange((v) => ({ ...v, edges: [...v.edges, edge] }));
    setSelectedEdgeId(edge.id);
    setSelectedNodeId(null);
  };

  const autoLayout = () => {
    const cols = Math.max(2, Math.ceil(Math.sqrt(venture.nodes.length)));
    onChange((v) => ({
      ...v,
      nodes: v.nodes.map((n, idx) => ({
        ...n,
        x: snap(60 + (idx % cols) * (NODE_W + 90)),
        y: snap(80 + Math.floor(idx / cols) * (NODE_H + 80)),
      })),
    }));
    setTimeout(fitView, 30);
  };

  const updateSelectedNode = (patch: Partial<OpNode>) => {
    if (!selectedNodeId) return;
    onChange((v) => ({
      ...v,
      nodes: v.nodes.map((n) => (n.id === selectedNodeId ? { ...n, ...patch } : n)),
    }));
  };

  const deleteSelectedNode = () => {
    if (!selectedNodeId) return;
    onChange((v) => ({
      ...v,
      nodes: v.nodes.filter((n) => n.id !== selectedNodeId),
      edges: v.edges.filter((ed) => ed.from !== selectedNodeId && ed.to !== selectedNodeId),
    }));
    setSelectedNodeId(null);
  };

  const updateSelectedEdge = (patch: Partial<OpEdge>) => {
    if (!selectedEdgeId) return;
    onChange((v) => ({
      ...v,
      edges: v.edges.map((ed) => (ed.id === selectedEdgeId ? { ...ed, ...patch } : ed)),
    }));
  };

  const deleteSelectedEdge = () => {
    if (!selectedEdgeId) return;
    onChange((v) => ({
      ...v,
      edges: v.edges.filter((ed) => ed.id !== selectedEdgeId),
    }));
    setSelectedEdgeId(null);
  };

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null;
  const selectedEdge = selectedEdgeId ? venture.edges.find((e) => e.id === selectedEdgeId) ?? null : null;

  // Mini-map bounds
  const miniBounds = useMemo(() => {
    if (venture.nodes.length === 0) return { minX: 0, minY: 0, width: 1000, height: 600 };
    const minX = Math.min(0, ...venture.nodes.map((n) => n.x)) - 60;
    const minY = Math.min(0, ...venture.nodes.map((n) => n.y)) - 60;
    const maxX = Math.max(800, ...venture.nodes.map((n) => n.x + NODE_W)) + 60;
    const maxY = Math.max(500, ...venture.nodes.map((n) => n.y + NODE_H)) + 60;
    return { minX, minY, width: maxX - minX, height: maxY - minY };
  }, [venture.nodes]);

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[70] flex flex-col gap-3 bg-ink p-4 md:p-5"
          : "space-y-4"
      }
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-ink-2/80 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-2 t-label text-subtle">Add node:</span>
          {(Object.keys(KIND_META) as OpNodeKind[]).map((kind) => {
            const { label, Icon } = KIND_META[kind];
            return (
              <button
                key={kind}
                type="button"
                onClick={() => addNode(kind)}
                className="inline-flex min-h-9 items-center gap-1.5 border border-line-strong bg-ink px-2.5 t-label text-fg transition-colors hover:border-momo hover:text-momo"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <Icon className="h-3 w-3" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => zoomBy(0.85)}
            aria-label="Zoom out"
            className="flex h-9 w-9 items-center justify-center border border-line-strong bg-ink text-fg hover:border-momo hover:text-momo"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-14 text-center font-mono text-[12px] text-fg">{Math.round(view.zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => zoomBy(1.18)}
            aria-label="Zoom in"
            className="flex h-9 w-9 items-center justify-center border border-line-strong bg-ink text-fg hover:border-momo hover:text-momo"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={fitView}
            title="Fit all nodes in view"
            className="inline-flex h-9 items-center gap-1.5 border border-line-strong bg-ink px-2.5 t-label text-fg hover:border-momo hover:text-momo"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Fit
          </button>
          <button
            type="button"
            onClick={autoLayout}
            title="Auto-arrange nodes into a clean grid"
            className="inline-flex h-9 items-center gap-1.5 border border-line-strong bg-ink px-2.5 t-label text-fg hover:border-momo hover:text-momo"
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            Arrange
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            aria-pressed={isFullscreen}
            title={isFullscreen ? "Exit fullscreen (Esc)" : "Open canvas in fullscreen"}
            className={`inline-flex h-9 items-center gap-1.5 border px-2.5 t-label transition-colors ${
              isFullscreen
                ? "border-momo bg-momo/15 text-momo"
                : "border-line-strong bg-ink text-fg hover:border-momo hover:text-momo"
            }`}
          >
            {isFullscreen ? (
              <>
                <Minimize className="h-3.5 w-3.5" aria-hidden="true" />
                Exit
              </>
            ) : (
              <>
                <Maximize className="h-3.5 w-3.5" aria-hidden="true" />
                Fullscreen
              </>
            )}
          </button>
        </div>
      </div>

      {connectFromId && (
        <div
          role="status"
          className="flex items-center justify-between border border-momo/60 bg-momo/10 px-4 py-2 text-[13px] text-momo"
        >
          <span>
            Connecting from <strong>{nodeMap.get(connectFromId)?.title}</strong> — click any target node to link (or
            press Esc to cancel).
          </span>
          <button type="button" onClick={() => setConnectFromId(null)} className="t-label underline">
            Cancel
          </button>
        </div>
      )}

      {/* Main Split: Infinite Canvas + Inspector */}
      <div className={`grid gap-4 lg:grid-cols-[1fr_330px] ${isFullscreen ? "min-h-0 flex-1" : ""}`}>
        {/* Interactive Canvas */}
        <div
          ref={containerRef}
          data-lenis-prevent
          onWheel={handleWheel}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          className={`relative overflow-hidden border border-line bg-ink select-none touch-none ${
            isFullscreen ? "h-full min-h-[420px]" : "h-[620px]"
          } ${
            isPanning ? "cursor-grabbing" : connectFromId ? "cursor-crosshair" : "cursor-grab"
          }`}
          style={{
            backgroundImage: "radial-gradient(rgba(170,164,152,0.22) 1px, transparent 1px)",
            backgroundSize: `${GRID * view.zoom}px ${GRID * view.zoom}px`,
            backgroundPosition: `${view.x}px ${view.y}px`,
          }}
        >
          {/* Transformed world layer */}
          <div
            className="absolute top-0 left-0 origin-top-left"
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}
          >
            {/* Edges SVG layer */}
            <svg
              className="pointer-events-none overflow-visible"
              width="1"
              height="1"
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              <defs>
                {(Object.keys(EDGE_STYLE) as OpEdgeKind[]).map((k) => (
                  <marker
                    key={k}
                    id={`arrow-${k}`}
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill={EDGE_STYLE[k].stroke} />
                  </marker>
                ))}
              </defs>

              {venture.edges.map((edge) => {
                const a = nodeMap.get(edge.from);
                const b = nodeMap.get(edge.to);
                if (!a || !b) return null;
                const x1 = a.x + NODE_W;
                const y1 = a.y + NODE_H / 2;
                const x2 = b.x;
                const y2 = b.y + NODE_H / 2;
                const d = bezierPath(x1, y1, x2, y2);
                const style = EDGE_STYLE[edge.kind];
                const isSel = selectedEdgeId === edge.id;
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;

                return (
                  <g key={edge.id} className="pointer-events-auto cursor-pointer">
                    {/* Invisible wide hit path */}
                    <path
                      d={d}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={16}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setSelectedEdgeId(edge.id);
                        setSelectedNodeId(null);
                      }}
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={isSel ? "#f4c21b" : style.stroke}
                      strokeWidth={isSel ? 3 : 2}
                      strokeDasharray={style.dash}
                      markerEnd={`url(#arrow-${edge.kind})`}
                    />
                    {edge.label && (
                      <g
                        transform={`translate(${mx}, ${my})`}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setSelectedEdgeId(edge.id);
                          setSelectedNodeId(null);
                        }}
                      >
                        <rect
                          x={-(edge.label.length * 3.6 + 10)}
                          y={-11}
                          width={edge.label.length * 7.2 + 20}
                          height={22}
                          rx={2}
                          fill="#161410"
                          stroke={isSel ? "#f4c21b" : "#423d35"}
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#f0ebe1"
                          fontSize="10"
                          fontFamily="var(--font-mono)"
                        >
                          {edge.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Live connecting cable preview */}
              {connectFromId && pointerWorld && nodeMap.get(connectFromId) && (
                <path
                  d={bezierPath(
                    nodeMap.get(connectFromId)!.x + NODE_W,
                    nodeMap.get(connectFromId)!.y + NODE_H / 2,
                    pointerWorld.x,
                    pointerWorld.y
                  )}
                  fill="none"
                  stroke="#f4c21b"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
              )}
            </svg>

            {/* Node Cards */}
            {venture.nodes.map((node) => {
              const meta = KIND_META[node.kind];
              const Icon = meta.Icon;
              const isSel = selectedNodeId === node.id;
              const taskCount = linkedStats.tasks.get(node.id) ?? 0;
              const keyCount = linkedStats.keys.get(node.id) ?? 0;
              const statusDot =
                node.status === "active"
                  ? "bg-ok"
                  : node.status === "blocked"
                    ? "bg-thermal"
                    : "bg-subtle";

              return (
                <div
                  key={node.id}
                  onPointerDown={(e) => startNodeDrag(e, node)}
                  style={{
                    transform: `translate(${node.x}px, ${node.y}px)`,
                    width: NODE_W,
                    minHeight: NODE_H,
                  }}
                  className={`absolute top-0 left-0 border bg-ink-2 shadow-lg transition-shadow ${
                    isSel ? "border-momo ring-1 ring-momo" : meta.border
                  } ${connectFromId && connectFromId !== node.id ? "hover:border-momo hover:ring-2 hover:ring-momo/60" : ""}`}
                >
                  {/* Top color strip */}
                  <div className={`h-1 w-full ${meta.accent}`} />

                  <div className="p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 t-label ${meta.badge}`}>
                        <Icon className="h-3 w-3" aria-hidden="true" />
                        {meta.label}
                      </span>
                      <span
                        title={`Status: ${node.status}`}
                        className={`h-2 w-2 rounded-full ${statusDot}`}
                      />
                    </div>

                    <p className="mt-1.5 truncate text-[14px] font-medium text-fg">{node.title}</p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-line pt-2 font-mono text-[10px] text-subtle">
                      {node.monthlyCost > 0 && (
                        <span className="text-momo">{formatMoney(node.monthlyCost, venture.currency)}/mo</span>
                      )}
                      {taskCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-fg">
                          <ListChecks className="h-3 w-3" aria-hidden="true" />
                          {taskCount}
                        </span>
                      )}
                      {keyCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-thermal">
                          <KeyRound className="h-3 w-3" aria-hidden="true" />
                          {keyCount}
                        </span>
                      )}
                      {node.monthlyCost === 0 && taskCount === 0 && keyCount === 0 && (
                        <span>{node.status}</span>
                      )}
                    </div>
                  </div>

                  {/* Output connection handle on right edge */}
                  <button
                    type="button"
                    title="Connect from this node"
                    aria-label={`Connect from ${node.title}`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setConnectFromId(node.id);
                      setPointerWorld({ x: node.x + NODE_W + 40, y: node.y + NODE_H / 2 });
                    }}
                    className="absolute top-1/2 -right-3 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-ink text-muted transition-colors hover:border-momo hover:bg-momo hover:text-ink"
                  >
                    <Link2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mini-map (bottom-right) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-3 h-24 w-36 overflow-hidden border border-line-strong bg-ink-2/90 p-1.5"
          >
            <svg viewBox={`${miniBounds.minX} ${miniBounds.minY} ${miniBounds.width} ${miniBounds.height}`} className="h-full w-full">
              {venture.nodes.map((n) => (
                <rect
                  key={n.id}
                  x={n.x}
                  y={n.y}
                  width={NODE_W}
                  height={NODE_H}
                  fill={selectedNodeId === n.id ? "#f4c21b" : "#423d35"}
                />
              ))}
            </svg>
          </div>

          {/* Controls hint (bottom-left) */}
          <div className="pointer-events-none absolute bottom-3 left-3 hidden border border-line bg-ink-2/90 px-3 py-1.5 t-label text-subtle sm:block">
            Scroll: Zoom · Drag empty: Pan · Drag node: Move · Click <span className="text-momo">link</span> port: Connect
          </div>
        </div>

        {/* Right-hand Inspector */}
        <aside className={`border border-line bg-ink-2/70 p-5 ${isFullscreen ? "overflow-y-auto" : ""}`}>
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="t-label text-momo">Node Inspector</h2>
                <button
                  type="button"
                  onClick={deleteSelectedNode}
                  aria-label="Delete node"
                  className="inline-flex items-center gap-1 t-label text-thermal hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>

              <div>
                <label htmlFor="node-title" className="block t-label text-subtle">
                  Title
                </label>
                <input
                  id="node-title"
                  type="text"
                  value={selectedNode.title}
                  onChange={(e) => updateSelectedNode({ title: e.target.value })}
                  className={`${input} mt-1.5`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="node-kind" className="block t-label text-subtle">
                    Type
                  </label>
                  <select
                    id="node-kind"
                    value={selectedNode.kind}
                    onChange={(e) => updateSelectedNode({ kind: e.target.value as OpNodeKind })}
                    className={`${input} mt-1.5`}
                  >
                    {(Object.keys(KIND_META) as OpNodeKind[]).map((k) => (
                      <option key={k} value={k}>
                        {KIND_META[k].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="node-status" className="block t-label text-subtle">
                    Status
                  </label>
                  <select
                    id="node-status"
                    value={selectedNode.status}
                    onChange={(e) => updateSelectedNode({ status: e.target.value as OpNodeStatus })}
                    className={`${input} mt-1.5`}
                  >
                    <option value="planned">Planned</option>
                    <option value="active">Active</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="node-cost" className="block t-label text-subtle">
                  Monthly cost ({venture.currency}) — synced to burn
                </label>
                <input
                  id="node-cost"
                  type="number"
                  min={0}
                  step="any"
                  value={selectedNode.monthlyCost}
                  onChange={(e) => updateSelectedNode({ monthlyCost: Math.max(0, Number(e.target.value) || 0) })}
                  className={`${input} mt-1.5 font-mono`}
                />
              </div>

              <div>
                <label htmlFor="node-notes" className="block t-label text-subtle">
                  Operational notes / SOP
                </label>
                <textarea
                  id="node-notes"
                  rows={3}
                  value={selectedNode.notes}
                  onChange={(e) => updateSelectedNode({ notes: e.target.value })}
                  placeholder="How does this node run? Triggers, tools, SLA..."
                  className={`${input} mt-1.5`}
                />
              </div>

              {/* Quick connect dropdown for keyboard/touch convenience */}
              <div className="border-t border-line pt-3">
                <label htmlFor="node-quick-connect" className="block t-label text-subtle">
                  Connect outgoing flow to
                </label>
                <select
                  id="node-quick-connect"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) addEdge(selectedNode.id, e.target.value, "work");
                  }}
                  className={`${input} mt-1.5`}
                >
                  <option value="">Choose target node...</option>
                  {venture.nodes
                    .filter((n) => n.id !== selectedNode.id)
                    .map((n) => (
                      <option key={n.id} value={n.id}>
                        → {n.title}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          ) : selectedEdge ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="t-label text-momo">Flow Inspector</h2>
                <button
                  type="button"
                  onClick={deleteSelectedEdge}
                  className="inline-flex items-center gap-1 t-label text-thermal hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>

              <p className="text-[13px] text-muted">
                <strong className="text-fg">{nodeMap.get(selectedEdge.from)?.title}</strong> →{" "}
                <strong className="text-fg">{nodeMap.get(selectedEdge.to)?.title}</strong>
              </p>

              <div>
                <label htmlFor="edge-kind" className="block t-label text-subtle">
                  Flow type
                </label>
                <select
                  id="edge-kind"
                  value={selectedEdge.kind}
                  onChange={(e) => updateSelectedEdge({ kind: e.target.value as OpEdgeKind })}
                  className={`${input} mt-1.5`}
                >
                  <option value="work">Work / Data handoff</option>
                  <option value="money">Money flow</option>
                  <option value="depends">Dependency</option>
                </select>
              </div>

              <div>
                <label htmlFor="edge-label" className="block t-label text-subtle">
                  Flow label
                </label>
                <input
                  id="edge-label"
                  type="text"
                  value={selectedEdge.label}
                  onChange={(e) => updateSelectedEdge({ label: e.target.value })}
                  placeholder="e.g. Webhook, Payout, Leads..."
                  className={`${input} mt-1.5`}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="border-b border-line pb-3 t-label text-subtle">Canvas Guide</h2>
              <p className="text-[14px] leading-relaxed text-muted">
                Click any node or connection cable to inspect and edit it. Use this canvas to design how your business
                operates end-to-end.
              </p>
              <div className="space-y-2 border-t border-line pt-3 text-[13px] text-muted">
                <p className="t-label text-subtle">Flow Legend</p>
                <p className="flex items-center gap-2">
                  <span className="inline-block h-0.5 w-6 bg-muted" /> Work / Data handoff
                </p>
                <p className="flex items-center gap-2">
                  <span className="inline-block h-0.5 w-6 bg-ok" /> Money flow
                </p>
                <p className="flex items-center gap-2">
                  <span className="inline-block h-0.5 w-6 border-t-2 border-dashed border-momo" /> Dependency
                </p>
              </div>
              <button type="button" onClick={fitView} className={`${btn} w-full`}>
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
                Fit diagram to screen
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
