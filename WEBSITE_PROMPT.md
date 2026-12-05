# Reusable prompt: award-level website

Copy everything inside the block below into a new conversation and fill in the `{{…}}` fields.
Delete any line that doesn't apply. The notes after the block explain what each part is for.

---

````markdown
Build a new website for **{{ORGANIZATION / BRAND NAME}}**.

## Context
- What they are: {{one or two sentences: what the organization does, for whom, where}}
- Current site / sources of content: {{URL(s), documents, or "none"}}
- Assets I'm providing: {{e.g. public/logo.png, photos, brand colors, fonts — or "none"}}
- Language of the site: {{e.g. French}}. Audience: {{who visits and why}}
- Scope for this round: {{e.g. "homepage only" / "all pages: …"}}
- Stack: Next.js (App Router, latest) with Bun, TypeScript, Tailwind CSS, GSAP + ScrollTrigger, and Lenis for smooth scrolling.
  Before writing code, read the docs bundled with the installed Next.js version (`node_modules/next/dist/docs/`), since APIs change between versions.

## The bar
It should be good enough to win a design award: aesthetic, alive, with animations that mean something.
**No generic AI slop.** Concretely, that rules out:
- purple/blue gradients, glassmorphism cards, floating blobs, emoji icons
- the "hero headline + 3 feature cards + testimonial slider + CTA" template
- stock-photo heroes, generic sans-serif everywhere, centered-everything layouts
- animations that only fade things in

## How to design it (follow this method)

**1. Find the concept in the domain itself.**
Before any layout, list 10–15 real objects, rituals, tools, sounds and vocabulary of this world.
For basketball that meant shot clocks, chalkboard play diagrams, flip-letter scoreboards, hardwood
floors, jerseys, banners hung from the rafters, "time-out", "air ball". Pick the strongest ones and turn
each into a section's central idea. Name the overall concept in two words (e.g. "Le Parquet").
Every section should answer: *what object from this world is this section?*

**2. Build a tight visual system.**
- Palette: one dark or light base, one warm material color from the domain, and at most 3 accents
  taken from the brand or the country/culture. Define them as Tailwind theme tokens.
- One recurring motif built from the brand (e.g. a diagonal flag stripe used as a sash, divider and
  hover fill). It should appear everywhere, in small doses.
- Typography with character, four roles: a condensed or expressive **display** face for huge
  headlines, a **serif italic** for one accent word per headline, a clean **sans** for body text, and a
  **mono** for labels, numbers and metadata (small, uppercase, widely tracked).
- Texture: subtle film grain over everything, plus domain textures drawn in CSS/SVG (wood, paper,
  dot-matrix LEDs, chalk…) instead of stock images.
- Editorial details: numbered section labels ("01 —— Le manifeste"), oversized type, generous space,
  asymmetric grids.

**3. Make one signature interactive moment.**
The hero should be something you can *play with*, not a picture: a small canvas toy/simulation tied
to the domain (we did a playable hoop with physics, a net, scoring and a live shot clock). It must
idle on its own so the page feels alive before anyone touches it.

**4. Give every section a different, meaningful motion.**
Examples to adapt: text that lights up word by word as you scroll, odometer counters for stats, a
section pinned in place where a diagram draws itself, split-flap boards for data, a horizontal
timeline, marquees that react to scroll speed, elements that drop in with physics (bounce or elastic
easing), hover fills in the brand colors, letters you can poke. Motion should borrow its physics from
the domain (bounce for a ball, ink spreading for paper, a flicker for neon…).
- Intro: a short branded loader (≤ 2.5 s) built around the logo, playing once per visit only.
- Respect `prefers-reduced-motion`, and pause canvas loops when they're off-screen.

**5. Content honesty.**
- Use only real content from the sources. Never invent facts, dates, names, quotes, stats or reviews.
- When sources contradict each other, pick the most authoritative one, say which, and list every
  conflict for me at the end (and in the README).
- Placeholder or missing content gets an honest label ("à documenter", "coming soon"), never fake data.
- Forms with no backend must not pretend to work: use a mailto fallback or show a clear notice.
- All copy goes in `lib/data.ts` so it can move to a CMS later.

**6. Architecture.**
- The shell (loader, nav, footer, smooth scroll, grain) lives in the root layout, and internal links
  use client-side navigation. On each route change, scroll to the top and refresh ScrollTrigger.
- Shared building blocks: a page hero, a scroll-reveal wrapper, a section heading.
- A nav with an active-page state, a mobile full-screen menu, and a themed 404 page.
- A circle-cropped or optimized logo derived from the provided file, plus favicon and app icon.

**7. Verify like a reviewer.**
Don't stop at "it compiles". Run lint, type checks and a production build. Then open every page in a
headless browser at desktop (1440×900) and mobile (390×844) sizes. Scroll through each page taking
screenshots, look at them, and fix what's wrong: overlaps, clipped text, orphaned punctuation,
animations stuck in their hidden state, console errors. Test the interactive parts for real
(drag, click, filter, navigate). Iterate until the screenshots look intentional.

## Deliverable
- The working project, plus a README listing the pages/sections, the concept behind each one, and
  any content questions for the client.
- At the end, tell me briefly: the concept, what each section does, what isn't working yet or still
  needs real content, and anything you had to decide on my behalf.
````

---

## Why each part is there

- **"Find the concept in the domain itself"** is the step that matters most. The site felt original
  because every section was a real object from basketball, not a generic layout with basketball
  photos. The same method works for any field:
  - *Restaurant:* the menu card, the ticket rail in the kitchen, mise en place, a reservation book.
  - *Law firm:* case files, index tabs, wax seals, margin annotations.
  - *Record label:* vinyl grooves, liner notes, a mixing desk, a tracklist.
  - *Architecture studio:* blueprints, section drawings, a scale bar, a material sample board.
  - *Bank or fintech:* a ledger, a receipt printer, a ticker tape, a vault dial.
- **The "no slop" list** gives the model concrete things to avoid. "Make it unique" alone isn't enough.
- **The signature interactive moment** is what people remember and share. Ask for one, not five.
- **Content honesty** keeps the result usable: a beautiful site full of invented facts can't go live.
- **Verify like a reviewer** is where most of the polish happens. Screenshot review caught real bugs
  here: hidden headlines, overlapping map labels, a loader replaying, a badge covering a hoop.

## Tips for using it
- Give real material (a URL, documents, a logo). The concept gets better as the input gets more specific.
- Start with "homepage only", react to it, then ask for the other pages in a second round, as we did.
- If something feels generic, ask: "Which object from this world could replace this section?"
- Swap the stack line if you need something else, but keep GSAP + Lenis (or an equivalent) for the motion.
