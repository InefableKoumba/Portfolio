# Inefable Koumba — portfolio

A bilingual (French, English) portfolio in the **"Le Carnet"** design system: flat paper on a desk, written in
one blue pen, with a perforated ticket as its signature object. The rules are in `DESIGN.md`.

The previous design, "Le Terminal", is kept on the git branch `design/le-terminal`.

Stack: Next.js 16 (App Router) · Bun · TypeScript · Tailwind CSS 4 · Phosphor icons.

```bash
bun install
bun dev          # http://localhost:3000  (redirects to a locale)
bun run lint
bun run test:plan
bun run build && bun run start
```

---

## Pages

**Home (`/fr`, `/en`)**

| Section | Component | What it is |
|---|---|---|
| Hero | `home/Hero.tsx` | Name and trade, with a ticket holding the portrait, current role and a pink "get in touch" stub |
| About (`#about`) | `home/About.tsx` | Three short paragraphs |
| Selected work (`#work`) | `home/Projects.tsx` | One ticket per project, filtered by platform. The stub opens the case study |
| Track record | `home/Record.tsx` | Experience and education on a perforated line, languages, stamped certifications |
| Skills (`#skills`) | `home/Skills.tsx` | One ruled sheet, one row per domain |
| Contact (`#contact`) | `home/Contact.tsx` | Solid blue band: email as the one button, everything else as a ruled list |

**Others**

- `/[lang]/projects/[id]`: case study (overview, problem, solution, results, architecture, features, stack).
- `/[lang]/legal`: legal hub with tabs, search, table of contents and deletion request.
- `/[lang]/plan`: learning plan tracker. Without `TURSO_DATABASE_URL` it shows the plan without progress.
- `/[lang]/ventures`: private business workspace.
- Any unknown URL under a locale renders a ticket stamped "Not found", with a real 404 status.

## Architecture

- `app/[lang]/layout.tsx`: root layout (fonts, metadata, colour scheme).
- `app/[lang]/(site)/layout.tsx`: the shell (skip link, nav, footer).
- `app/globals.css`: tokens, type roles, ticket and stamp.
- `components/ui/`: `Ticket`, `Stamp`, `SectionHeading`, `Breadcrumb`, and shared control styles in `styles.ts`.
- **Copy** lives in `app/[lang]/dictionaries/{fr,en}.json`, project detail in `app/[lang]/projects-data.ts`,
  contact details in `lib/profile.ts`.
- Logo and icons are derived from `public/favicon_io/android-chrome-512x512.png`.

---

## Content questions for the client

Sources compared: the site dictionaries (`fr.json`/`en.json`, last edited 30 Nov 2026), the CV PDFs in
`public/assets/`, and `my-resume-data.ts`. **I treated the site dictionaries as authoritative** because
they are the most recent edit and the bilingual source of truth. Nothing below was changed. Please confirm:

1. **FRANZER OÜ start date.** Both CV PDFs say *January 2025*. The site and `my-resume-data.ts` say
   *January 2024* (the bio also says "since 2024").
2. **FRANZER OÜ title.** "Lead Developer & Technical Lead" (site), "Lead Software Developer" (CV PDF),
   "Lead Developer" (`my-resume-data.ts`).
3. **MAZALA-FIRM** (Founder, Jan 2024 – present) is on the site and in `my-resume-data.ts`, but not in the CV PDFs.
4. **English level.** "Professional" on the site, "Advanced" in both CVs.
5. **Metrologix title.** "IT & Systems Consultant" (site) vs "IT Consultant" (CV).
6. **Koyeba link.** The ticket links to Google Play; the CV gives `koyeba.inefable.dev`.
7. **Unverified figures on the case-study pages.** These come from `projects-data.ts` and appear in no
   other source: Volten AI "99%+ response accuracy without hallucinations" and "−65% support overhead",
   JE CONTRIBUE "−60% confirmation latency", Rhoptique "0$ egress cost", and the various "100%" values.
   MyBGR's 98.4% / < 1.2 s and Berdorf's 100% availability do match the CV. If a figure isn't measured,
   I'd remove it. Each Results block carries the note "Figures as documented for this project."
8. **`rhopay`** exists in `projects-data.ts` (so `/projects/rhopay` builds) but isn't listed on the home
   page. Should it be listed or removed?
