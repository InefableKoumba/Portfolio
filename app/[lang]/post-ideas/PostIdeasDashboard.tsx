"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { DbPostIdea, PostIdeaStatus } from "@/lib/turso";
import {
  Search,
  Filter,
  Layers,
  Kanban,
  Table as TableIcon,
  Grid,
  CheckCircle2,
  Clock,
  FileEdit,
  Send,
  CircleDot,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  BookOpen,
  Cpu,
  BarChart3,
  Bookmark,
  Share2,
  X,
  Code2,
  SlidersHorizontal,
  Flame,
  Globe,
} from "lucide-react";

interface Props {
  initialIdeas: DbPostIdea[];
  locale: "en" | "fr";
}

const STATUS_CONFIG: Record<
  PostIdeaStatus,
  {
    labelEn: string;
    labelFr: string;
    color: string;
    bg: string;
    border: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  not_started: {
    labelEn: "Not Started",
    labelFr: "Pas commencé",
    color: "#9FB0C3",
    bg: "rgba(159, 176, 195, 0.12)",
    border: "rgba(159, 176, 195, 0.3)",
    icon: CircleDot,
  },
  in_progress: {
    labelEn: "In Progress",
    labelFr: "En rédaction",
    color: "#FFB238",
    bg: "rgba(255, 178, 56, 0.15)",
    border: "rgba(255, 178, 56, 0.35)",
    icon: Clock,
  },
  written: {
    labelEn: "Written",
    labelFr: "Rédigé",
    color: "#38BDF8",
    bg: "rgba(56, 189, 248, 0.15)",
    border: "rgba(56, 189, 248, 0.35)",
    icon: FileEdit,
  },
  scheduled: {
    labelEn: "Scheduled",
    labelFr: "Programmé",
    color: "#C084FC",
    bg: "rgba(192, 132, 252, 0.15)",
    border: "rgba(192, 132, 252, 0.35)",
    icon: Send,
  },
  posted: {
    labelEn: "Posted",
    labelFr: "Publié",
    color: "#5EEAD4",
    bg: "rgba(94, 234, 212, 0.15)",
    border: "rgba(94, 234, 212, 0.35)",
    icon: CheckCircle2,
  },
};

const SERIES_COLORS: Record<string, { color: string; bg: string }> = {
  "Constraint Files": { color: "#FFB238", bg: "rgba(255, 178, 56, 0.12)" },
  "Math in the Wild": { color: "#5EEAD4", bg: "rgba(94, 234, 212, 0.12)" },
  "Optimization Lab": { color: "#F472B6", bg: "rgba(244, 114, 182, 0.12)" },
  "Engineering Autopsy": { color: "#A78BFA", bg: "rgba(167, 139, 250, 0.12)" },
  "Build Log": { color: "#38BDF8", bg: "rgba(56, 189, 248, 0.12)" },
};

const SOURCE_CONFIG = {
  all: { label: "All Sources", labelFr: "Toutes les sources", count: 300, color: "#F5F3EC" },
  koyeba: {
    label: "Koyeba Mobile",
    labelFr: "Koyeba Mobile",
    count: 100,
    color: "#FFB238",
    descEn: "Low-bandwidth, offline trivia engine & African market constraints",
    descFr: "Moteur de quiz offline, bande passante faible & contraintes marché",
  },
  mybgr: {
    label: "MyBGR",
    labelFr: "MyBGR",
    count: 100,
    color: "#5EEAD4",
    descEn: "AI CV scanner, PDF compilation, edge compute & distributed systems",
    descFr: "Scanner CV IA, compilation PDF, calcul edge & systèmes distribués",
  },
  voltenai: {
    label: "VoltenAI",
    labelFr: "VoltenAI",
    count: 100,
    color: "#38BDF8",
    descEn: "24/7 Multi-channel AI assistant, concurrency & state machines",
    descFr: "Assistant IA multi-canaux 24/7, concurrence & machines à états",
  },
};

export default function PostIdeasDashboard({ initialIdeas, locale }: Props) {
  const isFr = locale === "fr";
  const [ideas, setIdeas] = useState<DbPostIdea[]>(initialIdeas);
  const [loading, setLoading] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [activeSource, setActiveSource] = useState<"all" | "koyeba" | "mybgr" | "voltenai">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [seriesFilter, setSeriesFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [batchFilter, setBatchFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "kanban" | "table">("grid");

  // Selected idea for modal
  const [selectedIdea, setSelectedIdea] = useState<DbPostIdea | null>(null);
  const [modalNotes, setModalNotes] = useState("");
  const [modalUrl, setModalUrl] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Fetch latest statuses from Turso
  const refreshFromDb = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/post-ideas");
      const data = await res.json();
      if (data.success && Array.isArray(data.ideas)) {
        setIdeas(data.ideas);
        showToast(isFr ? "Synchronisé avec Turso SQL !" : "Synced with Turso SQL!");
      }
    } catch (err) {
      console.error("Failed to refresh ideas from Turso:", err);
      showToast(isFr ? "Erreur de synchronisation" : "Sync failed");
    } finally {
      setLoading(false);
    }
  }, [isFr]);

  // Update an idea's status, notes, or URL
  const updateIdea = async (
    id: string,
    updates: {
      status?: PostIdeaStatus;
      notes?: string;
      published_url?: string;
    }
  ) => {
    setSyncingId(id);

    // Optimistic UI update
    setIdeas((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
    if (selectedIdea && selectedIdea.id === id) {
      setSelectedIdea((prev) => (prev ? { ...prev, ...updates } : null));
    }

    try {
      const res = await fetch("/api/post-ideas", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      const data = await res.json();
      if (data.success && data.idea) {
        setIdeas((prev) =>
          prev.map((item) => (item.id === id ? data.idea : item))
        );
        if (selectedIdea && selectedIdea.id === id) {
          setSelectedIdea(data.idea);
        }
      }
    } catch (err) {
      console.error("Failed to update status in Turso:", err);
      showToast(isFr ? "Erreur d'enregistrement Turso" : "Turso update failed");
    } finally {
      setSyncingId(null);
    }
  };

  // Open modal
  const handleOpenModal = (idea: DbPostIdea) => {
    setSelectedIdea(idea);
    setModalNotes(idea.notes || "");
    setModalUrl(idea.published_url || "");
  };

  // Copy post markdown
  const copyPostMarkdown = (idea: DbPostIdea, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const md = `# ${idea.title}
*Series: ${idea.series} | Source: ${idea.source_label}*
*Difficulty: ${idea.difficulty} | Format: ${idea.suggested_format}*

### Why This Matters:
${idea.why_valuable}

### The Engineering Insight:
${idea.engineering_insight}

### Target Audience:
${idea.target_audience}

### Supporting Artifacts:
${idea.supporting_artifacts}
`;
    navigator.clipboard.writeText(md);
    setCopiedId(idea.id);
    showToast(isFr ? "Markdown copié dans le presse-papier !" : "Markdown copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Filtered Ideas
  const filteredIdeas = useMemo(() => {
    return ideas.filter((item) => {
      // Source filter
      if (activeSource !== "all" && item.source !== activeSource) return false;

      // Status filter
      if (statusFilter !== "all" && item.status !== statusFilter) return false;

      // Series filter
      if (seriesFilter !== "all" && item.series !== seriesFilter) return false;

      // Difficulty filter
      if (
        difficultyFilter !== "all" &&
        !item.difficulty.toLowerCase().includes(difficultyFilter.toLowerCase())
      ) {
        return false;
      }

      // Batch filter
      if (batchFilter !== "all" && !item.batch.toLowerCase().includes(batchFilter.toLowerCase())) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesTopic = item.topic ? item.topic.toLowerCase().includes(q) : false;
        const matchesInsight = item.engineering_insight.toLowerCase().includes(q);
        const matchesWhy = item.why_valuable.toLowerCase().includes(q);
        const matchesAudience = item.target_audience.toLowerCase().includes(q);
        const matchesArtifacts = item.supporting_artifacts.toLowerCase().includes(q);
        const matchesNotes = item.notes ? item.notes.toLowerCase().includes(q) : false;
        const matchesId = item.id.toLowerCase().includes(q);
        const matchesNumber = String(item.number) === q;

        if (
          !matchesTitle &&
          !matchesTopic &&
          !matchesInsight &&
          !matchesWhy &&
          !matchesAudience &&
          !matchesArtifacts &&
          !matchesNotes &&
          !matchesId &&
          !matchesNumber
        ) {
          return false;
        }
      }

      return true;
    });
  }, [
    ideas,
    activeSource,
    statusFilter,
    seriesFilter,
    difficultyFilter,
    batchFilter,
    searchQuery,
  ]);

  // Metrics
  const stats = useMemo(() => {
    const total = ideas.length;
    const notStarted = ideas.filter((i) => i.status === "not_started" || !i.status).length;
    const inProgress = ideas.filter((i) => i.status === "in_progress").length;
    const written = ideas.filter((i) => i.status === "written").length;
    const scheduled = ideas.filter((i) => i.status === "scheduled").length;
    const posted = ideas.filter((i) => i.status === "posted").length;
    const completed = written + scheduled + posted;
    const percentCompleted = total > 0 ? Math.round((completed / total) * 100) : 0;
    const percentPosted = total > 0 ? Math.round((posted / total) * 100) : 0;

    return {
      total,
      notStarted,
      inProgress,
      written,
      scheduled,
      posted,
      completed,
      percentCompleted,
      percentPosted,
    };
  }, [ideas]);

  const uniqueSeries = useMemo(() => {
    const set = new Set<string>();
    ideas.forEach((i) => {
      if (i.series) set.add(i.series);
    });
    return Array.from(set);
  }, [ideas]);

  return (
    <div className="min-h-screen bg-[#0E1A2B] text-[#F5F3EC] selection:bg-[#FFB238] selection:text-[#0E1A2B] font-sans pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#16263D] border border-[#FFB238]/60 text-[#F5F3EC] px-4 py-3 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] animate-in fade-in slide-in-from-bottom-3 duration-300">
          <Sparkles className="w-4 h-4 text-[#FFB238]" />
          <span className="text-xs font-mono font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Sticky Bar */}
      <header className="sticky top-0 z-40 bg-[#0E1A2B]/90 backdrop-blur-md border-b border-[#23354E] px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href={`/${locale}`}
            className="flex items-center gap-1.5 text-xs font-mono text-[#9FB0C3] hover:text-[#FFB238] transition-colors px-2.5 py-1.5 rounded-lg border border-[#23354E] hover:border-[#FFB238]/40 bg-[#16263D]/60"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isFr ? "Portfolio" : "Portfolio"}</span>
          </Link>

          <div className="h-4 w-px bg-[#23354E]" />

          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#FFB238] to-[#5EEAD4] flex items-center justify-center text-[#0E1A2B] font-bold text-xs font-mono shadow-sm">
              300
            </div>
            <h1 className="text-sm sm:text-base font-jetbrains font-bold text-[#F5F3EC] tracking-tight">
              {isFr ? "Idées de Posts & Pipeline" : "Post Ideas & Content Engine"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={refreshFromDb}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[#5EEAD4] bg-[#16263D] hover:bg-[#1E324F] border border-[#5EEAD4]/30 px-3 py-1.5 rounded-lg transition-all shadow-sm cursor-pointer disabled:opacity-50"
            title="Refresh from Turso SQL"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#FFB238]" : ""}`} />
            <span className="hidden sm:inline">Turso SQL</span>
          </button>

          <div className="hidden lg:flex items-center gap-2 text-xs font-mono bg-[#16263D] border border-[#23354E] px-3 py-1.5 rounded-lg text-[#9FB0C3]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{stats.posted} / {stats.total} {isFr ? "publiés" : "posted"}</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8">
        {/* Hero Banner & Stats */}
        <section className="mb-8 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#16263D] via-[#122238] to-[#0A1320] border border-[#334866]/50 shadow-[0_8px_30px_rgba(0,0,0,0.35)] relative overflow-hidden">
          {/* Subtle glow background decorative */}
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-[#FFB238]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-[#5EEAD4]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-[#FFB238]/15 text-[#FFB238] border border-[#FFB238]/30 mb-3">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{isFr ? "Architecture, Mathématiques & Optimisation" : "Architecture, Math & Optimization"}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-jetbrains font-extrabold text-[#F5F3EC] tracking-tight leading-tight">
                  {isFr
                    ? "300 Sujets d'Ingénierie pour Systèmes sous Fortes Contraintes"
                    : "300 Engineering Post Ideas for High-Constraint Systems"}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#9FB0C3] leading-relaxed">
                  {isFr
                    ? "Toutes les idées techniques issues de Koyeba Mobile, MyBGR et VoltenAI avec suivi d'écriture et de publication synchronisé en temps réel dans Turso SQL."
                    : "Comprehensive engineering breakdowns from Koyeba Mobile, MyBGR & VoltenAI with live workflow tracking, drafting scratchpad, and Turso SQL persistence."}
                </p>
              </div>

              {/* Progress Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 min-w-[280px]">
                <div className="bg-[#0E1A2B]/80 border border-[#23354E] rounded-xl p-3.5 flex flex-col">
                  <span className="text-[11px] font-mono text-[#9FB0C3] uppercase">{isFr ? "Total Idées" : "Total Ideas"}</span>
                  <span className="text-2xl font-jetbrains font-bold text-[#F5F3EC] mt-1">{stats.total}</span>
                  <span className="text-[10px] font-mono text-[#5EEAD4] mt-0.5">3 {isFr ? "projets" : "projects"} (100 ch.)</span>
                </div>

                <div className="bg-[#0E1A2B]/80 border border-[#FFB238]/30 rounded-xl p-3.5 flex flex-col">
                  <span className="text-[11px] font-mono text-[#FFB238] uppercase">{isFr ? "En Cours" : "In Progress"}</span>
                  <span className="text-2xl font-jetbrains font-bold text-[#FFB238] mt-1">{stats.inProgress}</span>
                  <span className="text-[10px] font-mono text-[#9FB0C3] mt-0.5">{isFr ? "En rédaction" : "Drafting"}</span>
                </div>

                <div className="bg-[#0E1A2B]/80 border border-[#38BDF8]/30 rounded-xl p-3.5 flex flex-col">
                  <span className="text-[11px] font-mono text-[#38BDF8] uppercase">{isFr ? "Rédigés" : "Written"}</span>
                  <span className="text-2xl font-jetbrains font-bold text-[#38BDF8] mt-1">{stats.written + stats.scheduled}</span>
                  <span className="text-[10px] font-mono text-[#9FB0C3] mt-0.5">{isFr ? "Prêts à publier" : "Ready / Sched."}</span>
                </div>

                <div className="bg-[#0E1A2B]/80 border border-[#5EEAD4]/40 rounded-xl p-3.5 flex flex-col">
                  <span className="text-[11px] font-mono text-[#5EEAD4] uppercase">{isFr ? "Publiés" : "Posted"}</span>
                  <span className="text-2xl font-jetbrains font-bold text-[#5EEAD4] mt-1">{stats.posted}</span>
                  <span className="text-[10px] font-mono text-emerald-400 mt-0.5">{stats.percentPosted}% {isFr ? "complété" : "done"}</span>
                </div>
              </div>
            </div>

            {/* Global Progress Bar */}
            <div className="mt-6 pt-4 border-t border-[#23354E]/80">
              <div className="flex items-center justify-between text-xs font-mono text-[#9FB0C3] mb-2">
                <span className="flex items-center gap-2">
                  <span>{isFr ? "Progression globale de production" : "Overall Production Progress"}</span>
                  <span className="text-[#F5F3EC] font-bold">({stats.completed} / {stats.total} {isFr ? "avancés" : "in pipeline"})</span>
                </span>
                <span className="text-[#FFB238] font-bold">{stats.percentCompleted}%</span>
              </div>
              <div className="w-full h-2.5 bg-[#0E1A2B] rounded-full overflow-hidden flex p-0.5 border border-[#23354E]">
                <div
                  style={{ width: `${(stats.posted / stats.total) * 100}%` }}
                  className="h-full bg-[#5EEAD4] rounded-l-full transition-all duration-500"
                  title={`Posted: ${stats.posted}`}
                />
                <div
                  style={{ width: `${(stats.scheduled / stats.total) * 100}%` }}
                  className="h-full bg-[#C084FC] transition-all duration-500"
                  title={`Scheduled: ${stats.scheduled}`}
                />
                <div
                  style={{ width: `${(stats.written / stats.total) * 100}%` }}
                  className="h-full bg-[#38BDF8] transition-all duration-500"
                  title={`Written: ${stats.written}`}
                />
                <div
                  style={{ width: `${(stats.inProgress / stats.total) * 100}%` }}
                  className="h-full bg-[#FFB238] rounded-r-full transition-all duration-500"
                  title={`In Progress: ${stats.inProgress}`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Source Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-2.5 mb-6 border-b border-[#23354E] pb-4">
          {(["all", "koyeba", "mybgr", "voltenai"] as const).map((key) => {
            const conf = SOURCE_CONFIG[key];
            const isActive = activeSource === key;
            return (
              <button
                key={key}
                onClick={() => setActiveSource(key)}
                className={`relative px-4 py-2.5 rounded-xl font-mono text-xs font-bold tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2.5 border ${
                  isActive
                    ? "bg-[#16263D] text-[#FFB238] border-[#FFB238]/60 shadow-[0_4px_16px_rgba(255,178,56,0.2)]"
                    : "bg-[#16263D]/40 text-[#9FB0C3] border-[#23354E] hover:text-[#F5F3EC] hover:bg-[#16263D] hover:border-[#334866]"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: conf.color }}
                />
                <span>{isFr ? conf.labelFr : conf.label}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                    isActive
                      ? "bg-[#FFB238]/20 text-[#FFB238]"
                      : "bg-[#0E1A2B] text-[#9FB0C3]"
                  }`}
                >
                  {conf.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Control Toolbar: Search, Filters, View Modes */}
        <div className="bg-[#16263D] border border-[#23354E] rounded-2xl p-4 mb-6 shadow-sm flex flex-col gap-4">
          {/* Top Row: Search + View Mode Switcher */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9FB0C3]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isFr
                    ? "Rechercher par titre, math, architecture, mot-clé, insight, notes..."
                    : "Search by title, math equation, system, audience, notes, keywords..."
                }
                className="w-full bg-[#0E1A2B] border border-[#334866] rounded-xl pl-10 pr-9 py-2.5 text-xs sm:text-sm font-sans text-[#F5F3EC] placeholder-[#9FB0C3]/60 focus:outline-none focus:border-[#FFB238] focus:ring-1 focus:ring-[#FFB238] transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9FB0C3] hover:text-[#F5F3EC] p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center gap-1 bg-[#0E1A2B] p-1 rounded-xl border border-[#23354E] self-end sm:self-auto">
              <button
                onClick={() => setViewMode("grid")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                  viewMode === "grid"
                    ? "bg-[#16263D] text-[#FFB238] shadow-sm"
                    : "text-[#9FB0C3] hover:text-[#F5F3EC]"
                }`}
                title="Grid Cards View"
              >
                <Grid className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Grid</span>
              </button>

              <button
                onClick={() => setViewMode("kanban")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                  viewMode === "kanban"
                    ? "bg-[#16263D] text-[#FFB238] shadow-sm"
                    : "text-[#9FB0C3] hover:text-[#F5F3EC]"
                }`}
                title="Kanban Pipeline View"
              >
                <Kanban className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Kanban</span>
              </button>

              <button
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                  viewMode === "table"
                    ? "bg-[#16263D] text-[#FFB238] shadow-sm"
                    : "text-[#9FB0C3] hover:text-[#F5F3EC]"
                }`}
                title="Table View"
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Table</span>
              </button>
            </div>
          </div>

          {/* Bottom Row: Filter Dropdowns & Quick Status Pills */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#23354E]/60 text-xs">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 max-w-full">
              <span className="font-mono text-[11px] text-[#9FB0C3] uppercase flex items-center gap-1 mr-1">
                <SlidersHorizontal className="w-3 h-3 text-[#FFB238]" />
                <span>Status:</span>
              </span>

              {["all", "not_started", "in_progress", "written", "scheduled", "posted"].map((st) => {
                const isSelected = statusFilter === st;
                const conf = st !== "all" ? STATUS_CONFIG[st as PostIdeaStatus] : null;
                return (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all cursor-pointer whitespace-nowrap border ${
                      isSelected
                        ? "bg-[#FFB238] text-[#0E1A2B] font-bold border-[#FFB238]"
                        : "bg-[#0E1A2B] text-[#9FB0C3] border-[#23354E] hover:border-[#334866] hover:text-[#F5F3EC]"
                    }`}
                  >
                    {st === "all"
                      ? isFr
                        ? "Tous"
                        : "All"
                      : isFr
                      ? conf?.labelFr
                      : conf?.labelEn}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block h-4 w-px bg-[#23354E] mx-1" />

            {/* Series Filter Dropdown */}
            <select
              value={seriesFilter}
              onChange={(e) => setSeriesFilter(e.target.value)}
              className="bg-[#0E1A2B] border border-[#23354E] text-[#F5F3EC] text-xs font-mono rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#FFB238]"
            >
              <option value="all">{isFr ? "Toutes les Séries" : "All Series"}</option>
              {uniqueSeries.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {/* Difficulty Filter Dropdown */}
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="bg-[#0E1A2B] border border-[#23354E] text-[#F5F3EC] text-xs font-mono rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#FFB238]"
            >
              <option value="all">{isFr ? "Toutes Difficultés" : "All Difficulties"}</option>
              <option value="Beginner">{isFr ? "Débutant" : "Beginner"}</option>
              <option value="Intermediate">{isFr ? "Intermédiaire" : "Intermediate"}</option>
              <option value="Advanced">{isFr ? "Avancé" : "Advanced"}</option>
            </select>

            {/* Batch Filter Dropdown */}
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="bg-[#0E1A2B] border border-[#23354E] text-[#F5F3EC] text-xs font-mono rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#FFB238]"
            >
              <option value="all">{isFr ? "Tous les Batches" : "All Batches"}</option>
              <option value="Batch 1">Batch 1 (1–20)</option>
              <option value="Batch 2">Batch 2 (21–40)</option>
              <option value="Batch 3">Batch 3 (41–60)</option>
              <option value="Batch 4">Batch 4 (61–80)</option>
              <option value="Batch 5">Batch 5 (81–100)</option>
            </select>

            {/* Active Filters Clear Button */}
            {(statusFilter !== "all" ||
              seriesFilter !== "all" ||
              difficultyFilter !== "all" ||
              batchFilter !== "all" ||
              searchQuery) && (
              <button
                onClick={() => {
                  setStatusFilter("all");
                  setSeriesFilter("all");
                  setDifficultyFilter("all");
                  setBatchFilter("all");
                  setSearchQuery("");
                }}
                className="ml-auto text-[11px] font-mono text-[#FFB238] hover:underline"
              >
                {isFr ? "Réinitialiser les filtres" : "Reset filters"}
              </button>
            )}
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs font-mono text-[#9FB0C3] mb-4 px-1">
          <span>
            {isFr
              ? `${filteredIdeas.length} idée(s) affichée(s) sur ${ideas.length}`
              : `Showing ${filteredIdeas.length} of ${ideas.length} ideas`}
          </span>
        </div>

        {/* VIEW MODE 1: GRID CARDS */}
        {viewMode === "grid" && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredIdeas.map((idea) => {
              const statusConf = STATUS_CONFIG[idea.status || "not_started"];
              const seriesConf = SERIES_COLORS[idea.series] || {
                color: "#9FB0C3",
                bg: "rgba(159, 176, 195, 0.12)",
              };
              const isSyncing = syncingId === idea.id;

              return (
                <div
                  key={idea.id}
                  onClick={() => handleOpenModal(idea)}
                  className="bg-[#16263D] border border-[#23354E] hover:border-[#FFB238]/60 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)] group cursor-pointer relative"
                >
                  {/* Top Bar: Source badge + Idea Number + Status Dropdown */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor:
                              idea.source === "koyeba"
                                ? "rgba(255, 178, 56, 0.15)"
                                : idea.source === "mybgr"
                                ? "rgba(94, 234, 212, 0.15)"
                                : "rgba(56, 189, 248, 0.15)",
                            color:
                              idea.source === "koyeba"
                                ? "#FFB238"
                                : idea.source === "mybgr"
                                ? "#5EEAD4"
                                : "#38BDF8",
                          }}
                        >
                          {idea.source_label}
                        </span>

                        <span className="text-xs font-mono font-bold text-[#9FB0C3]">
                          #{String(idea.number).padStart(2, "0")}
                        </span>
                      </div>

                      {/* Interactive Status Selector on Card */}
                      <div
                        className="relative"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={idea.status || "not_started"}
                          onChange={(e) =>
                            updateIdea(idea.id, {
                              status: e.target.value as PostIdeaStatus,
                            })
                          }
                          disabled={isSyncing}
                          className="text-[11px] font-mono font-semibold rounded-lg px-2.5 py-1 focus:outline-none cursor-pointer border transition-colors appearance-none pr-6"
                          style={{
                            color: statusConf.color,
                            backgroundColor: statusConf.bg,
                            borderColor: statusConf.border,
                          }}
                        >
                          <option value="not_started">⚪ {isFr ? "Pas commencé" : "Not Started"}</option>
                          <option value="in_progress">🟡 {isFr ? "En rédaction" : "In Progress"}</option>
                          <option value="written">🔵 {isFr ? "Rédigé" : "Written"}</option>
                          <option value="scheduled">🟣 {isFr ? "Programmé" : "Scheduled"}</option>
                          <option value="posted">🟢 {isFr ? "Publié" : "Posted"}</option>
                        </select>
                        <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] opacity-70">
                          ▼
                        </div>
                      </div>
                    </div>

                    {/* Series & Difficulty Tags */}
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="text-[11px] font-mono px-2 py-0.5 rounded-md font-medium"
                        style={{
                          color: seriesConf.color,
                          backgroundColor: seriesConf.bg,
                        }}
                      >
                        {idea.series}
                      </span>

                      <span className="text-[10px] font-mono text-[#9FB0C3] bg-[#0E1A2B] px-2 py-0.5 rounded-md border border-[#23354E]">
                        {idea.difficulty.replace(/\.$/, "")}
                      </span>
                    </div>

                    {/* Working Title */}
                    <h3 className="font-jetbrains text-base font-bold text-[#F5F3EC] group-hover:text-[#FFB238] transition-colors line-clamp-2 leading-snug mb-2.5">
                      {idea.title}
                    </h3>

                    {/* Why this topic is valuable */}
                    <p className="text-xs text-[#9FB0C3] line-clamp-3 leading-relaxed mb-4">
                      {idea.why_valuable}
                    </p>
                  </div>

                  {/* Bottom Action Footer */}
                  <div className="pt-3 border-t border-[#23354E] flex items-center justify-between gap-2 mt-auto">
                    <div className="flex items-center gap-1.5">
                      {idea.notes && (
                        <span
                          className="flex items-center gap-1 text-[10px] font-mono text-[#FFB238] bg-[#FFB238]/10 px-2 py-0.5 rounded border border-[#FFB238]/30"
                          title={`Notes: ${idea.notes}`}
                        >
                          <FileEdit className="w-3 h-3" />
                          <span>Note</span>
                        </span>
                      )}

                      {idea.published_url && (
                        <a
                          href={idea.published_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 text-[10px] font-mono text-[#5EEAD4] hover:underline bg-[#5EEAD4]/10 px-2 py-0.5 rounded border border-[#5EEAD4]/30"
                          title="Open Published Link"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Link</span>
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 ml-auto">
                      <button
                        onClick={(e) => copyPostMarkdown(idea, e)}
                        className="p-1.5 rounded-lg bg-[#0E1A2B] hover:bg-[#1E324F] text-[#9FB0C3] hover:text-[#FFB238] border border-[#23354E] transition-colors"
                        title="Copy Markdown post template"
                      >
                        {copiedId === idea.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => handleOpenModal(idea)}
                        className="flex items-center gap-1 text-[11px] font-mono text-[#FFB238] bg-[#0E1A2B] hover:bg-[#1E324F] px-2.5 py-1 rounded-lg border border-[#23354E] transition-colors"
                      >
                        <span>{isFr ? "Détails" : "Details"}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* VIEW MODE 2: KANBAN PIPELINE */}
        {viewMode === "kanban" && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-6">
            {(["not_started", "in_progress", "written", "scheduled", "posted"] as const).map(
              (colStatus) => {
                const colConf = STATUS_CONFIG[colStatus];
                const colIdeas = filteredIdeas.filter(
                  (i) => (i.status || "not_started") === colStatus
                );

                return (
                  <div
                    key={colStatus}
                    className="bg-[#122238] border border-[#23354E] rounded-2xl p-3.5 flex flex-col min-h-[500px]"
                  >
                    {/* Column Header */}
                    <div
                      className="flex items-center justify-between pb-3 mb-3 border-b border-[#23354E] px-1"
                      style={{ color: colConf.color }}
                    >
                      <div className="flex items-center gap-2">
                        <colConf.icon className="w-4 h-4" />
                        <span className="font-mono text-xs font-bold uppercase tracking-wider">
                          {isFr ? colConf.labelFr : colConf.labelEn}
                        </span>
                      </div>
                      <span
                        className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: colConf.bg,
                          color: colConf.color,
                        }}
                      >
                        {colIdeas.length}
                      </span>
                    </div>

                    {/* Column Card List */}
                    <div className="flex flex-col gap-3 flex-1 overflow-y-auto max-h-[700px] pr-1">
                      {colIdeas.length === 0 ? (
                        <div className="h-32 border border-dashed border-[#23354E] rounded-xl flex items-center justify-center text-xs font-mono text-[#9FB0C3]/60 text-center p-4">
                          {isFr ? "Aucune idée dans cette colonne" : "No ideas in this column"}
                        </div>
                      ) : (
                        colIdeas.map((idea) => (
                          <div
                            key={idea.id}
                            onClick={() => handleOpenModal(idea)}
                            className="bg-[#16263D] border border-[#23354E] hover:border-[#FFB238]/60 rounded-xl p-3.5 cursor-pointer transition-all hover:shadow-md group flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between text-[10px] font-mono text-[#9FB0C3] mb-1.5">
                                <span className="font-bold text-[#FFB238]">
                                  {idea.source_label} #{idea.number}
                                </span>
                                <span>{idea.series}</span>
                              </div>
                              <h4 className="text-xs font-jetbrains font-bold text-[#F5F3EC] group-hover:text-[#FFB238] line-clamp-2 leading-snug">
                                {idea.title}
                              </h4>
                            </div>

                            {/* Quick Next/Prev Column Mover */}
                            <div
                              className="mt-3 pt-2 border-t border-[#23354E]/60 flex items-center justify-between"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <span className="text-[10px] font-mono text-[#9FB0C3]">
                                {idea.difficulty.split("/")[0].trim()}
                              </span>

                              <div className="flex items-center gap-1">
                                <select
                                  value={idea.status || "not_started"}
                                  onChange={(e) =>
                                    updateIdea(idea.id, {
                                      status: e.target.value as PostIdeaStatus,
                                    })
                                  }
                                  className="text-[10px] font-mono bg-[#0E1A2B] border border-[#23354E] text-[#9FB0C3] rounded px-1.5 py-0.5 focus:outline-none"
                                >
                                  <option value="not_started">⚪ Not Started</option>
                                  <option value="in_progress">🟡 In Progress</option>
                                  <option value="written">🔵 Written</option>
                                  <option value="scheduled">🟣 Scheduled</option>
                                  <option value="posted">🟢 Posted</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}

        {/* VIEW MODE 3: TABLE VIEW */}
        {viewMode === "table" && (
          <div className="bg-[#16263D] border border-[#23354E] rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-[#0E1A2B] border-b border-[#23354E] text-[#9FB0C3] font-mono text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4">Title & Insight</th>
                    <th className="py-3 px-4">Series</th>
                    <th className="py-3 px-4">Difficulty</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#23354E]/60 text-[#F5F3EC]">
                  {filteredIdeas.map((idea) => {
                    const statusConf = STATUS_CONFIG[idea.status || "not_started"];
                    return (
                      <tr
                        key={idea.id}
                        onClick={() => handleOpenModal(idea)}
                        className="hover:bg-[#1E324F]/50 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 font-mono font-bold text-[#FFB238] whitespace-nowrap">
                          {idea.number}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] whitespace-nowrap">
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-bold"
                            style={{
                              backgroundColor:
                                idea.source === "koyeba"
                                  ? "rgba(255, 178, 56, 0.15)"
                                  : idea.source === "mybgr"
                                  ? "rgba(94, 234, 212, 0.15)"
                                  : "rgba(56, 189, 248, 0.15)",
                              color:
                                idea.source === "koyeba"
                                  ? "#FFB238"
                                  : idea.source === "mybgr"
                                  ? "#5EEAD4"
                                  : "#38BDF8",
                            }}
                          >
                            {idea.source_label}
                          </span>
                        </td>
                        <td className="py-3 px-4 max-w-md">
                          <div className="font-jetbrains font-bold text-sm text-[#F5F3EC] line-clamp-1">
                            {idea.title}
                          </div>
                          <div className="text-[11px] text-[#9FB0C3] line-clamp-1 mt-0.5">
                            {idea.why_valuable}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] whitespace-nowrap text-[#5EEAD4]">
                          {idea.series}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] whitespace-nowrap text-[#9FB0C3]">
                          {idea.difficulty.replace(/\.$/, "")}
                        </td>
                        <td
                          className="py-3 px-4 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={idea.status || "not_started"}
                            onChange={(e) =>
                              updateIdea(idea.id, {
                                status: e.target.value as PostIdeaStatus,
                              })
                            }
                            className="text-[11px] font-mono font-semibold rounded-lg px-2 py-1 focus:outline-none cursor-pointer border"
                            style={{
                              color: statusConf.color,
                              backgroundColor: statusConf.bg,
                              borderColor: statusConf.border,
                            }}
                          >
                            <option value="not_started">⚪ Not Started</option>
                            <option value="in_progress">🟡 In Progress</option>
                            <option value="written">🔵 Written</option>
                            <option value="scheduled">🟣 Scheduled</option>
                            <option value="posted">🟢 Posted</option>
                          </select>
                        </td>
                        <td
                          className="py-3 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={(e) => copyPostMarkdown(idea, e)}
                              className="p-1.5 rounded-lg bg-[#0E1A2B] hover:bg-[#1E324F] text-[#9FB0C3] hover:text-[#FFB238] border border-[#23354E]"
                              title="Copy Markdown"
                            >
                              {copiedId === idea.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              onClick={() => handleOpenModal(idea)}
                              className="p-1.5 rounded-lg bg-[#0E1A2B] hover:bg-[#1E324F] text-[#FFB238] border border-[#23354E]"
                              title="View Details"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty Search State */}
        {filteredIdeas.length === 0 && (
          <div className="bg-[#16263D] border border-[#23354E] rounded-2xl p-12 text-center my-8">
            <Search className="w-10 h-10 text-[#9FB0C3] mx-auto mb-3 opacity-40" />
            <h3 className="font-jetbrains text-lg font-bold text-[#F5F3EC]">
              {isFr ? "Aucune idée correspondante trouvée" : "No matching post ideas found"}
            </h3>
            <p className="text-xs text-[#9FB0C3] max-w-md mx-auto mt-1">
              {isFr
                ? "Essayez de modifier votre terme de recherche ou de réinitialiser les filtres appliqués."
                : "Try adjusting your search query or reset the active series, difficulty or status filters."}
            </p>
            <button
              onClick={() => {
                setStatusFilter("all");
                setSeriesFilter("all");
                setDifficultyFilter("all");
                setBatchFilter("all");
                setSearchQuery("");
                setActiveSource("all");
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-[#FFB238] text-[#0E1A2B] font-mono text-xs font-bold hover:bg-[#FFB238]/90"
            >
              {isFr ? "Tout Réinitialiser" : "Reset All Filters"}
            </button>
          </div>
        )}
      </main>

      {/* DETAIL & WORKFLOW MODAL */}
      {selectedIdea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1320]/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="bg-[#16263D] border border-[#334866] rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-[#23354E] flex items-center justify-between bg-[#122238]/80">
              <div className="flex items-center gap-2.5">
                <span
                  className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor:
                      selectedIdea.source === "koyeba"
                        ? "rgba(255, 178, 56, 0.15)"
                        : selectedIdea.source === "mybgr"
                        ? "rgba(94, 234, 212, 0.15)"
                        : "rgba(56, 189, 248, 0.15)",
                    color:
                      selectedIdea.source === "koyeba"
                        ? "#FFB238"
                        : selectedIdea.source === "mybgr"
                        ? "#5EEAD4"
                        : "#38BDF8",
                  }}
                >
                  {selectedIdea.source_label}
                </span>

                <span className="font-mono text-xs font-bold text-[#FFB238]">
                  #{selectedIdea.number}
                </span>

                <span className="text-xs font-mono text-[#9FB0C3]">
                  • {selectedIdea.batch}
                </span>
              </div>

              <button
                onClick={() => setSelectedIdea(null)}
                className="p-1.5 rounded-xl bg-[#0E1A2B] hover:bg-[#1E324F] text-[#9FB0C3] hover:text-[#F5F3EC] border border-[#23354E] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 text-sm">
              {/* Working Title */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md font-bold text-[#FFB238] bg-[#FFB238]/10 border border-[#FFB238]/30">
                    {selectedIdea.series}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md text-[#9FB0C3] bg-[#0E1A2B] border border-[#23354E]">
                    {selectedIdea.difficulty}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-jetbrains font-extrabold text-[#F5F3EC] leading-tight">
                  {selectedIdea.title}
                </h2>
              </div>

              {/* Status Selector & Workflow Controls */}
              <div className="bg-[#0E1A2B] border border-[#23354E] rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
                <span className="font-mono text-[11px] text-[#FFB238] uppercase font-bold tracking-wider">
                  {isFr ? "État de Publication (Turso SQL)" : "Publication Workflow Status (Turso SQL)"}
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(["not_started", "in_progress", "written", "scheduled", "posted"] as const).map(
                    (st) => {
                      const conf = STATUS_CONFIG[st];
                      const isCurrent = (selectedIdea.status || "not_started") === st;
                      return (
                        <button
                          key={st}
                          onClick={() => updateIdea(selectedIdea.id, { status: st })}
                          className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl font-mono text-xs font-bold transition-all border ${
                            isCurrent
                              ? "shadow-md scale-102"
                              : "opacity-60 hover:opacity-100 bg-[#16263D]/60"
                          }`}
                          style={{
                            color: conf.color,
                            backgroundColor: isCurrent ? conf.bg : undefined,
                            borderColor: isCurrent ? conf.border : "#23354E",
                          }}
                        >
                          <conf.icon className="w-3.5 h-3.5" />
                          <span>{isFr ? conf.labelFr : conf.labelEn}</span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Why Valuable */}
              <div className="space-y-2">
                <h4 className="font-mono text-xs font-bold text-[#5EEAD4] uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isFr ? "Pourquoi ce sujet a de la valeur" : "Why this topic is valuable"}</span>
                </h4>
                <p className="text-sm text-[#F5F3EC]/90 leading-relaxed bg-[#0E1A2B]/60 p-4 rounded-xl border border-[#23354E]">
                  {selectedIdea.why_valuable}
                </p>
              </div>

              {/* The Engineering Insight */}
              <div className="space-y-2">
                <h4 className="font-mono text-xs font-bold text-[#FFB238] uppercase tracking-wider flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>{isFr ? "L'Insight d'Ingénierie & Formules" : "The Engineering Insight & Mathematics"}</span>
                </h4>
                <div className="text-sm text-[#F5F3EC] leading-relaxed bg-[#0E1A2B] p-4 rounded-xl border border-[#23354E] whitespace-pre-wrap font-sans">
                  {selectedIdea.engineering_insight}
                </div>
              </div>

              {/* Metadata Grid: Target Audience, Format, Artifacts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#0E1A2B]/80 p-4 rounded-xl border border-[#23354E]">
                  <span className="font-mono text-[11px] text-[#9FB0C3] uppercase font-bold block mb-1">
                    {isFr ? "Audience Cible" : "Target Audience"}
                  </span>
                  <p className="text-xs text-[#F5F3EC] font-sans">
                    {selectedIdea.target_audience || "Engineers & Architects"}
                  </p>
                </div>

                <div className="bg-[#0E1A2B]/80 p-4 rounded-xl border border-[#23354E]">
                  <span className="font-mono text-[11px] text-[#9FB0C3] uppercase font-bold block mb-1">
                    {isFr ? "Format Suggéré" : "Suggested Format"}
                  </span>
                  <p className="text-xs text-[#F5F3EC] font-sans">
                    {selectedIdea.suggested_format || "Technical Article / Carousel"}
                  </p>
                </div>
              </div>

              {selectedIdea.supporting_artifacts && (
                <div className="bg-[#0E1A2B]/80 p-4 rounded-xl border border-[#23354E]">
                  <span className="font-mono text-[11px] text-[#9FB0C3] uppercase font-bold block mb-1">
                    {isFr ? "Artéfacts de support & Fichiers" : "Supporting Artifacts & Code references"}
                  </span>
                  <p className="text-xs text-[#5EEAD4] font-mono whitespace-pre-wrap">
                    {selectedIdea.supporting_artifacts}
                  </p>
                </div>
              )}

              {/* Notes Scratchpad */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#FFB238] uppercase tracking-wider flex items-center gap-1.5">
                    <FileEdit className="w-3.5 h-3.5" />
                    <span>{isFr ? "Notes & Brouillon (Sauvegardé sur Turso)" : "Personal Notes & Draft Scratchpad (Turso SQL)"}</span>
                  </span>
                </div>
                <textarea
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder={
                    isFr
                      ? "Écrivez vos notes, liens de code ou ébauches de post ici..."
                      : "Write your drafting notes, code snippets, or key angles here..."
                  }
                  rows={3}
                  className="w-full bg-[#0E1A2B] border border-[#23354E] rounded-xl p-3 text-xs font-sans text-[#F5F3EC] placeholder-[#9FB0C3]/60 focus:outline-none focus:border-[#FFB238]"
                />
              </div>

              {/* Published URL Input */}
              <div className="space-y-2">
                <span className="font-mono text-xs font-bold text-[#5EEAD4] uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{isFr ? "Lien du Post Publié (LinkedIn / Blog)" : "Published Post URL (LinkedIn / Blog)"}</span>
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={modalUrl}
                    onChange={(e) => setModalUrl(e.target.value)}
                    placeholder="https://linkedin.com/posts/..."
                    className="flex-1 bg-[#0E1A2B] border border-[#23354E] rounded-xl px-3 py-2 text-xs font-mono text-[#F5F3EC] placeholder-[#9FB0C3]/60 focus:outline-none focus:border-[#5EEAD4]"
                  />
                  {modalUrl && (
                    <a
                      href={modalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-[#0E1A2B] border border-[#5EEAD4]/40 text-[#5EEAD4] hover:bg-[#5EEAD4]/10 transition-colors"
                      title="Open link"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-5 sm:p-6 border-t border-[#23354E] bg-[#122238]/80 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => copyPostMarkdown(selectedIdea)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-bold bg-[#0E1A2B] hover:bg-[#1E324F] text-[#F5F3EC] border border-[#23354E] transition-all cursor-pointer"
              >
                {copiedId === selectedIdea.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>{isFr ? "Markdown Copié !" : "Markdown Copied!"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#FFB238]" />
                    <span>{isFr ? "Copier le Modèle Markdown" : "Copy Markdown Template"}</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => setSelectedIdea(null)}
                  className="px-4 py-2.5 rounded-xl font-mono text-xs font-semibold text-[#9FB0C3] hover:text-[#F5F3EC] hover:bg-[#16263D] transition-colors"
                >
                  {isFr ? "Fermer" : "Close"}
                </button>

                <button
                  onClick={async () => {
                    await updateIdea(selectedIdea.id, {
                      notes: modalNotes,
                      published_url: modalUrl,
                    });
                    showToast(isFr ? "Modifications enregistrées sur Turso !" : "Changes saved to Turso!");
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono text-xs font-bold bg-[#FFB238] hover:bg-[#FFB238]/90 text-[#0E1A2B] transition-all shadow-[0_4px_16px_rgba(255,178,56,0.3)] cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{isFr ? "Enregistrer sur Turso" : "Save to Turso"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
