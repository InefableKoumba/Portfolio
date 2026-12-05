"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { LEGAL_DATA } from "@/lib/legal-data";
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
  label: string;
}

export default function LegalContent({ locale, label }: LegalContentProps) {
  const [activeTab, setActiveTab] = useState<"all" | "privacy" | "terms" | "permissions" | "deletion">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Check URL hash on initial mount to auto-switch tab or scroll
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL hash once on mount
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
    <div className="pt-28 md:pt-36 pb-16 px-5 md:px-10 max-w-[1440px] mx-auto">
      {/* Top Breadcrumb & Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase text-subtle hover:text-fg transition-colors border border-line rounded-[4px] px-4 py-2 bg-ink-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{meta.title[locale] ? LEGAL_DATA.navigation.quickActions.backHome[locale] : "Back"}</span>
        </Link>

        {/* Action Controls: Print / Copy URL */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 font-mono text-xs text-muted hover:text-fg border border-line hover:border-line-strong bg-ink-2 hover:bg-ink-2 px-3.5 py-2 rounded-[4px] transition-all cursor-pointer"
            title={LEGAL_DATA.navigation.quickActions.downloadPdf[locale]}
          >
            <Printer className="w-3.5 h-3.5 text-muted" />
            <span className="hidden sm:inline">{LEGAL_DATA.navigation.quickActions.downloadPdf[locale]}</span>
          </button>
        </div>
      </div>

      {/* Hero Header */}
      <header className="mb-14">
        <div className="flex items-center gap-3 t-label text-muted mb-6">
          <span className="text-momo">00</span>
          <span aria-hidden="true" className="h-px w-10 bg-line-strong" />
          <span>{label}</span>
          <span className="text-subtle">· {meta.version}</span>
        </div>

        <h1 className="t-display text-[clamp(48px,8vw,128px)] text-fg mb-6">
          {meta.title[locale]}
        </h1>

        <p className="font-sans text-[clamp(16px,1.8vw,20px)] text-muted max-w-[980px] leading-relaxed mb-8">
          {meta.tagline[locale]}
        </p>

        {/* Metadata Badges Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 rounded-[4px] bg-ink-2 border border-line">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-[4px] bg-ink-2 border border-line flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 text-muted" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-subtle m-0">
                {isFr ? "Éditeur & Contrôleur" : "Publisher & Controller"}
              </p>
              <p className="font-sans text-xs font-semibold text-fg mt-0.5 mb-0">
                {meta.controller.name}
              </p>
              <p className="font-mono text-[10px] text-subtle m-0">{meta.controller.organization}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-[4px] bg-ink-2 border border-line flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-muted" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-subtle m-0">
                {isFr ? "Siège & Juridiction" : "Jurisdiction"}
              </p>
              <p className="font-sans text-xs font-semibold text-fg mt-0.5 mb-0">
                {meta.controller.address[locale]}
              </p>
              <p className="font-mono text-[10px] text-subtle m-0">Loi n° 29-2019 & OHADA</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-[4px] bg-ink-2 border border-line flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4 text-muted" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-subtle m-0">
                {isFr ? "Dernière Révision" : "Last Revision"}
              </p>
              <p className="font-sans text-xs font-semibold text-fg mt-0.5 mb-0">
                {meta.lastUpdated[locale]}
              </p>
              <p className="font-mono text-[10px] text-subtle m-0">Annual Full Audit</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-[4px] bg-ink-2 border border-line flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4 text-muted" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-subtle m-0">
                {isFr ? "Contact DPO / Légal" : "DPO / Legal Contact"}
              </p>
              <a
                href={`mailto:${meta.controller.email}`}
                className="font-mono text-xs font-semibold text-momo hover:underline mt-0.5 inline-block"
              >
                {meta.controller.email}
              </a>
              <p className="font-mono text-[10px] text-subtle m-0">SLA 48h / 30-Day Purge</p>
            </div>
          </div>
        </div>

        {/* Jurisdictions Banner */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {meta.jurisdictions.map((j) => (
            <div
              key={j.name}
              className="px-4 py-3 rounded-[4px] bg-ink-2 border border-line flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[11px] font-bold text-fg">{j.name}</span>
                <span className="w-1.5 h-1.5 rounded-[4px] bg-ok" />
              </div>
              <p className="font-mono text-[10px] text-ok font-medium mb-1">{j.law}</p>
              <p className="font-sans text-[11px] text-subtle leading-relaxed m-0">{j.scope[locale]}</p>
            </div>
          ))}
        </div>
      </header>

      {/* Filter Tabs & Real-Time Search Bar */}
      <div className="sticky top-20 z-40 bg-ink  py-4 border-y border-line mb-12">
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
                  className={`inline-flex items-center gap-2 font-mono text-xs font-semibold px-4 py-2.5 rounded-[4px] transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-momo text-ink "
                      : "bg-ink-2 text-muted hover:bg-ink-2 hover:text-fg border border-line"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-ink" : "text-muted"}`} />
                  <span>{tab.label[locale]}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isFr ? "Rechercher dans les articles..." : "Search legal clauses..."}
              className="w-full bg-ink-2 hover:bg-ink-2 focus:bg-ink-2 border border-line focus:border-line-strong rounded-[4px] pl-9 pr-4 py-2 font-sans text-xs text-fg placeholder:text-subtle outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-fg text-xs font-mono"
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
          <div className="p-6 rounded-[4px] bg-ink-2 border border-line">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-line">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-fg m-0">
                {isFr ? "Table des Matières" : "Table of Contents"}
              </h3>
              <span className="font-mono text-[11px] text-subtle">
                {filteredSections.length} {isFr ? "articles" : "clauses"}
              </span>
            </div>

            <nav className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-2 scrollbar-none">
              {filteredSections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="group flex items-start gap-2.5 py-1.5 text-xs text-muted hover:text-fg transition-colors no-underline"
                >
                  <span className="font-mono text-[10px] text-subtle group-hover:text-ok shrink-0 mt-0.5">
                    →
                  </span>
                  <span className="font-sans leading-tight line-clamp-1">{sec.title[locale]}</span>
                </a>
              ))}
            </nav>
          </div>

          {/* Direct Deletion Card */}
          <div className="p-6 rounded-[4px] bg-ink-2 border border-thermal">
            <div className="flex items-center gap-2 text-thermal mb-2">
              <Trash2 className="w-4 h-4" />
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider m-0">
                {LEGAL_DATA.navigation.quickActions.accountDeletion[locale]}
              </h4>
            </div>
            <p className="font-sans text-xs text-muted leading-relaxed mb-4">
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
              className="inline-flex items-center justify-center gap-2 w-full font-mono text-xs font-bold uppercase bg-thermal hover:bg-momo hover:text-ink text-fg py-2.5 px-4 rounded-[3px] transition-colors no-underline"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{isFr ? "Envoyer la Demande (Email)" : "Send Deletion Request"}</span>
            </a>
          </div>
        </aside>

        {/* Main Content Articles */}
        <main className="lg:col-span-8 space-y-12">
          {filteredSections.length === 0 ? (
            <div className="p-12 text-center rounded-[4px] bg-ink-2 border border-line">
              <Search className="w-8 h-8 text-subtle mx-auto mb-4" />
              <h3 className="font-sans text-lg font-semibold text-fg mb-2">
                {isFr ? "Aucun article trouvé" : "No clauses match your search"}
              </h3>
              <p className="font-sans text-sm text-subtle max-w-md mx-auto mb-6">
                {isFr
                  ? "Essayez de modifier votre mot-clé ou réinitialisez le filtre pour voir toutes les sections."
                  : "Try clearing your search term or selecting 'All Sections' to view all legal articles."}
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setActiveTab("all");
                }}
                className="font-mono text-xs uppercase bg-momo text-ink px-4 py-2 rounded-[4px] font-bold"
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
                  className="scroll-mt-36 p-6 sm:p-8 rounded-3xl bg-[#0B0D11] border border-line hover:border-line transition-all relative overflow-hidden group"
                >
                  {/* Anchor Bar & Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    {sec.badge && (
                      <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-ok border border-ok/50 px-2.5 py-1 rounded-[3px]">
                        {sec.badge[locale]}
                      </span>
                    )}

                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        onClick={() => copyAnchor(sec.id)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] text-subtle hover:text-fg border border-line hover:border-line-strong bg-ink-2 px-2.5 py-1 rounded-md transition-all cursor-pointer"
                        title={isFr ? "Copier le lien direct vers cet article" : "Copy direct anchor link"}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3 text-ok" />
                            <span className="text-ok">{isFr ? "Copié !" : "Copied !"}</span>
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

                  <h2 className="font-sans text-[clamp(20px,2.4vw,28px)] font-bold text-fg tracking-tight mb-3">
                    {sec.title[locale]}
                  </h2>

                  <p className="font-sans text-xs text-subtle leading-relaxed mb-6 border-l-2 border-line-strong pl-3 italic">
                    {sec.summary[locale]}
                  </p>

                  {/* Body Paragraphs */}
                  {sec.content.paragraphs && (
                    <div className="space-y-4 mb-6">
                      {sec.content.paragraphs.map((para, pIdx) => (
                        <p key={pIdx} className="font-sans text-sm text-fg leading-relaxed m-0">
                          {para[locale]}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Subsections with Bullets */}
                  {sec.content.subsections && (
                    <div className="space-y-6 mb-6">
                      {sec.content.subsections.map((sub, sIdx) => (
                        <div key={sIdx} className="p-4 sm:p-5 rounded-[4px] bg-ink-2 border border-line">
                          <h3 className="font-sans text-sm sm:text-base font-semibold text-fg mb-2">
                            {sub.subtitle[locale]}
                          </h3>
                          <p className="font-sans text-xs text-muted leading-relaxed mb-3">
                            {sub.text[locale]}
                          </p>

                          {sub.bullets && (
                            <ul className="space-y-2 pl-4 m-0 border-l border-line">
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
                    <div className="mb-6 overflow-x-auto rounded-[4px] border border-line">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-ink-2 border-b border-line">
                            {sec.content.table.headers.map((th, hIdx) => (
                              <th
                                key={hIdx}
                                className="p-3 font-mono text-[11px] font-bold uppercase tracking-wider text-muted"
                              >
                                {th[locale]}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {sec.content.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-ink-2 transition-colors">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`p-3 font-sans text-xs ${
                                    cIdx === 0
                                      ? "font-medium text-fg"
                                      : cIdx === 2
                                      ? "font-mono text-ok text-[11px]"
                                      : "text-muted"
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
                      className={`p-4 sm:p-5 rounded-[4px] flex items-start gap-3.5 border ${
                        sec.content.alert.type === "warning"
                          ? "bg-ink-2 border-thermal/40 text-fg"
                          : sec.content.alert.type === "success"
                          ? "bg-ink-2 border-ok/40 text-fg"
                          : "bg-ink-2 border-momo/40 text-fg"
                      }`}
                    >
                      {sec.content.alert.type === "warning" ? (
                        <AlertTriangle className="w-5 h-5 text-thermal shrink-0 mt-0.5" />
                      ) : sec.content.alert.type === "success" ? (
                        <CheckCircle2 className="w-5 h-5 text-ok shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-5 h-5 text-momo shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h4 className="font-sans text-sm font-bold text-fg mb-1">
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
      <div className="mt-16 p-8 rounded-3xl bg-ink-2 border border-line text-center max-w-[960px] mx-auto">
        <h3 className="font-sans text-base font-bold text-fg mb-2">
          {isFr ? "Transparence & Engagement Développeur" : "Developer Transparency Commitment"}
        </h3>
        <p className="font-sans text-xs text-muted leading-relaxed max-w-2xl mx-auto mb-6">
          {isFr
            ? "Ce centre légal a été rédigé avec rigueur pour satisfaire aux exigences d'examen de l'App Store d'Apple (Guidelines 5.1), de la console développeur Google Play, du RGPD européen et des lois applicables en République du Congo. Pour toute clarification technique, contactez directement Inefable Koumba."
            : "This legal hub is drafted with legal rigor to satisfy review standards across Apple App Store Connect (Guideline 5.1), Google Play Developer Console, European GDPR, and applicable laws in the Republic of the Congo. For technical or compliance audits, contact Inefable Koumba directly."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={`mailto:${meta.controller.email}`}
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase bg-momo text-ink px-5 py-2.5 rounded-[4px] hover:bg-paper transition-colors no-underline"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{isFr ? "Contacter le Développeur" : "Contact Developer"}</span>
          </a>
          <a
            href="https://github.com/InefableKoumba"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase border border-line text-fg hover:text-fg hover:border-line-strong px-5 py-2.5 rounded-[4px] transition-all no-underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>GitHub Profile</span>
          </a>
        </div>
      </div>
    </div>
  );
}
