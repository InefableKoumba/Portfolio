"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { LEGAL_DATA, LegalSection } from "@/lib/legal-data";
import {
  ShieldCheck,
  FileText,
  Smartphone,
  Trash2,
  Search,
  Printer,
  Copy,
  Check,
  ExternalLink,
  ArrowLeft,
  Mail,
  Building2,
  MapPin,
  Calendar,
  AlertTriangle,
  Info,
  CheckCircle2,
} from "lucide-react";

interface LegalContentProps {
  locale: "en" | "fr";
}

export default function LegalContent({ locale }: LegalContentProps) {
  const [activeTab, setActiveTab] = useState<"all" | "privacy" | "terms" | "permissions" | "deletion">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Check URL hash on initial mount to auto-switch tab or scroll
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        if (hash === "privacy") setActiveTab("privacy");
        else if (hash === "terms") setActiveTab("terms");
        else if (hash === "permissions" || hash === "mobile-app-permissions") setActiveTab("permissions");
        else if (hash === "deletion" || hash === "account-and-data-deletion") setActiveTab("deletion");

        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: "smooth" });
          }
        }, 150);
      }
    }
  }, []);

  const meta = LEGAL_DATA.metadata;
  const isFr = locale === "fr";

  // Filter sections by tab & search query
  const filteredSections = useMemo(() => {
    return LEGAL_DATA.sections.filter((sec) => {
      // Tab filter
      if (activeTab !== "all" && sec.category !== activeTab) {
        return false;
      }

      // Search query filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const title = sec.title[locale].toLowerCase();
      const summary = sec.summary[locale].toLowerCase();
      const paragraphs = sec.content.paragraphs?.map((p) => p[locale].toLowerCase()).join(" ") || "";
      const subsections =
        sec.content.subsections
          ?.map(
            (s) =>
              `${s.subtitle[locale].toLowerCase()} ${s.text[locale].toLowerCase()} ${
                s.bullets?.map((b) => b[locale].toLowerCase()).join(" ") || ""
              }`
          )
          .join(" ") || "";

      return title.includes(q) || summary.includes(q) || paragraphs.includes(q) || subsections.includes(q);
    });
  }, [activeTab, searchQuery, locale]);

  const copyAnchor = (id: string) => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/${locale}/legal#${id}`;
      navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="pt-32 pb-32 px-[clamp(20px,5vw,80px)] max-w-[1440px] mx-auto">
      {/* Top Breadcrumb & Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase text-white/50 hover:text-white transition-colors border border-white/[0.08] rounded-full px-4 py-2 bg-white/[0.03]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{meta.title[locale] ? LEGAL_DATA.navigation.quickActions.backHome[locale] : "Back"}</span>
        </Link>

        {/* Action Controls: Print / Copy URL */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 font-mono text-xs text-white/60 hover:text-white border border-white/[0.08] hover:border-white/20 bg-white/[0.03] hover:bg-white/[0.06] px-3.5 py-2 rounded-lg transition-all cursor-pointer"
            title={LEGAL_DATA.navigation.quickActions.downloadPdf[locale]}
          >
            <Printer className="w-3.5 h-3.5 text-white/70" />
            <span className="hidden sm:inline">{LEGAL_DATA.navigation.quickActions.downloadPdf[locale]}</span>
          </button>
        </div>
      </div>

      {/* Hero Header */}
      <header className="mb-14">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/25 px-3.5 py-1.5 rounded-full mb-6">
          <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
          <span>{isFr ? "DOCUMENT OFFICIEL UNIFIÉ" : "OFFICIAL UNIFIED LEGAL HUB"}</span>
          <span className="text-white/30">|</span>
          <span className="text-white/70">{meta.version}</span>
        </div>

        <h1 className="font-sans text-[clamp(32px,4.5vw,56px)] font-bold text-white leading-tight tracking-tight mb-6">
          {meta.title[locale]}
        </h1>

        <p className="font-sans text-[clamp(16px,1.8vw,20px)] text-white/70 max-w-[980px] leading-relaxed mb-8">
          {meta.tagline[locale]}
        </p>

        {/* Metadata Badges Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/[0.05] border border-white/[0.1] flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 text-white/70" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 m-0">
                {isFr ? "Éditeur & Contrôleur" : "Publisher & Controller"}
              </p>
              <p className="font-sans text-xs font-semibold text-white mt-0.5 mb-0">
                {meta.controller.name}
              </p>
              <p className="font-mono text-[10px] text-white/50 m-0">{meta.controller.organization}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/[0.05] border border-white/[0.1] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-white/70" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 m-0">
                {isFr ? "Siège & Juridiction" : "Jurisdiction"}
              </p>
              <p className="font-sans text-xs font-semibold text-white mt-0.5 mb-0">
                {meta.controller.address[locale]}
              </p>
              <p className="font-mono text-[10px] text-white/50 m-0">Loi n° 29-2019 & OHADA</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/[0.05] border border-white/[0.1] flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4 text-white/70" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 m-0">
                {isFr ? "Dernière Révision" : "Last Revision"}
              </p>
              <p className="font-sans text-xs font-semibold text-white mt-0.5 mb-0">
                {meta.lastUpdated[locale]}
              </p>
              <p className="font-mono text-[10px] text-white/50 m-0">Annual Full Audit</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/[0.05] border border-white/[0.1] flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4 text-white/70" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 m-0">
                {isFr ? "Contact DPO / Légal" : "DPO / Legal Contact"}
              </p>
              <a
                href={`mailto:${meta.controller.email}`}
                className="font-mono text-xs font-semibold text-[#60A5FA] hover:underline mt-0.5 inline-block"
              >
                {meta.controller.email}
              </a>
              <p className="font-mono text-[10px] text-white/50 m-0">SLA 48h / 30-Day Purge</p>
            </div>
          </div>
        </div>

        {/* Jurisdictions Banner */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {meta.jurisdictions.map((j) => (
            <div
              key={j.name}
              className="px-4 py-3 rounded-xl bg-white/[0.015] border border-white/[0.06] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[11px] font-bold text-white/90">{j.name}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              </div>
              <p className="font-mono text-[10px] text-emerald-400/90 font-medium mb-1">{j.law}</p>
              <p className="font-sans text-[11px] text-white/50 leading-relaxed m-0">{j.scope[locale]}</p>
            </div>
          ))}
        </div>
      </header>

      {/* Filter Tabs & Real-Time Search Bar */}
      <div className="sticky top-20 z-40 bg-[#08090B]/95 backdrop-blur-2xl py-4 border-y border-white/[0.08] mb-12">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {LEGAL_DATA.navigation.tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon =
                tab.id === "all"
                  ? FileText
                  : tab.id === "privacy"
                  ? ShieldCheck
                  : tab.id === "terms"
                  ? FileText
                  : tab.id === "permissions"
                  ? Smartphone
                  : Trash2;

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    // Update URL hash without scroll jump
                    if (typeof window !== "undefined") {
                      window.history.replaceState(
                        null,
                        "",
                        tab.id === "all" ? `/${locale}/legal` : `/${locale}/legal#${tab.id}`
                      );
                    }
                  }}
                  className={`inline-flex items-center gap-2 font-mono text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                      : "bg-white/[0.03] text-white/70 hover:bg-white/[0.08] hover:text-white border border-white/[0.06]"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-black" : "text-white/60"}`} />
                  <span>{tab.label[locale]}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isFr ? "Rechercher dans les articles..." : "Search legal clauses..."}
              className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.1] focus:border-white/30 rounded-xl pl-9 pr-4 py-2 font-sans text-xs text-white placeholder:text-white/35 outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar TOC + Articles Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Desktop Sticky Table of Contents */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-44 space-y-6">
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08]">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.08]">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white m-0">
                {isFr ? "Table des Matières" : "Table of Contents"}
              </h3>
              <span className="font-mono text-[11px] text-white/40">
                {filteredSections.length} {isFr ? "articles" : "clauses"}
              </span>
            </div>

            <nav className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-2 scrollbar-none">
              {filteredSections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="group flex items-start gap-2.5 py-1.5 text-xs text-white/60 hover:text-white transition-colors no-underline"
                >
                  <span className="font-mono text-[10px] text-white/30 group-hover:text-emerald-400 shrink-0 mt-0.5">
                    →
                  </span>
                  <span className="font-sans leading-tight line-clamp-1">{sec.title[locale]}</span>
                </a>
              ))}
            </nav>
          </div>

          {/* Direct Deletion Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-rose-950/20 to-transparent border border-rose-500/20">
            <div className="flex items-center gap-2 text-rose-400 mb-2">
              <Trash2 className="w-4 h-4" />
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider m-0">
                {LEGAL_DATA.navigation.quickActions.accountDeletion[locale]}
              </h4>
            </div>
            <p className="font-sans text-xs text-white/70 leading-relaxed mb-4">
              {isFr
                ? "Supprimez votre compte et purgez vos données personnelles de toutes nos applications en 1 clic."
                : "Permanently delete your account and erase all data across any app developed by Inefable Koumba."}
            </p>
            <a
              href={`mailto:${meta.controller.email}?subject=${encodeURIComponent(
                "Account and Data Deletion Request"
              )}&body=${encodeURIComponent(
                "Hello Inefable Koumba,\n\nI would like to request the permanent deletion of my account and all associated personal data.\n\nApplication Name:\nRegistered Email / Username:\n\nThank you."
              )}`}
              className="inline-flex items-center justify-center gap-2 w-full font-mono text-xs font-bold uppercase bg-rose-500 hover:bg-rose-600 text-white py-2.5 px-4 rounded-xl transition-all no-underline shadow-lg"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{isFr ? "Envoyer la Demande (Email)" : "Send Deletion Request"}</span>
            </a>
          </div>
        </aside>

        {/* Main Content Articles */}
        <main className="lg:col-span-8 space-y-12">
          {filteredSections.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white/[0.02] border border-white/[0.08]">
              <Search className="w-8 h-8 text-white/30 mx-auto mb-4" />
              <h3 className="font-sans text-lg font-semibold text-white mb-2">
                {isFr ? "Aucun article trouvé" : "No clauses match your search"}
              </h3>
              <p className="font-sans text-sm text-white/50 max-w-md mx-auto mb-6">
                {isFr
                  ? "Essayez de modifier votre mot-clé ou réinitialisez le filtre pour voir toutes les sections."
                  : "Try clearing your search term or selecting 'All Sections' to view all legal articles."}
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setActiveTab("all");
                }}
                className="font-mono text-xs uppercase bg-white text-black px-4 py-2 rounded-lg font-bold"
              >
                {isFr ? "Réinitialiser" : "Reset Filters"}
              </button>
            </div>
          ) : (
            filteredSections.map((sec) => {
              const isCopied = copiedId === sec.id;

              return (
                <article
                  key={sec.id}
                  id={sec.id}
                  className="scroll-mt-36 p-6 sm:p-8 rounded-3xl bg-[#0B0D11] border border-white/[0.08] hover:border-white/[0.14] transition-all relative overflow-hidden group"
                >
                  {/* Anchor Bar & Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    {sec.badge && (
                      <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md">
                        {sec.badge[locale]}
                      </span>
                    )}

                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        onClick={() => copyAnchor(sec.id)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] text-white/40 hover:text-white border border-white/[0.06] hover:border-white/20 bg-white/[0.02] px-2.5 py-1 rounded-md transition-all cursor-pointer"
                        title={isFr ? "Copier le lien direct vers cet article" : "Copy direct anchor link"}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">{isFr ? "Copié !" : "Copied !"}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>#{sec.id}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <h2 className="font-sans text-[clamp(20px,2.4vw,28px)] font-bold text-white tracking-tight mb-3">
                    {sec.title[locale]}
                  </h2>

                  <p className="font-sans text-xs text-white/50 leading-relaxed mb-6 border-l-2 border-white/20 pl-3 italic">
                    {sec.summary[locale]}
                  </p>

                  {/* Body Paragraphs */}
                  {sec.content.paragraphs && (
                    <div className="space-y-4 mb-6">
                      {sec.content.paragraphs.map((para, pIdx) => (
                        <p key={pIdx} className="font-sans text-sm text-white/80 leading-relaxed m-0">
                          {para[locale]}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Subsections with Bullets */}
                  {sec.content.subsections && (
                    <div className="space-y-6 mb-6">
                      {sec.content.subsections.map((sub, sIdx) => (
                        <div key={sIdx} className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
                          <h3 className="font-sans text-sm sm:text-base font-semibold text-white mb-2">
                            {sub.subtitle[locale]}
                          </h3>
                          <p className="font-sans text-xs text-white/70 leading-relaxed mb-3">
                            {sub.text[locale]}
                          </p>

                          {sub.bullets && (
                            <ul className="space-y-2 pl-4 m-0 border-l border-white/[0.1]">
                              {sub.bullets.map((b, bIdx) => (
                                <li key={bIdx} className="font-sans text-xs text-white/75 leading-relaxed">
                                  {b[locale]}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Structured Table (e.g. Legal Bases) */}
                  {sec.content.table && (
                    <div className="mb-6 overflow-x-auto rounded-xl border border-white/[0.08]">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-white/[0.04] border-b border-white/[0.08]">
                            {sec.content.table.headers.map((th, hIdx) => (
                              <th
                                key={hIdx}
                                className="p-3 font-mono text-[11px] font-bold uppercase tracking-wider text-white/70"
                              >
                                {th[locale]}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {sec.content.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-white/[0.02] transition-colors">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`p-3 font-sans text-xs ${
                                    cIdx === 0
                                      ? "font-medium text-white"
                                      : cIdx === 2
                                      ? "font-mono text-emerald-400/90 text-[11px]"
                                      : "text-white/70"
                                  }`}
                                >
                                  {cell[locale]}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Callout Alert Box */}
                  {sec.content.alert && (
                    <div
                      className={`p-4 sm:p-5 rounded-2xl flex items-start gap-3.5 border ${
                        sec.content.alert.type === "warning"
                          ? "bg-rose-950/20 border-rose-500/30 text-rose-200"
                          : sec.content.alert.type === "success"
                          ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-200"
                          : "bg-sky-950/20 border-sky-500/30 text-sky-200"
                      }`}
                    >
                      {sec.content.alert.type === "warning" ? (
                        <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                      ) : sec.content.alert.type === "success" ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h4 className="font-sans text-sm font-bold text-white mb-1">
                          {sec.content.alert.title[locale]}
                        </h4>
                        <p className="font-sans text-xs leading-relaxed opacity-90 m-0">
                          {sec.content.alert.text[locale]}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </main>
      </div>

      {/* Footer Disclaimer & Store Reassurance Card */}
      <div className="mt-16 p-8 rounded-3xl bg-white/[0.02] border border-white/[0.08] text-center max-w-[960px] mx-auto">
        <h3 className="font-sans text-base font-bold text-white mb-2">
          {isFr ? "Transparence & Engagement Développeur" : "Developer Transparency Commitment"}
        </h3>
        <p className="font-sans text-xs text-white/60 leading-relaxed max-w-2xl mx-auto mb-6">
          {isFr
            ? "Ce centre légal a été rédigé avec rigueur pour satisfaire aux exigences d'examen de l'App Store d'Apple (Guidelines 5.1), de la console développeur Google Play, du RGPD européen et des lois applicables en République du Congo. Pour toute clarification technique, contactez directement Inefable Koumba."
            : "This legal hub is drafted with legal rigor to satisfy review standards across Apple App Store Connect (Guideline 5.1), Google Play Developer Console, European GDPR, and applicable laws in the Republic of the Congo. For technical or compliance audits, contact Inefable Koumba directly."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={`mailto:${meta.controller.email}`}
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase bg-white text-black px-5 py-2.5 rounded-xl hover:bg-white/90 transition-all no-underline"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{isFr ? "Contacter le Développeur" : "Contact Developer"}</span>
          </a>
          <a
            href="https://github.com/InefableKoumba"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase border border-white/[0.1] text-white/80 hover:text-white hover:border-white/30 px-5 py-2.5 rounded-xl transition-all no-underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>GitHub Profile</span>
          </a>
        </div>
      </div>
    </div>
  );
}
