# Learning Plan Tracker — Build Spec

> **For the AI agent building this:** this file is the complete spec. Build a progress tracker for a 20-month study plan as a new section of an existing **Next.js** portfolio. The full plan data is in [Section 9](#9-plan-data-source-of-truth). Use it as-is, don't invent content. If something here conflicts with the existing codebase's conventions (styling, folder layout, components), follow the codebase and keep the behaviour described here.

---

## 1. Goal

The owner is following a 20-month plan (Jan 4, 2027 → Aug 13, 2028) to become a deep systems & infrastructure engineer. The tracker must let them:

1. See **where they are right now**: current week, current block, today's session.
2. **Log each study day**: full day, minimum day, missed, or rest.
3. **Tick off** books, projects and "done when" checks for each block.
4. See whether they are **ahead or behind schedule**, and by how many weeks.
5. **Shift the remaining schedule** when they fall behind, without cramming.
6. Show visitors a **public, read-only view** of the plan and progress as a portfolio piece.

---

## 2. Tech assumptions

- Next.js **App Router**, **TypeScript**, the existing styling system of the portfolio (Tailwind if present).
- No new heavy dependencies unless the codebase already uses them. A date library (`date-fns`) is acceptable.
- **All dates are local calendar dates** (`YYYY-MM-DD` strings). Never parse them with `new Date('2027-01-04')` (that's UTC and shifts a day in some timezones). Parse as local dates or use `date-fns` `parseISO` + local formatting. The owner's timezone is **Africa/Brazzaville (UTC+1)**.
- Weeks run **Monday → Sunday**. Week 1 starts **Monday 2027-01-04**. Week *n* starts on `2027-01-04 + 7·(n−1)` days.

---

## 3. Routes

Put everything under one route group, e.g. `/plan` (adapt to the portfolio's structure).

| Route | Purpose |
| --- | --- |
| `/plan` | Dashboard: today, current block, overall progress, schedule slip, heatmap preview |
| `/plan/calendar` | Full calendar / heatmap of all 84 weeks (588 days) |
| `/plan/blocks` | List of all 22 entries (study blocks + rest weeks) as a timeline |
| `/plan/blocks/[id]` | One block: reading, projects, checklists, notes, dates, status |
| `/plan/about` | The plan's rationale, daily rhythm, rules, electives (static, from Section 9) |

Owner-only editing happens inline on these same pages when signed in (see Section 6).

---

## 4. Features

### 4.1 Dashboard (`/plan`)
- **Today card**: date, week number (e.g. "Week 17 of 84"), current block title, and today's suggested sessions from the daily rhythm (Mon–Sat). On Sunday show "Day off". During a rest week show "Rest week — finish, write up, review".
- **Quick log buttons** (owner only): `Full day (5h)`, `Minimum day (2h)`, `Missed`, `Rest`. Optional hours field and a one-line note. One log entry per date; re-clicking overwrites it.
- **Overall progress bar**: % of checklist items done across all study blocks.
- **Schedule status badge**: "On track", "X weeks behind" or "X weeks ahead" (see 5.2).
- **Current block progress**: checklist completion for the active block, days remaining.
- **Streak + this week's hours**: consecutive logged study days (Sundays and rest weeks don't break streaks); hours this week vs. the 30-hour target.
- **Next up**: the next block's title and planned start date.

### 4.2 Calendar (`/plan/calendar`)
- GitHub-style **heatmap**: one column per week (84 columns), 7 rows (Mon–Sun), or a month-grid view toggle.
- Cell colours: full day (strong), minimum day (medium), missed (warning colour), rest/Sunday (muted), future (empty outline), today (ring).
- Tinted **background bands** behind each block's date range with the block title on hover. Rest weeks visually distinct.
- Hover/tap a day → tooltip with the date, block, status, hours, note. Owner can click to edit the log.
- Legend + month labels along the top.

### 4.3 Block list (`/plan/blocks`)
- Vertical timeline of all entries in order: week range, planned dates, adjusted dates (if shifted), title, status chip (`Not started`, `In progress`, `Done`, `Skipped`), progress bar.
- A compact **Gantt-style bar chart** of all study blocks across Jan 2027 → Aug 2028 (planned bars; adjusted bars overlaid if different).

### 4.4 Block detail (`/plan/blocks/[id]`)
- Title, week range, planned vs. adjusted dates, status (owner can change).
- **Reading** checklist (main + light reading), **Projects** checklist, **Done when** checklist. Each item can be ticked with a completion date recorded automatically.
- **Project links**: owner can attach a GitHub URL (and optional write-up URL) per project. Shown publicly. This is a portfolio piece.
- **Notes**: markdown notes per block (owner-only edit; public by default, with a "private" toggle per note).
- **Block review** (end-of-block, rule 5): three text fields: *What did I finish? What slipped? What changes next?*

### 4.5 Reschedule (owner only)
- A "**Push schedule back**" action: shift all **not-yet-started** blocks (and their rest weeks) later by N weeks (1–8). Completed and in-progress blocks keep their dates; the in-progress block's end date also shifts.
- Never compress blocks. Rule 1 of the plan: push back, never squeeze two blocks into one.
- Store this as a list of shift events (`{ appliedOn, weeks, reason }`) so adjusted dates are computed, not overwritten. Allow undo of the last shift.

### 4.6 About page (`/plan/about`)
Render the static content from Section 9: summary, changes from the original roadmap, daily rhythm, rules, electives.

---

## 5. Logic

### 5.1 Computed dates
```
plannedStart(block) = WEEK1_START + 7 * (block.weekStart - 1) days
plannedEnd(block)   = WEEK1_START + 7 * block.weekEnd - 1 days   // Sunday
totalShiftWeeks     = sum of shift events
adjustedStart/End   = planned + 7 * shiftWeeksApplyingTo(block)
```
A shift applies to every block whose status was `Not started` when the shift was applied, plus the end date of the block that was `In progress`.

### 5.2 Schedule status
- **Expected position** = the block whose *adjusted* range contains today.
- **Actual position** = the earliest study block whose status is not `Done`.
- `slipWeeks = weeks between actual block's adjustedStart and the expected block's adjustedStart` (0 if same block).
- If the actual block's checklist is < 50% done and less than 25% of its time is left, show a soft warning: "Consider pushing the schedule back."
- Before Jan 4, 2027 show a countdown: "Starts in N days."
- After Aug 13, 2028 (adjusted) show "Core plan complete → Electives".

### 5.3 Progress
- Block progress = ticked items / total items across reading + projects + doneWhen.
- Overall progress = ticked / total across all study blocks (rest weeks excluded).
- Hours: full day = 5h, minimum day = 2h, unless the owner enters a custom number.

---

## 6. Data, persistence and access

The portfolio is public, so **visitors can read but only the owner can write**.

- **Plan content** (Section 9) is static and lives in the repo, e.g. `src/data/plan.ts`, typed.
- **Progress** (day logs, checked items, statuses, notes, links, reviews, shifts) lives in a small persistent store. Use whatever the portfolio already has; if nothing, use a hosted key-value or Postgres store reachable from Next.js server actions / route handlers. Keep storage behind one interface so it can be swapped:

```ts
interface ProgressStore {
  get(): Promise<Progress>;
  setDayLog(date: string, log: DayLog | null): Promise<void>;
  setItemDone(itemId: string, done: boolean): Promise<void>;
  setBlockStatus(blockId: string, status: BlockStatus): Promise<void>;
  setBlockNote(blockId: string, note: Note): Promise<void>;
  setProjectLink(itemId: string, links: ProjectLinks): Promise<void>;
  setBlockReview(blockId: string, review: BlockReview): Promise<void>;
  addShift(shift: Shift): Promise<void>;
  undoLastShift(): Promise<void>;
}
```

- **Auth**: simple owner-only gate is enough. A passphrase in an env var (`PLAN_OWNER_SECRET`), checked by a server action that sets an httpOnly, secure, signed cookie. All mutations are server actions that verify the cookie. No client-side secret. Use the portfolio's existing auth instead if it has one.
- **Export/backup**: owner can download all progress as JSON and re-import it.
- Private notes must never be sent to non-owner clients.

### Types
```ts
type BlockStatus = 'not_started' | 'in_progress' | 'done' | 'skipped';
type DayStatus = 'full' | 'minimum' | 'missed' | 'rest';

interface DayLog { status: DayStatus; hours?: number; note?: string }
interface Note { markdown: string; private: boolean; updatedAt: string }
interface ProjectLinks { repo?: string; writeup?: string }
interface BlockReview { finished: string; slipped: string; changes: string; writtenOn: string }
interface Shift { appliedOn: string; weeks: number; reason?: string }

interface Progress {
  dayLogs: Record<string, DayLog>;            // key: 'YYYY-MM-DD'
  doneItems: Record<string, string>;          // itemId -> completion date
  blockStatus: Record<string, BlockStatus>;
  blockNotes: Record<string, Note>;
  projectLinks: Record<string, ProjectLinks>; // itemId -> links
  reviews: Record<string, BlockReview>;
  shifts: Shift[];
}
```

Item IDs: `${blockId}.reading.${i}`, `${blockId}.project.${i}`, `${blockId}.done.${i}`. Generate them from the data. Don't hand-write them.

---

## 7. UI and design

- Match the portfolio's existing look (fonts, colours, dark mode).
- Mobile-first: the owner will log days from a phone. The quick-log buttons must be thumb-reachable on the dashboard.
- Accessible: keyboard navigation, visible focus, colour is never the only signal (heatmap cells get `aria-label`s like "Tue 12 Jan 2027: full day, 5 h").
- Public view hides all edit controls and shows no empty "log" UI.
- Keep it fast: plan data is static, so render it on the server; fetch progress on the server for the public view.

---

## 8. Acceptance criteria

- [ ] Week 1 = Mon 2027-01-04 → Sun 2027-01-10; week 84 ends Sun 2028-08-13. All 22 entries' dates match Section 9.
- [ ] Dates render correctly in UTC+1 and UTC−8 (no off-by-one).
- [ ] Owner can log a day, tick an item, change a block status, write notes, add a project link and a review; all persist across reloads and devices.
- [ ] A signed-out visitor can see everything public but cannot mutate anything (server actions reject unauthenticated calls).
- [ ] Pushing the schedule back by 2 weeks moves all not-started blocks and the current block's end date by 14 days; completed blocks don't move; undo restores them.
- [ ] Schedule status correctly shows on track / behind / ahead / countdown / complete.
- [ ] Heatmap shows all 588 days, highlights today, distinguishes Sundays and rest weeks.
- [ ] Progress export downloads valid JSON; import restores it.
- [ ] Works on a 375px-wide screen.

---

## 9. Plan data (source of truth)

### 9.1 Summary

A 20-month plan, **January 4, 2027 → August 13, 2028**, covering nearly all of the original roadmap ("Complete Roadmap to Becoming a Deep, High-Level Systems & Infrastructure Engineer"), followed by electives. **5 hours a day, 6 days a week (Mon–Sat), Sunday fully off**, about 30 hours a week, about 2,300 hours in total.

### 9.2 Changes from the original roadmap

| Change | Why |
| --- | --- |
| Probability and queueing moved ahead of distributed systems | Tail latency, capacity planning and load testing depend on them. Calculus 1 comes just before probability, which needs integrals. |
| Calculus 3 and differential equations moved to electives | They rarely come up in infra work outside ML infra, simulation and control systems. |
| *Clean Code* replaced by Ousterhout, *A Philosophy of Software Design* | Ousterhout focuses on module depth and complexity, which suits systems design. Much of *Clean Code*'s advice is now disputed. |
| CLRS used as a reference, Skiena as the main algorithms text | Skiena reads faster. Use CLRS for proofs and the chapters each project needs. |
| C (King + K&R) and Nand2Tetris come before CS:APP | CS:APP and OSTEP assume you can read and write C; Nand2Tetris Part 1 gives you a graded hardware-from-gates project. |
| Rosen replaced by MIT *Mathematics for Computer Science* | More rigorous, written for CS students, and covers discrete probability. |
| TUN/TAP replaced by Stanford CS144 labs, and *Crafting Interpreters* replaces SICP | Graded specs and tests for a real TCP implementation and a bytecode VM with GC; SICP moves to electives. |
| Trappe & Washington replaced by *Serious Cryptography* + Cryptopals | Practical cryptography and hands-on attacks instead of math-heavy theory. |
| The LSM engine and the replicated KV store are one project | Build the storage engine once, then add Raft on top via MIT 6.5840 labs. |
| Leadership books read along the way | They're light reading and most useful while still working. |
| Added Kerrisk (*TLPI*), Drepper's memory paper, Beej's Guide, CMU 15-445, foundational papers, Gossip Glomers, TLA+/Jepsen, Google *SRE*, and *Systems Performance* | Fills the Linux systems, databases, distributed verification, and operations gaps with hands-on labs and primary sources. |

### 9.3 Daily rhythm (Mon–Sat)

| Block | Length | What you do |
| --- | --- | --- |
| Deep reading | 2 h | Read the main text with a notebook open. 10-minute break after 50 minutes. |
| Exercises | 30 min | 2–3 problems from the chapter just read, or one proof. |
| Build | 2 h | Work on the current project. Commit to Git when finished. |
| Review | 30 min | Short summary of what you learned today, plus a few pages of the light-reading book. |

- **Saturday option**: one long build day instead (4 h build, 1 h review) when a project needs unbroken time.
- **Minimum day**: when a day goes badly, do 2 hours (either the reading or the build) and stop.
- **Rest week**: after each block of 9–13 weeks, a week with no new material: finish the project, write it up, review.
- **Sunday**: off.

### 9.4 Blocks (machine-readable)

Phases: `foundations` (Jan–Jul 2027), `machine` (Jul–Dec 2027), `distributed` (Jan–Aug 2028).

```json
{
  "week1Start": "2027-01-04",
  "totalWeeks": 84,
  "phases": [
    { "id": "foundations", "title": "Math, foundations and algorithms", "range": "January–July 2027", "goal": "By July 11, 2027 you can write C, reason with proofs, and implement classic algorithms and a regex engine from scratch." },
    { "id": "machine", "title": "The machine, the network and performance", "range": "July–December 2027", "goal": "By January 2, 2028 you understand what your code becomes on the CPU, how the OS runs it, and how to predict a server's latency under load. This is the heaviest stretch of the plan." },
    { "id": "distributed", "title": "Data systems, distributed engines and staff-level work", "range": "January–August 2028", "goal": "By August 13, 2028 you have built a replicated, fault-tolerant KV store, an interpreter with a garbage collector, and an encrypted P2P protocol, and written a staff-level design document." }
  ],
  "blocks": [
    {
      "id": "math", "phase": "foundations", "type": "study",
      "weekStart": 1, "weekEnd": 3, "start": "2027-01-04", "end": "2027-01-24",
      "title": "Math refresh",
      "reading": [
        "Gelfand & Shen — Algebra",
        "Gelfand, Glagoleva & Shnol — Functions and Graphs",
        "OpenStax — Precalculus (functions, exponents and logarithms, trigonometry)"
      ],
      "lightReading": ["Thomas & Hunt — The Pragmatic Programmer (20th Anniversary Ed.)"],
      "projects": [
        "Asymptote engine: 10 rational functions analyzed and sketched by hand (vertical, horizontal, oblique asymptotes)",
        "First-principles proof log: logarithmic identities and trigonometric coordinate rotations"
      ],
      "doneWhen": [
        "Hand analysis of all 10 functions matches a plotted check",
        "Proof log is complete"
      ]
    },
    {
      "id": "foundations", "phase": "foundations", "type": "study",
      "weekStart": 4, "weekEnd": 8, "start": "2027-01-25", "end": "2027-02-28",
      "title": "C, Nand2Tetris and parser",
      "reading": [
        "King — C Programming: A Modern Approach (main text)",
        "Kernighan & Ritchie — The C Programming Language (second pass)",
        "Nisan & Schocken — The Elements of Computing Systems (Nand2Tetris, Part 1)"
      ],
      "lightReading": [
        "Ousterhout — A Philosophy of Software Design",
        "Petzold — Code: The Hidden Language of Computer Hardware and Software (2nd ed.)"
      ],
      "projects": [
        "Expression parser & evaluator in a typed language, no libraries (tokenizer, AST, tree optimization)",
        "Nand2Tetris Part 1 projects (logic gates, ALU, RAM, Hack CPU, assembler)"
      ],
      "doneWhen": [
        "Parser handles nested functions with correct precedence and has tests",
        "Nand2Tetris Part 1 hardware simulator tests pass and the Hack CPU runs assembled programs"
      ]
    },
    {
      "id": "discrete", "phase": "foundations", "type": "study",
      "weekStart": 9, "weekEnd": 13, "start": "2027-03-01", "end": "2027-04-04",
      "title": "Discrete math and proofs",
      "reading": ["Lehman, Leighton & Meyer — Mathematics for Computer Science (MIT, free): logic, proofs, induction, counting, relations, graphs, discrete probability"],
      "lightReading": [],
      "projects": ["Mathematical proof portfolio: 20 core theorems (e.g. Euclid's algorithm correctness via induction, Handshaking Lemma)"],
      "doneWhen": ["Every proof checked against the book's solution or by a reviewer"]
    },
    { "id": "rest-1", "phase": "foundations", "type": "rest", "weekStart": 14, "weekEnd": 14, "start": "2027-04-05", "end": "2027-04-11", "title": "Rest week" },
    {
      "id": "algorithms", "phase": "foundations", "type": "study",
      "weekStart": 15, "weekEnd": 20, "start": "2027-04-12", "end": "2027-05-23",
      "title": "Algorithms and graph database",
      "reading": [
        "Skiena — The Algorithm Design Manual",
        "Cormen et al. — Introduction to Algorithms (CLRS): heaps, hashing, trees, graphs, DP (reference)"
      ],
      "lightReading": [],
      "projects": ["In-memory graph database: custom hash map, adjacency lists, priority heap; BFS, Dijkstra, Tarjan's SCC"],
      "doneWhen": ["Results match a reference library on random graphs with 100k+ edges"]
    },
    {
      "id": "regex", "phase": "foundations", "type": "study",
      "weekStart": 21, "weekEnd": 22, "start": "2027-05-24", "end": "2027-06-06",
      "title": "Automata and regex engine",
      "reading": ["Sipser — Introduction to the Theory of Computation, chapter 1 (regular languages)"],
      "lightReading": [],
      "projects": ["Regex engine: NFA via Thompson's construction, converted to a DFA by subset construction"],
      "doneWhen": ["Passes 50+ pattern tests"]
    },
    {
      "id": "calculus", "phase": "foundations", "type": "study",
      "weekStart": 23, "weekEnd": 26, "start": "2027-06-07", "end": "2027-07-04",
      "title": "Calculus and symbolic differentiation",
      "reading": [
        "OpenStax — Calculus Volume 1",
        "OpenStax — Calculus Volume 2 (integration and series chapters)"
      ],
      "lightReading": [],
      "projects": [
        "Symbolic differentiation engine (extends the expression parser; product, quotient, chain rules)",
        "Numerical integration toolkit (Riemann sums, trapezoidal rule, Simpson's rule)"
      ],
      "doneWhen": [
        "Derivatives match a CAS on 30 test functions",
        "Integrals reach a target error"
      ]
    },
    { "id": "rest-2", "phase": "foundations", "type": "rest", "weekStart": 27, "weekEnd": 27, "start": "2027-07-05", "end": "2027-07-11", "title": "Rest week" },
    {
      "id": "csapp", "phase": "machine", "type": "study",
      "weekStart": 28, "weekEnd": 36, "start": "2027-07-12", "end": "2027-09-12",
      "title": "CS:APP, labs and Unix shell",
      "reading": [
        "Bryant & O'Hallaron — Computer Systems: A Programmer's Perspective (cover to cover)",
        "Kerrisk — The Linux Programming Interface (processes, signals, pipes, IPC)",
        "Drepper — \"What Every Programmer Should Know About Memory\" (free)"
      ],
      "lightReading": [],
      "projects": [
        "CS:APP labs: Data Lab, Bomb Lab, Cache Lab, Malloc Lab",
        "Custom Unix shell in C (parsing, fork/exec, pipes, redirection, background jobs &, signals)"
      ],
      "doneWhen": [
        "All labs pass their autograders",
        "Shell runs `cat f | grep x | wc -l > out &`",
        "Ctrl-C and Ctrl-Z behave correctly in the shell"
      ]
    },
    {
      "id": "ostep", "phase": "machine", "type": "study",
      "weekStart": 37, "weekEnd": 40, "start": "2027-09-13", "end": "2027-10-10",
      "title": "Operating systems and concurrency",
      "reading": ["Arpaci-Dusseau — Operating Systems: Three Easy Pieces (OSTEP)"],
      "lightReading": ["Brooks — The Mythical Man-Month"],
      "projects": [
        "Thread pool and concurrent hash map in C",
        "One xv6 kernel project from OSTEP"
      ],
      "doneWhen": [
        "Runs clean under ThreadSanitizer",
        "xv6 change boots and passes its tests"
      ]
    },
    { "id": "rest-3", "phase": "machine", "type": "rest", "weekStart": 41, "weekEnd": 41, "start": "2027-10-11", "end": "2027-10-17", "title": "Rest week" },
    {
      "id": "networking", "phase": "machine", "type": "study",
      "weekStart": 42, "weekEnd": 47, "start": "2027-10-18", "end": "2027-11-28",
      "title": "Networking, epoll server, CS144 TCP",
      "reading": [
        "Kurose & Ross — Computer Networking: A Top-Down Approach, chapters 1–6 plus the TLS sections",
        "Beej's Guide to Network Programming (free)",
        "Kerrisk — The Linux Programming Interface (sockets, epoll)"
      ],
      "lightReading": [],
      "projects": [
        "High-performance async TCP server on raw epoll (C or Rust), binary payloads, async routing, no thread per connection",
        "Stanford CS144 labs: implement TCP from scratch (byte stream, reassembler, receiver, sender, network interface)"
      ],
      "doneWhen": [
        "Server holds 10,000+ idle connections",
        "CS144 TCP lab test suite passes"
      ]
    },
    {
      "id": "probability", "phase": "machine", "type": "study",
      "weekStart": 48, "weekEnd": 51, "start": "2027-11-29", "end": "2027-12-26",
      "title": "Probability and queueing",
      "reading": [
        "Blitzstein & Hwang — Introduction to Probability (core chapters)",
        "Harchol-Balter — Performance Modeling and Design of Computer Systems (queueing chapters)"
      ],
      "lightReading": ["Gregg — Systems Performance"],
      "projects": ["Load-test the TCP server; compare predicted p50/p99 latency (queueing model) with measured"],
      "doneWhen": ["2-page write-up of predicted vs. measured latency, explaining where the model breaks down"]
    },
    { "id": "rest-4", "phase": "machine", "type": "rest", "weekStart": 52, "weekEnd": 52, "start": "2027-12-27", "end": "2028-01-02", "title": "Rest week" },
    {
      "id": "data-systems", "phase": "distributed", "type": "study",
      "weekStart": 53, "weekEnd": 61, "start": "2028-01-03", "end": "2028-03-05",
      "title": "DDIA, LSM engine and ledger",
      "reading": [
        "Kleppmann — Designing Data-Intensive Applications",
        "Nygard — Release It!",
        "CMU 15-445 (Database Systems, Andy Pavlo) lectures",
        "Foundational papers: GFS, MapReduce, Bigtable, Dynamo, Spanner"
      ],
      "lightReading": [],
      "projects": [
        "Persistent LSM storage engine (WAL, memtable, SSTables, Bloom filters, background compaction) + CMU 15-445 storage-engine labs",
        "Idempotent distributed ledger & payment engine (event sourcing, idempotency keys, chaos-testing scripts)"
      ],
      "doneWhen": [
        "Engine survives `kill -9` mid-write",
        "Ledger balances stay correct after 10,000 chaos runs"
      ]
    },
    { "id": "rest-5", "phase": "distributed", "type": "rest", "weekStart": 62, "weekEnd": 62, "start": "2028-03-06", "end": "2028-03-12", "title": "Rest week" },
    {
      "id": "raft", "phase": "distributed", "type": "study",
      "weekStart": 63, "weekEnd": 69, "start": "2028-03-13", "end": "2028-04-30",
      "title": "Raft and replicated KV store",
      "reading": [
        "Ongaro & Ousterhout — the Raft paper",
        "Petrov — Database Internals",
        "MIT 6.5840 (Distributed Systems) lectures",
        "Jepsen analyses (how real databases fail)"
      ],
      "lightReading": [],
      "projects": [
        "MIT 6.5840 labs: Raft in Go or Rust + 3-node replicated KV store built on the LSM engine",
        "TLA+ specification for Raft",
        "Fly.io Gossip Glomers distributed systems challenges"
      ],
      "doneWhen": [
        "Passes MIT 6.5840 tests and 1,000+ randomized partition and crash runs",
        "Client histories pass a linearizability checker (e.g. Porcupine)",
        "TLA+ spec model-checks Raft safety properties"
      ]
    },
    {
      "id": "sicp", "phase": "distributed", "type": "study",
      "weekStart": 70, "weekEnd": 75, "start": "2028-05-01", "end": "2028-06-11",
      "title": "Crafting Interpreters and bytecode VM",
      "reading": ["Nystrom — Crafting Interpreters (free)"],
      "lightReading": [],
      "projects": ["Bytecode VM and interpreter: lexical scope, closures, first-class functions, garbage collector"],
      "doneWhen": [
        "Passes the Lox test suite",
        "Memory stays flat on long runs under GC"
      ]
    },
    { "id": "rest-6", "phase": "distributed", "type": "rest", "weekStart": 76, "weekEnd": 76, "start": "2028-06-12", "end": "2028-06-18", "title": "Rest week" },
    {
      "id": "crypto", "phase": "distributed", "type": "study",
      "weekStart": 77, "weekEnd": 80, "start": "2028-06-19", "end": "2028-07-16",
      "title": "Cryptography and encrypted P2P chat",
      "reading": ["Aumasson — Serious Cryptography"],
      "lightReading": [],
      "projects": [
        "Cryptopals cryptography challenges (sets 1–4)",
        "Encrypted P2P chat: ECDH key exchange, AES-GCM, signatures (vetted libraries for anything real)"
      ],
      "doneWhen": [
        "Cryptopals sets 1–4 solved",
        "Two peers exchange messages that a packet capture shows are encrypted"
      ]
    },
    {
      "id": "staff", "phase": "distributed", "type": "study",
      "weekStart": 81, "weekEnd": 83, "start": "2028-07-17", "end": "2028-08-06",
      "title": "Staff capstone",
      "reading": [
        "Larson — Staff Engineer",
        "Winters, Manshreck & Wright — Software Engineering at Google (selected chapters)",
        "Beyer et al. — Site Reliability Engineering (Google, free: monitoring, incidents, on-call)"
      ],
      "lightReading": [],
      "projects": ["15-page technical design document for a real infrastructure change (consistency, capacity, cost, migration)"],
      "doneWhen": [
        "Reviewed by a senior or staff engineer",
        "Every review comment answered"
      ]
    },
    { "id": "rest-7", "phase": "distributed", "type": "rest", "weekStart": 84, "weekEnd": 84, "start": "2028-08-07", "end": "2028-08-13", "title": "Rest week" }
  ]
}
```

### 9.5 After the core plan (from August 14, 2028): electives and open source

Spend about half the time contributing to a real infrastructure project (etcd, TiKV, RocksDB, PostgreSQL, Linux networking), the rest on one elective at a time.

```json
[
  { "id": "el-probability-models", "title": "Ross — Introduction to Probability Models (Markov chains, deeper queueing)", "duration": "6 weeks", "pickIf": "You want to do capacity planning or performance modeling seriously." },
  { "id": "el-calc3-diffeq", "title": "OpenStax — Calculus Volume 3 and Differential Equations", "duration": "8–10 weeks", "pickIf": "You're moving into ML infrastructure, simulation or control systems." },
  { "id": "el-sipser-compiler", "title": "Sipser chapters 2–5, plus a small compiler", "duration": "6–8 weeks", "pickIf": "You're aiming at compilers or language tooling." },
  { "id": "el-ddd-poeaa", "title": "Evans — Domain-Driven Design; Fowler — Patterns of Enterprise Application Architecture", "duration": "4–6 weeks", "pickIf": "You lean toward product and platform architecture rather than core infra." },
  { "id": "el-sicp", "title": "Abelson & Sussman — Structure and Interpretation of Computer Programs (chapters 1–4)", "duration": "6 weeks", "pickIf": "You want the classic functional programming and metacircular evaluator ideas." }
]
```

Electives appear on `/plan/about` and as optional blocks the owner can **activate** after the core plan (activating one appends it to the schedule starting the next Monday, with its own checklist: reading, project, done-when, editable by the owner).

### 9.6 Rules for staying on track

Show these on `/plan/about` and surface the relevant one contextually (e.g. rule 1 next to the "Push schedule back" button, rule 2 on Sundays and rest weeks, rule 5 on the block review form).

1. When you fall behind, push the whole schedule back. Never squeeze two blocks into one, because that is how plans like this get abandoned.
2. Keep Sunday completely off, and take every rest week. At 30 hours a week, burnout is a bigger risk than going too slowly.
3. Read for understanding, not completion. Do enough exercises to check you understand, not every one.
4. Every project gets a README covering what it does, how you tested it and what you learned. Publish it on GitHub. These become the portfolio for staff-level interviews.
5. At the end of each block, answer three questions in one page: what did I finish, what slipped, and what changes next?
6. Connect what you learn to your job. Volunteer for the on-call issue, the performance investigation or the design review that uses it.
7. Find one person to check in with every month, such as a colleague, a study group or an online community.

---

## 10. Suggested build order

1. `src/data/plan.ts`: typed plan data from Section 9, plus date helpers and item-ID generation. Unit-test the dates against the acceptance criteria.
2. Read-only pages: `/plan/about`, `/plan/blocks`, `/plan/blocks/[id]`.
3. `ProgressStore` interface + implementation + owner auth + server actions.
4. Dashboard with quick log, progress, status.
5. Calendar heatmap.
6. Reschedule (shifts + undo), export/import.
7. Mobile and accessibility pass; check acceptance criteria.
