# Design system: "Le Terminal"

The portfolio is built from the objects of the work it shows: payment terminals, thermal receipts,
tickets, a ledger, fuel-pump displays, patch panels, USSD menus. Before adding a section, answer
*which object from this world is it?* If the answer is "a card grid", find another object.

Tokens live in `app/globals.css` (`@theme`). Fonts are loaded in `app/[lang]/layout.tsx`.
Copy lives in `app/[lang]/dictionaries/{en,fr}.json` (same keys in both), project detail in
`app/[lang]/projects-data.ts`, and contact details in `lib/profile.ts`.

> This replaces the earlier "minimal CV" system. Its bans on grain, numbered labels and uppercase mono
> labels no longer apply. Its bans on glassmorphism, glows, emoji, fake stats and buzzwords still do.

---

## 1. Color

| Token | Value | Use |
|-------|-------|-----|
| `ink` / `ink-2` / `ink-3` | `#0e0d0b` / `#161410` / `#1f1c17` | Page, raised panels, hardware bodies |
| `line` / `line-strong` | `#2c2924` / `#423d35` | Rules, borders |
| `fg` / `muted` / `subtle` | `#f0ebe1` / `#aaa498` / `#7f796e` | Text on ink |
| `paper` / `paper-2` / `paper-ghost` | `#f2ede2` / `#e6dfd0` / `#d3cab7` | Thermal paper (the material), ledger page, undeveloped text |
| `print` / `print-soft` | `#1b1915` / `#5b564c` | Text on paper |
| `thermal` | `#e2482c` | Thermal red: numbers in labels, "closed"/declined, accents on paper |
| `momo` | `#f4c21b` | Mobile Money yellow: italic accent words, hover fills, LEDs |
| `ok` | `#34b36c` | "Approved" green: ongoing stamps, status LEDs |

Never write raw hex in components; add a token. (Exception: hardware shading inside the canvas and the phone body.)

## 2. Type, four roles

| Role | Class | Family |
|------|-------|--------|
| Display: huge headlines, names, numbers | `.t-display` | Big Shoulders 800, uppercase, `line-height: .86` |
| Accent: **one** word per headline | `.t-em` | Instrument Serif italic, in `momo` (on ink) or `thermal` (on paper) |
| Body | default | IBM Plex Sans |
| Labels, metadata, numbers | `.t-label` | IBM Plex Mono 11px, uppercase, `letter-spacing: .16em` |

Section labels read `02 —— Les tickets`: number in `momo`/`thermal`, a hairline, then the label.
Headlines that animate sit inside an `overflow-hidden` mask with `pt-[0.16em] -mt-[0.16em]` so accents (É, Ê) aren't clipped.

## 3. Motif: the tear edge

The receipt's serrated edge is the recurring brand motif: `.tear-t`, `.tear-b`, `.tear-tb` (tooth size
via `--tooth`), plus `.perf` for perforation lines. Use it on paper surfaces, tickets, the mobile menu,
the loader exit and the footer. Keep it to edges, never as a fill pattern.

## 4. Texture

`.grain` (fixed film grain, in the shell), `.dot-matrix` (LED-board dots), `.paper` (thermal banding),
`.ruled` (ledger lines), `.lcd` (phone screen). No stock photos; project screenshots print in greyscale
on paper and take color on hover.

## 5. Motion

Every section moves differently, and the motion borrows its physics from the object:

| Variant (`components/ui/Reveal.tsx`) | Physics |
|---|---|
| `print` | A print head: clip-reveal top-down in hard `steps()` |
| `drop` | Paper falling on a counter: elastic settle |
| `stamp` | A rubber stamp: comes down large, slams with `back.out` |
| `rise` | Ink settling: headline lines rise out of a mask |
| `slide` | Fed through a slot sideways |

Section-specific motion: thermal word-by-word development (statement), Flip filtering (tickets), ruling +
stamps (ledger), odometer wheels (counter), pinned cable drawing (patch panel), velocity marquee (contact).
Respect `prefers-reduced-motion` everywhere. Pause loops off-screen.

## 6. Layout

- Container `mx-auto max-w-[1440px] px-5 md:px-10`.
- Asymmetric grids (hero `1.25fr / 1fr`, tickets offset and tilted ±0.7°), generous vertical rhythm (`py-20 md:py-28`).
- Buttons: `.sweep` fills from the bottom in `momo` (or `--sweep`) on hover. 3px radius. Nothing pill-shaped.

## 7. Content honesty

Real content only. Numbers on the counter are computed from data (`lib/terminal.ts`). Missing content
gets an honest label, never placeholder facts. Open content questions are listed in `README.md`.

## 8. Checklist for new UI

- [ ] Which object from the domain is it?
- [ ] Tokens only. Copy in both dictionaries.
- [ ] One accent word per headline. Labels in mono uppercase.
- [ ] A motion that belongs to the object, plus a reduced-motion fallback
- [ ] Checked at 390px and 1440px, with no horizontal overflow (`document.documentElement.scrollWidth === innerWidth`)
