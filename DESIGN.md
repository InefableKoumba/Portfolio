# Design system: "Le Carnet"

The portfolio uses the design system of Carnet, the outbound email product: flat paper on a desk, written
in one blue pen. Its signature object is the ticket, a paper slip with a perforated stub.

Tokens live in `app/globals.css`. Fonts are loaded in `app/[lang]/layout.tsx`. Shared control styles are in
`components/ui/styles.ts`. Copy lives in `app/[lang]/dictionaries/{en,fr}.json` (same keys in both), project
detail in `app/[lang]/projects-data.ts`, and contact details in `lib/profile.ts`.

> This replaces "Le Terminal", which is kept on the git branch `design/le-terminal`.

## 1. Signature pieces

Each one carries a meaning. Don't use one where its meaning doesn't apply.

| Piece | Looks like | Means here | Where |
|---|---|---|---|
| **Ticket** (`ui/Ticket.tsx`) | Slip with a perforated stub | One thing with one next action, which sits on the stub | Hero slip, projects, 404 |
| **Carbon copy** (`copy` prop) | Flat lavender offset shadow | There is a full page behind this slip | Hero slip, projects |
| **Pink stub** (`tone="pink"`) | Pink stub | Get in touch | Hero slip only |
| **Stamp** (`ui/Stamp.tsx`) | Tilted, double border | A recorded fact | Certifications (green), 404 (red) |

Dialogs and menus also use the offset shadow (`.dialog-shadow`) to lift off the page.
Everything around these pieces stays quiet.

## 2. Never

- Gradients, glows, glass, grain, soft grey card shadows.
- Uppercase or monospace labels, small "eyebrow" headings above titles, numbered section labels.
- One highlighted word in a headline.
- Arrows added to button or link text. Emoji as icons.
- Fade-in on scroll, hover lift, animated counters, smooth-scroll libraries, loaders.
- Rows of separate KPI cards. Use one ruled strip (`grid gap-px bg-line` with `bg-sheet` cells).
- Text under 14px. The only exception is the inside of dense figures (heatmap, Gantt, canvas), at 12px.

## 3. Colour

| Token | Day | Night | Role |
|---|---|---|---|
| `desk` | `#E8EBF4` | `#111216` | Page background |
| `sheet` | `#FFFFFF` | `#181A20` | Surfaces |
| `ink` | `#1B2163` | `#ECEEF2` | Text, icons |
| `subtle` | `#565C8C` | `#A1A6B4` | Secondary text |
| `edge` | `#70769F` | `#656B7D` | Input and control borders |
| `line` | `#D5D9EA` | `#2A2D36` | Dividers |
| `carbon` / `on-carbon` | `#2F35B5` / `#FFFFFF` | `#9CA3FF` / `#111216` | Primary action, links, focus |
| `copy` / `copy-shadow` | `#E1E3FA` / `#C3C7F2` | `#232630` / `#08090C` | Stubs, chips, selection / offset shadow |
| `pink` | `#F8C8DA` | `#4A2538` | Get in touch |
| `canary` | `#FFDD55` | `#463B14` | Attention: notices, local dev mode |
| `meter` | `#FFDD55` | `#FFDD55` | Meter fill |
| `stamp` | `#0B6B4F` | `#5DD4A8` | Certified, positive |
| `red` | `#B42318` | `#F88E86` | Errors, missed, destructive |

Pink, canary, stamp and red are signals, never decoration, and always come with words. Never write raw hex in
a component; add a token.

**Day and night.** Tokens use `light-dark()`. The page follows the device unless `ThemeToggle` stores
`light` or `dark` under the `color-scheme` key in localStorage.

## 4. Type

| Role | Class | Family |
|---|---|---|
| Headlines, names, large figures (22px and up; 20px for panel titles) | `t-display` | Sofia Sans Extra Condensed 800 |
| Body, 16px | default | Atkinson Hyperlegible Next |
| Labels, chips, table heads | `t-label` | Atkinson 700, 14px |
| Metadata | `t-small` | Atkinson 400, 14px |

Sentence case, left aligned, about 65 characters a line. Figures that line up use `tabular-nums`. Monospace is
for code only.

## 5. Shape and layout

- Radii: paper 3px (`rounded-paper`), chip 4px (`rounded-chip`), control 8px (`rounded-control`).
- Column: `wrap` in `ui/styles.ts`, 1120px at most. The venture studio is wider because it is a workspace.
- Sections alternate `desk` and `sheet`. The contact band is solid `carbon`.
- Timelines hang on one dashed, perforated line. Short facts use dotted leaders (`.ledger-dots`).
- Buttons come from `ui/styles.ts`. One primary per view or per ticket.
- Icons: Phosphor, regular weight, paired with text unless universal.

## 6. Motion

Only functional changes (menus, toggles, presses). `prefers-reduced-motion` makes them instant.

## 7. Content honesty

Real content only: no placeholder facts, no invented figures. Open content questions are in `README.md`.

## 8. Checklist for new UI

- [ ] Tokens only, and each signature piece used for its meaning
- [ ] One primary button per view or ticket
- [ ] Copy in both dictionaries, checked in French
- [ ] Day, night and keyboard focus checked
- [ ] 360px and 1280px checked, with no sideways scroll
