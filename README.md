# Inefable Koumba — portfolio

Concept: **"Le Terminal"**, both a payment terminal and a command line.

The work on this site is payments (card and Mobile Money), receipts, QR tickets, point-of-sale and
fuel-station controller rollouts, networks and systems. So the site is built from the objects of that
world: thermal receipts, tickets, a ledger, a fuel-pump counter, a patch panel, a USSD menu. Nothing on
the page is decoration borrowed from somewhere else.

Stack: Next.js 16 (App Router) · Bun · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger + Flip · Lenis.

```bash
bun install
bun dev          # http://localhost:3000  (redirects to /fr)
bun run lint
bun run build && bun run start
```

---

## Pages and sections

### Home (`/fr`, `/en`)

| # | Section | Object from the domain | Motion / interaction |
|---|---------|------------------------|----------------------|
| — | **Loader** | A thermal strip printing the name, stamped "Approved" | Feeds out in hard steps, stamp slams, the screen tears away upward. ≤ 2.2 s, once per session. |
| 00 | **Hero: the terminal** | A receipt printer | Canvas toy (`components/home/HeroPrinter.tsx`). The receipt prints a dithered version of the portrait, the live date and time, a ticket number, and one line per project on the site with its platforms. The paper is simulated (inextensible, stiff in its own plane), sways on its own, reacts to the cursor's air, and can be grabbed and swung. Pull hard and it tears, flies off, and the next ticket number prints. Left alone, the cutter cuts it after 9 s. |
| 01 | **The statement** (`#about`) | A long strip of thermal paper | Words darken from a ghost tint to ink as they pass the print line, scrubbed by scroll. Proper names develop in thermal red. |
| 02 | **The tickets** (`#work`) | One torn receipt per project | POS-style keys filter by platform (GSAP Flip). Tickets drop in with elastic paper physics. Screenshots print in greyscale on the paper and take color on hover. |
| 03 | **The ledger** (`#ledger`) | A red-ruled account book | Rules draw themselves, entries ink in, and a rubber stamp slams on each row ("Ongoing" in green, "Closed" in red). Certifications are round ink seals with the full name running around the ring. |
| 04 | **The counter** (`#pump`) | A fuel-pump display | Seven-segment odometer wheels roll to their values. Every number is computed from the page's data (`lib/terminal.ts`), never typed in. |
| 05 | **The patch panel** (`#skills`) | A network patch panel | Pinned while the cables patch themselves in, domain by domain. A cable means the technology appears in that project's stack in `projects-data.ts`. Hover a port or a project to trace it. On mobile it becomes an LED matrix. |
| 06 | **The dial code** (`#contact`) | A feature phone with a USSD menu, the way Mobile Money is used in Congo | Working keypad: 1 email, 2 phone, 3 LinkedIn, 4 GitHub, 5 X, 6 résumé. Above it, a ticker tape that speeds up and reverses with scroll velocity. |
| — | **Footer** | The bottom of the receipt | Torn edge, "Thank you for visiting", links itemised with dotted leaders, barcode. |

### Case study (`/[lang]/projects/[id]`): "the itemised receipt"
Back link, ticket number, platforms and store links. Screenshot framed on paper. Overview → Before/After
(problem on ink, solution on paper) → Results on LED windows → Architecture decisions → Features →
Stack itemised like a receipt with a total → "Next ticket".

### Legal (`/[lang]/legal`)
The existing legal hub (tabs, search, table of contents, deletion request). It keeps its logic and has been
restyled with the system's tokens, without the glass cards, glows and blur.

### 404: "Transaction declined"
Any unknown URL under a locale (`app/[lang]/(site)/[...rest]`) renders a declined slip inside the shell,
with the requested URL and a real 404 status.

`/[lang]/post-ideas` (internal, `noindex`) is outside the shell and unchanged.

---

## Design system (summary, details in `DESIGN.md`)

- **Palette**: night ink base `#0e0d0b`; thermal paper `#f2ede2` as the material; accents: thermal red
  `#e2482c` (two-color thermal paper prints red), Mobile Money yellow `#f4c21b`, "approved" green
  `#34b36c`. Tokens live in `app/globals.css`.
- **Motif**: the receipt's serrated tear edge (`.tear-t`, `.tear-b`, `.tear-tb`) plus perforation dots
  (`.perf`). Used on paper sections, tickets, the mobile menu, the loader and the footer.
- **Type**: Big Shoulders (display, uppercase), Instrument Serif *italic* (one accent word per headline),
  IBM Plex Sans (body), IBM Plex Mono (labels: small, uppercase, widely tracked).
- **Texture**: film grain over everything, dot-matrix fields, thermal banding on paper, an LCD for the phone.

## Architecture

- `app/[lang]/layout.tsx`: root layout (fonts, metadata, the inline script that skips the loader on repeat views).
- `app/[lang]/(site)/layout.tsx`: the shell: loader, nav, Lenis smooth scroll, grain, footer.
  On every route change it scrolls to the top (or to the hash target) and refreshes ScrollTrigger.
- Shared building blocks: `components/ui/PageHero.tsx`, `Reveal.tsx` (print / drop / stamp / rise /
  slide), `SectionHeading.tsx`, `Barcode.tsx`, `SevenSeg.tsx`.
- **Copy**: everything visible lives in `app/[lang]/dictionaries/{fr,en}.json`, and project detail in
  `app/[lang]/projects-data.ts`. Both are plain data and ready to move to a CMS. (The brief asked for
  `lib/data.ts`. The site is bilingual and already had this data layer, so I kept it rather than
  duplicate it.) Contact details are in `lib/profile.ts`.
- Logo and icons are derived from `public/favicon_io/android-chrome-512x512.png`: `public/brand/portrait-circle.webp`
  (circle crop), `public/brand/portrait-gray.png` (source of the receipt's dithered print), `app/icon.png`,
  `app/apple-icon.png`.
- Accessibility: `prefers-reduced-motion` turns off Lenis, the grain animation, and every scroll animation,
  and shows the receipt fully printed and still. Canvas and marquee loops pause off-screen and in
  background tabs. The patch panel and keypad are real buttons, and the USSD menu lines are real links.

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
8. **Counter.** "Working since 2021" comes from the earliest job (E-Connect, Oct 2021). The CV says "four years of experience".
9. **`rhopay`** exists in `projects-data.ts` (so `/projects/rhopay` builds) but isn't listed on the home
   page. Should it be listed or removed?
