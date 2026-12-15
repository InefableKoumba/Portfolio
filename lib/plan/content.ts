// Static plan text for /plan/about and contextual hints. From learning-plan-tracker-spec.md, section 9.

export const SUMMARY =
  "A 20-month plan, January 4, 2027 → August 13, 2028, covering nearly all of the original roadmap (“Complete Roadmap to Becoming a Deep, High-Level Systems & Infrastructure Engineer”), followed by electives. 5 hours a day, 6 days a week (Mon–Sat), Sunday fully off: about 30 hours a week, about 2,300 hours in total.";

export const CHANGES: { change: string; why: string }[] = [
  {
    change: "Probability and queueing moved ahead of distributed systems",
    why: "Tail latency, capacity planning and load testing depend on them. Calculus 1 comes just before probability, which needs integrals.",
  },
  {
    change: "Calculus 3 and differential equations moved to electives",
    why: "They rarely come up in infra work outside ML infra, simulation and control systems.",
  },
  {
    change: "Clean Code replaced by Ousterhout, A Philosophy of Software Design",
    why: "Ousterhout focuses on module depth and complexity, which suits systems design. Much of Clean Code's advice is now disputed.",
  },
  {
    change: "CLRS used as a reference, Skiena as the main algorithms text",
    why: "Skiena reads faster. Use CLRS for proofs and the chapters each project needs.",
  },
  {
    change: "C (King + K&R) and Nand2Tetris come before CS:APP",
    why: "CS:APP and OSTEP assume you can read and write C; Nand2Tetris Part 1 gives you a graded hardware-from-gates project.",
  },
  {
    change: "Rosen replaced by MIT Mathematics for Computer Science",
    why: "More rigorous, written for CS students, and covers discrete probability.",
  },
  {
    change: "TUN/TAP replaced by Stanford CS144 labs, and Crafting Interpreters replaces SICP",
    why: "Graded specs and tests for a real TCP implementation and a bytecode VM with GC; SICP moves to electives.",
  },
  {
    change: "Trappe & Washington replaced by Serious Cryptography + Cryptopals",
    why: "Practical cryptography and hands-on attacks instead of math-heavy theory.",
  },
  {
    change: "The LSM engine and the replicated KV store are one project",
    why: "Build the storage engine once, then add Raft on top via MIT 6.5840 labs.",
  },
  { change: "Leadership books read along the way", why: "They're light reading and most useful while still working." },
  {
    change: "Added Kerrisk (TLPI), Drepper's memory paper, Beej's Guide, CMU 15-445, foundational papers, Gossip Glomers, TLA+/Jepsen, Google SRE, and Systems Performance",
    why: "Fills the Linux systems, databases, distributed verification, and operations gaps with hands-on labs and primary sources.",
  },
];

export const RHYTHM: { block: string; length: string; hours: number; what: string }[] = [
  { block: "Deep reading", length: "2 h", hours: 2, what: "Read the main text with a notebook open. 10-minute break after 50 minutes." },
  { block: "Exercises", length: "30 min", hours: 0.5, what: "2–3 problems from the chapter just read, or one proof." },
  { block: "Build", length: "2 h", hours: 2, what: "Work on the current project. Commit to Git when finished." },
  { block: "Review", length: "30 min", hours: 0.5, what: "Short summary of what you learned today, plus a few pages of the light-reading book." },
];

export const RHYTHM_NOTES: { label: string; text: string }[] = [
  { label: "Saturday option", text: "One long build day instead (4 h build, 1 h review) when a project needs unbroken time." },
  { label: "Minimum day", text: "When a day goes badly, do 2 hours (either the reading or the build) and stop." },
  { label: "Rest week", text: "After each block of 9–13 weeks, a week with no new material: finish the project, write it up, review." },
  { label: "Sunday", text: "Off." },
];

export const AFTER_CORE =
  "Spend about half the time contributing to a real infrastructure project (etcd, TiKV, RocksDB, PostgreSQL, Linux networking), the rest on one elective at a time.";

export const RULES: string[] = [
  "When you fall behind, push the whole schedule back. Never squeeze two blocks into one, because that is how plans like this get abandoned.",
  "Keep Sunday completely off, and take every rest week. At 30 hours a week, burnout is a bigger risk than going too slowly.",
  "Read for understanding, not completion. Do enough exercises to check you understand, not every one.",
  "Every project gets a README covering what it does, how you tested it and what you learned. Publish it on GitHub. These become the portfolio for staff-level interviews.",
  "At the end of each block, answer three questions in one page: what did I finish, what slipped, and what changes next?",
  "Connect what you learn to your job. Volunteer for the on-call issue, the performance investigation or the design review that uses it.",
  "Find one person to check in with every month, such as a colleague, a study group or an online community.",
];

export const HOURS = { full: 5, minimum: 2, weekTarget: 30 } as const;
