# Design system

The portfolio should read like a well-set CV or a printed dossier, not a landing-page template.
The content is the design: real projects, real dates, real stack. Everything else gets out of the way.

Tokens live in `app/globals.css` (`@theme`). Fonts are loaded in `app/[lang]/layout.tsx`.
Contact details and links live in `lib/profile.ts`. All visible copy lives in `app/[lang]/dictionaries/{en,fr}.json`.

---

## 1. Principles

1. **Content first.** Every element must answer a question a recruiter or client has: what did you build, for whom, with what, and how do I reach you? If it doesn't, delete it.
2. **Rules, not boxes.** Structure comes from hairline rules (`border-line`) and alignment. No cards, no glass, no shadows.
3. **One accent, used rarely.** `accent` marks interaction (hover, focus, selection). It is never decoration.
4. **Quiet motion.** Colour and opacity transitions of 150–200 ms. No scroll reveals, parallax, glows, or progress bars.
5. **Say it once.** A fact (a certification, an email, a link) appears in exactly one place on a page.

### Banned (these patterns make a site look AI-generated)

- Numbered eyebrow labels (`01 / SELECTED ARCHITECTURE`), uppercase mono tracking-widest labels
- Glassmorphism, `backdrop-blur` cards, grain/noise overlays, radial "spotlight" gradients, glows
- Fake browser chrome (traffic-light dots, `project.prod` title bars)
- Status dots, "verified" badges, coordinates, live indicators
- Vanity stats ("10+ shipped systems", "4+ years"); put the evidence in projects and experience instead
- Gray italic word in the middle of a headline ("Building software with *architectural* clarity")
- Buzzwords: architect, robust, enterprise-grade, seamless, cutting-edge, rare triad, high-availability
- Emoji flags, icon-per-heading, more than one icon library per element type
- Hard-coded strings in components (everything goes through the dictionaries)

---

## 2. Color

Dark, warm neutral. Not pure black, not blue-gray.

| Token          | Value     | Use                                                     |
| -------------- | --------- | ------------------------------------------------------- |
| `bg`           | `#0f0f0e` | Page background                                         |
| `surface`      | `#171715` | Image placeholders only                                 |
| `line`         | `#2a2a27` | Rules, borders, dividers                                |
| `line-strong`  | `#3d3d38` | Secondary-button border, link underlines                |
| `fg`           | `#ecebe6` | Headings, primary text, primary-button background       |
| `muted`        | `#a6a59e` | Body copy, descriptions                                 |
| `subtle`       | `#7a7972` | Metadata: dates, platforms, stack, labels               |
| `accent`       | `#e3a857` | Hover, focus ring, text selection. Never a fill area.   |
| `paper`        | `#d6d1c7` | Portrait backdrop only                                  |

Tailwind classes: `bg-bg`, `text-fg`, `text-muted`, `text-subtle`, `border-line`, `hover:text-accent`, `bg-paper`, …
Never write raw hex values or `white/[0.08]`-style opacities in components. Add a token if one is truly missing.

Contrast: `fg`, `muted` and `subtle` all pass WCAG AA on `bg` for their intended sizes. Do not put `subtle` text below 13 px.

---

## 3. Typography

Three families, each with one job.

| Family            | Token        | Job                                                         |
| ----------------- | ------------ | ----------------------------------------------------------- |
| Newsreader        | `font-serif` | Name, section titles, project names, large numbers          |
| IBM Plex Sans     | `font-sans`  | Everything you read: body, nav, buttons (default)           |
| IBM Plex Mono     | `font-mono`  | Metadata only: dates, platforms, stack lists, row labels    |

### Scale

| Role                   | Classes                                                                 |
| ---------------------- | ----------------------------------------------------------------------- |
| Display (hero name)    | `font-serif text-[clamp(48px,8vw,88px)] leading-[0.95] tracking-[-0.02em]` |
| Page title (case study)| `font-serif text-[clamp(40px,6vw,64px)] leading-[1.02]`                 |
| Contact headline       | `font-serif text-[clamp(32px,4.5vw,48px)] leading-[1.1]`                |
| Section title          | `font-serif text-[28px] leading-tight`                                  |
| Item title             | `font-serif text-2xl` (projects) · `font-serif text-xl` (skill groups)  |
| Lead paragraph         | `text-lg leading-relaxed`                                               |
| Body                   | `text-[15px] leading-relaxed`                                           |
| Metadata               | `font-mono text-[13px] text-subtle`                                     |

Rules:
- Sentence case everywhere. No `uppercase`, no letter-spacing on mono.
- Serif weight stays at regular (400). Emphasis in sans uses `font-medium` (500), never bold.
- Italic serif is allowed once: the role line under the name.
- Paragraphs max out at ~680 px (`max-w-[640px]`–`max-w-[680px]`).
- Lists of technologies are plain text joined with ` · `, not chips.

---

## 4. Layout

- **Container:** `mx-auto max-w-[1120px] px-6 md:px-10`
- **Section:** use `components/ui/Section.tsx`. It draws a top rule and a two-column "ledger" grid: title in a 200 px left column, content on the right (`md:grid-cols-[200px_1fr] md:gap-16`), stacked on mobile. Vertical rhythm: `py-20 md:py-28`.
- **Ledger rows** (experience, stack, contact details): `grid sm:grid-cols-[180px_1fr] sm:gap-8 py-4 border-b border-line`, with the label in mono `subtle` on the left.
- **Spacing steps:** 4 · 8 · 12 · 16 · 20 · 24 · 40 · 56 · 64 px (Tailwind `1 2 3 4 5 6 10 14 16`). Bigger gaps between groups than within them.
- **Radius:** `rounded-[6px]` for images and buttons. Nothing is pill-shaped or more rounded.
- Fixed header height is 64 px; `scroll-padding-top` handles anchor offsets.

Page order (home): Hero → Work → About → Skills → Contact. Work comes first because it is the strongest evidence.

---

## 5. Components

### Buttons — `components/ui/Button.tsx`
- `primary`: `bg-fg text-bg`, hover `bg-accent`. One per view.
- `secondary`: `border border-line-strong text-fg`, hover `border-fg`.
- Height 44 px, `px-5`, 15 px medium, sentence case. External links get an `ArrowUpRight` icon.

### Links
- Inline in text: `.text-link` (underlined with `line-strong`, accent on hover).
- Navigation / action links: `text-muted hover:text-fg` or `text-fg hover:text-accent`.
- "Read more" style links end with `ArrowRight`; external ones with `ArrowUpRight`. No other link icons.

### Project card (Work)
Image (16:10, `border-line`, `bg-surface`) → platforms (mono) → name (serif) → one-sentence description (muted) → 3–4 key technologies (mono) → "Read case study →" and "Visit ↗". No tags, no metrics, no badges on cards; those belong in the case study.

### Case study page
Header (platforms, name, tagline, outbound links) → hero image → ledger blocks in this order: Overview, Problem, Solution, Results, Architecture decisions, Features, Stack. A block with no data is not rendered.

### Images
- Screenshots: `object-cover object-top`, never scaled on hover (opacity 0.9 at most).
- Portrait: on `bg-paper`, aspect 4:5. It is a transparent cutout; never place it directly on `bg`.

### Icons
`lucide-react` only, at `w-4 h-4` (or `w-5 h-5` for the menu toggle). Used for direction (arrows) and menu open/close, nothing else. `react-icons` is not used on the public pages.

---

## 6. Content & voice

- First person, plain and specific: "I built the payment service in NestJS" beats "Architecting robust payment orchestration".
- Lead with what the product does and for whom; tech stack comes after.
- Numbers only when they're measured and attributable (they live in the case study's *Results* block).
- Both locales must carry the same keys. Add a key to `en.json` and `fr.json` together: `Dictionary` is the union of both files, so a key used in a component but missing from one locale fails type-checking.

---

## 7. Accessibility

- Visible focus: global `:focus-visible` uses a 2 px accent outline. Do not remove it.
- Decorative images get `alt=""`; a duplicate image link next to a text link gets `aria-hidden` and `tabIndex={-1}`.
- `prefers-reduced-motion` disables smooth scrolling and transitions.
- Every icon-only control has an `aria-label`.

---

## 8. Checklist for any new UI

- [ ] Uses tokens, no raw hex / white-opacity classes
- [ ] Copy comes from both dictionaries
- [ ] No uppercase labels, badges, glows, shadows, or blur
- [ ] Structure made with rules and alignment, not boxes
- [ ] Nothing repeated elsewhere on the page
- [ ] Accent used only for interaction
- [ ] Checked at 390 px and 1440 px
