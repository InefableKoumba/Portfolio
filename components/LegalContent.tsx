"use client";

import { useState, useMemo, useEffect } from "react";
import { LEGAL_DATA } from "@/lib/legal-data";
import { CheckIcon, CheckCircleIcon, CopyIcon, InfoIcon, MagnifyingGlassIcon, PrinterIcon, WarningIcon, XIcon } from "@phosphor-icons/react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { btnPrimary, btnPrimaryDense, btnSecondary, btnSecondaryDense, chip, input, wrap } from "@/components/ui/styles";
import { PROFILE } from "@/lib/profile";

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

  const deletionMail = `mailto:${meta.controller.email}?subject=${encodeURIComponent(
    "Account and Data Deletion Request"
  )}&body=${encodeURIComponent(
    "Hello Inefable Koumba,\n\nI would like to request the permanent deletion of my account and all associated personal data.\n\nApplication Name:\nRegistered Email / Username:\n\nThank you."
  )}`;

  const facts = [
    { label: isFr ? "Éditeur et contrôleur" : "Publisher and controller", value: meta.controller.name, note: meta.controller.organization },
    { label: isFr ? "Siège et juridiction" : "Jurisdiction", value: meta.controller.address[locale], note: "Loi n° 29-2019 & OHADA" },
    { label: isFr ? "Dernière révision" : "Last revision", value: meta.lastUpdated[locale], note: meta.version },
    { label: isFr ? "Contact DPO et légal" : "DPO and legal contact", value: meta.controller.email, href: `mailto:${meta.controller.email}`, note: "SLA 48h / 30-Day Purge" },
  ];

  const selectTab = (id: typeof activeTab) => {
    setActiveTab(id);
    // Update the URL hash without a scroll jump
    window.history.replaceState(null, "", id === "all" ? `/${locale}/legal` : `/${locale}/legal#${id}`);
  };

  return (
    <div className={`${wrap} pt-8 pb-20 md:pt-10`}>
      <Breadcrumb
        label={isFr ? "Fil d'Ariane" : "Breadcrumb"}
        items={[{ href: `/${locale}`, label: PROFILE.name }]}
        current={meta.title[locale]}
      />

      <header className="mt-6">
        <h1 className="max-w-[20ch] t-display text-[clamp(40px,6vw,68px)]">{meta.title[locale]}</h1>
        <p className="mt-4 max-w-[65ch] text-[18px] leading-[1.55]">{meta.tagline[locale]}</p>
        <button type="button" onClick={() => window.print()} className={`${btnSecondaryDense} mt-6 print:hidden`}>
          <PrinterIcon size={20} aria-hidden="true" />
          {LEGAL_DATA.navigation.quickActions.downloadPdf[locale]}
        </button>

        <div className="mt-10 grid gap-x-12 gap-y-8 rounded-paper bg-sheet p-5 md:p-8 lg:grid-cols-2">
          <dl className="divide-y divide-line">
            {facts.map((f) => (
              <div key={f.label} className="grid gap-x-4 gap-y-0.5 py-3 first:pt-0 last:pb-0 sm:grid-cols-[180px_1fr]">
                <dt className="t-label leading-[1.7] text-subtle">{f.label}</dt>
                <dd>
                  {f.href ? <a href={f.href} className="text-link">{f.value}</a> : <span className="font-bold">{f.value}</span>}
                  <span className="block t-small text-subtle">{f.note}</span>
                </dd>
              </div>
            ))}
          </dl>
          <ul className="divide-y divide-line">
            {meta.jurisdictions.map((j) => (
              <li key={j.name} className="py-3 first:pt-0 last:pb-0">
                <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-bold">{j.name}</span>
                  <span className="t-label text-subtle">{j.law}</span>
                </p>
                <p className="mt-0.5 t-small text-subtle">{j.scope[locale]}</p>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Filter and search */}
      <search className="z-40 mt-10 flex flex-col gap-3 border-y border-line bg-desk py-3 md:sticky md:top-16 md:flex-row md:items-center md:justify-between print:hidden">
        <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto p-1">
          {LEGAL_DATA.navigation.tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => selectTab(tab.id)}
              className={`min-h-11 shrink-0 rounded-control px-3 t-label whitespace-nowrap ${
                activeTab === tab.id ? "bg-carbon text-on-carbon" : "text-subtle hover:bg-copy/40 hover:text-ink"
              }`}
            >
              {tab.label[locale]}
            </button>
          ))}
        </div>
        <div className="relative w-full shrink-0 md:w-64">
          <MagnifyingGlassIcon size={20} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-subtle" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={isFr ? "Rechercher dans les articles" : "Search the clauses"}
            placeholder={isFr ? "Rechercher" : "Search"}
            className={`${input} ps-10 pe-11`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={isFr ? "Effacer la recherche" : "Clear search"}
              className="absolute inset-y-0 end-0 flex w-11 items-center justify-center text-subtle hover:text-ink"
            >
              <XIcon size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </search>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <aside className="hidden space-y-6 lg:sticky lg:top-40 lg:col-span-4 lg:block print:hidden">
          <nav aria-labelledby="legal-toc" className="rounded-paper bg-sheet p-5">
            <h2 id="legal-toc" className="t-display text-[24px] leading-none font-bold">
              {isFr ? "Sur cette page" : "On this page"}
            </h2>
            <ol className="mt-4 max-h-[42vh] space-y-2 overflow-y-auto t-small">
              {filteredSections.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} className="block text-subtle hover:text-carbon">{sec.title[locale]}</a>
                </li>
              ))}
            </ol>
          </nav>

          <section className="rounded-paper bg-sheet p-5">
            <h2 className="t-display text-[24px] leading-none font-bold">
              {LEGAL_DATA.navigation.quickActions.accountDeletion[locale]}
            </h2>
            <p className="mt-3 t-small text-subtle">
              {isFr
                ? "Supprimez votre compte et purgez vos données personnelles de toutes nos applications en 1 clic."
                : "Permanently delete your account and erase all data across any app developed by Inefable Koumba."}
            </p>
            <a href={deletionMail} className={`${btnPrimaryDense} mt-4 w-full`}>
              {isFr ? "Envoyer la demande" : "Send deletion request"}
            </a>
          </section>
        </aside>

        <div className="min-w-0 lg:col-span-8">
          {filteredSections.length === 0 ? (
            <div className="rounded-paper bg-sheet p-6 md:p-10">
              <h2 className="t-display text-[34px]">{isFr ? "Aucun article trouvé" : "No clauses match your search"}</h2>
              <p className="mt-3 text-subtle">
                {isFr ? "Essayez un autre mot, ou affichez toutes les sections." : "Try another word, or show every section."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  selectTab("all");
                }}
                className={`${btnPrimary} mt-6`}
              >
                {isFr ? "Tout afficher" : "Show everything"}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-line rounded-paper bg-sheet px-5 md:px-10">
              {filteredSections.map((sec) => {
                const isCopied = copiedId === sec.id;
                const alert = sec.content.alert;
                return (
                  <article key={sec.id} id={sec.id} className="scroll-mt-40 py-10">
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="t-display text-[34px] leading-none">{sec.title[locale]}</h2>
                      <button
                        type="button"
                        onClick={() => copyAnchor(sec.id)}
                        title={isFr ? "Copier le lien vers cet article" : "Copy a link to this clause"}
                        aria-label={isFr ? "Copier le lien vers cet article" : "Copy a link to this clause"}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-subtle hover:bg-copy/40 hover:text-ink print:hidden"
                      >
                        {isCopied ? (
                          <CheckIcon size={20} aria-hidden="true" className="text-stamp" />
                        ) : (
                          <CopyIcon size={20} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <p role="status" className="sr-only">{isCopied ? (isFr ? "Lien copié" : "Link copied") : ""}</p>
                    {sec.badge && <p className={`${chip} mt-3 bg-copy`}>{sec.badge[locale]}</p>}
                    <p className="mt-4 max-w-[65ch] text-[17px] leading-[1.55] text-subtle">{sec.summary[locale]}</p>

                    {sec.content.paragraphs?.map((para, i) => (
                      <p key={i} className="mt-4 max-w-[65ch]">{para[locale]}</p>
                    ))}

                    {sec.content.subsections?.map((sub, i) => (
                      <section key={i} className="mt-7">
                        <h3 className="text-[17px] leading-[1.35] font-bold [overflow-wrap:anywhere]">{sub.subtitle[locale]}</h3>
                        <p className="mt-1.5 max-w-[65ch]">{sub.text[locale]}</p>
                        {sub.bullets && (
                          <ul className="mt-3 max-w-[65ch] list-disc space-y-1.5 ps-5 marker:text-carbon">
                            {sub.bullets.map((b, k) => (
                              <li key={k}>{b[locale]}</li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}

                    {sec.content.table && (
                      <div className="mt-6 overflow-x-auto">
                        <table className="w-full min-w-[520px] border-collapse text-start text-[15px]">
                          <thead>
                            <tr className="border-b border-edge">
                              {sec.content.table.headers.map((th, i) => (
                                <th key={i} scope="col" className="py-2.5 pe-4 text-start t-label text-subtle">{th[locale]}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-line">
                            {sec.content.table.rows.map((row, i) => (
                              <tr key={i} className="align-top">
                                {row.map((cell, k) => (
                                  <td key={k} className={`py-3 pe-4 ${k === 0 ? "font-bold" : ""}`}>{cell[locale]}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {alert && (
                      <div className={`mt-6 flex items-start gap-3 rounded-paper p-4 ${alert.type === "warning" ? "bg-canary" : "bg-copy"}`}>
                        {alert.type === "warning" ? (
                          <WarningIcon size={24} aria-hidden="true" className="shrink-0" />
                        ) : alert.type === "success" ? (
                          <CheckCircleIcon size={24} aria-hidden="true" className="shrink-0 text-stamp" />
                        ) : (
                          <InfoIcon size={24} aria-hidden="true" className="shrink-0" />
                        )}
                        <div>
                          <p className="font-bold">{alert.title[locale]}</p>
                          <p className="mt-1 max-w-[62ch] text-[15px]">{alert.text[locale]}</p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <section className="mt-16 max-w-[65ch] print:hidden">
        <h2 className="t-display text-[34px]">{isFr ? "Transparence et engagement" : "Developer transparency commitment"}</h2>
        <p className="mt-3 text-subtle">
          {isFr
            ? "Ce centre légal a été rédigé avec rigueur pour satisfaire aux exigences d'examen de l'App Store d'Apple (Guidelines 5.1), de la console développeur Google Play, du RGPD européen et des lois applicables en République du Congo. Pour toute clarification technique, contactez directement Inefable Koumba."
            : "This legal hub is drafted with legal rigor to satisfy review standards across Apple App Store Connect (Guideline 5.1), Google Play Developer Console, European GDPR, and applicable laws in the Republic of the Congo. For technical or compliance audits, contact Inefable Koumba directly."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`mailto:${meta.controller.email}`} className={btnPrimary}>
            {isFr ? "Contacter le développeur" : "Contact the developer"}
          </a>
          <a href="https://github.com/InefableKoumba" target="_blank" rel="noopener noreferrer" className={btnSecondary}>
            {isFr ? "Profil GitHub" : "GitHub profile"}
          </a>
        </div>
      </section>
    </div>
  );
}
