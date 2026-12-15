// Generated from learning-plan-tracker-spec.md, section 9. Plan content is static: edit the spec, not the logic.
import type { CoreEntry, Elective, Phase } from "./types";

export const WEEK1_START = "2027-01-04";
export const TOTAL_WEEKS = 84;

export const PHASES: Phase[] = [
  {
    "id": "foundations",
    "title": "Math, foundations and algorithms",
    "range": "January–July 2027",
    "goal": "By July 11, 2027 you can write C, reason with proofs, and implement classic algorithms and a regex engine from scratch."
  },
  {
    "id": "machine",
    "title": "The machine, the network and performance",
    "range": "July–December 2027",
    "goal": "By January 2, 2028 you understand what your code becomes on the CPU, how the OS runs it, and how to predict a server's latency under load. This is the heaviest stretch of the plan."
  },
  {
    "id": "distributed",
    "title": "Data systems, distributed engines and staff-level work",
    "range": "January–August 2028",
    "goal": "By August 13, 2028 you have built a replicated, fault-tolerant KV store, an interpreter with a garbage collector, and an encrypted P2P protocol, and written a staff-level design document."
  }
];

export const ENTRIES: CoreEntry[] = [
  {
    "id": "math",
    "phase": "foundations",
    "type": "study",
    "weekStart": 1,
    "weekEnd": 3,
    "start": "2027-01-04",
    "end": "2027-01-24",
    "title": "Math refresh",
    "reading": [
      "Gelfand & Shen — Algebra",
      "Gelfand, Glagoleva & Shnol — Functions and Graphs",
      "OpenStax — Precalculus (functions, exponents and logarithms, trigonometry)"
    ],
    "lightReading": [
      "Thomas & Hunt — The Pragmatic Programmer (20th Anniversary Ed.)"
    ],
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
    "id": "foundations",
    "phase": "foundations",
    "type": "study",
    "weekStart": 4,
    "weekEnd": 8,
    "start": "2027-01-25",
    "end": "2027-02-28",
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
    "id": "discrete",
    "phase": "foundations",
    "type": "study",
    "weekStart": 9,
    "weekEnd": 13,
    "start": "2027-03-01",
    "end": "2027-04-04",
    "title": "Discrete math and proofs",
    "reading": [
      "Lehman, Leighton & Meyer — Mathematics for Computer Science (MIT, free): logic, proofs, induction, counting, relations, graphs, discrete probability"
    ],
    "lightReading": [],
    "projects": [
      "Mathematical proof portfolio: 20 core theorems (e.g. Euclid's algorithm correctness via induction, Handshaking Lemma)"
    ],
    "doneWhen": [
      "Every proof checked against the book's solution or by a reviewer"
    ]
  },
  {
    "id": "rest-1",
    "phase": "foundations",
    "type": "rest",
    "weekStart": 14,
    "weekEnd": 14,
    "start": "2027-04-05",
    "end": "2027-04-11",
    "title": "Rest week"
  },
  {
    "id": "algorithms",
    "phase": "foundations",
    "type": "study",
    "weekStart": 15,
    "weekEnd": 20,
    "start": "2027-04-12",
    "end": "2027-05-23",
    "title": "Algorithms and graph database",
    "reading": [
      "Skiena — The Algorithm Design Manual",
      "Cormen et al. — Introduction to Algorithms (CLRS): heaps, hashing, trees, graphs, DP (reference)"
    ],
    "lightReading": [],
    "projects": [
      "In-memory graph database: custom hash map, adjacency lists, priority heap; BFS, Dijkstra, Tarjan's SCC"
    ],
    "doneWhen": [
      "Results match a reference library on random graphs with 100k+ edges"
    ]
  },
  {
    "id": "regex",
    "phase": "foundations",
    "type": "study",
    "weekStart": 21,
    "weekEnd": 22,
    "start": "2027-05-24",
    "end": "2027-06-06",
    "title": "Automata and regex engine",
    "reading": [
      "Sipser — Introduction to the Theory of Computation, chapter 1 (regular languages)"
    ],
    "lightReading": [],
    "projects": [
      "Regex engine: NFA via Thompson's construction, converted to a DFA by subset construction"
    ],
    "doneWhen": [
      "Passes 50+ pattern tests"
    ]
  },
  {
    "id": "calculus",
    "phase": "foundations",
    "type": "study",
    "weekStart": 23,
    "weekEnd": 26,
    "start": "2027-06-07",
    "end": "2027-07-04",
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
  {
    "id": "rest-2",
    "phase": "foundations",
    "type": "rest",
    "weekStart": 27,
    "weekEnd": 27,
    "start": "2027-07-05",
    "end": "2027-07-11",
    "title": "Rest week"
  },
  {
    "id": "csapp",
    "phase": "machine",
    "type": "study",
    "weekStart": 28,
    "weekEnd": 36,
    "start": "2027-07-12",
    "end": "2027-09-12",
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
    "id": "ostep",
    "phase": "machine",
    "type": "study",
    "weekStart": 37,
    "weekEnd": 40,
    "start": "2027-09-13",
    "end": "2027-10-10",
    "title": "Operating systems and concurrency",
    "reading": [
      "Arpaci-Dusseau — Operating Systems: Three Easy Pieces (OSTEP)"
    ],
    "lightReading": [
      "Brooks — The Mythical Man-Month"
    ],
    "projects": [
      "Thread pool and concurrent hash map in C",
      "One xv6 kernel project from OSTEP"
    ],
    "doneWhen": [
      "Runs clean under ThreadSanitizer",
      "xv6 change boots and passes its tests"
    ]
  },
  {
    "id": "rest-3",
    "phase": "machine",
    "type": "rest",
    "weekStart": 41,
    "weekEnd": 41,
    "start": "2027-10-11",
    "end": "2027-10-17",
    "title": "Rest week"
  },
  {
    "id": "networking",
    "phase": "machine",
    "type": "study",
    "weekStart": 42,
    "weekEnd": 47,
    "start": "2027-10-18",
    "end": "2027-11-28",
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
    "id": "probability",
    "phase": "machine",
    "type": "study",
    "weekStart": 48,
    "weekEnd": 51,
    "start": "2027-11-29",
    "end": "2027-12-26",
    "title": "Probability and queueing",
    "reading": [
      "Blitzstein & Hwang — Introduction to Probability (core chapters)",
      "Harchol-Balter — Performance Modeling and Design of Computer Systems (queueing chapters)"
    ],
    "lightReading": [
      "Gregg — Systems Performance"
    ],
    "projects": [
      "Load-test the TCP server; compare predicted p50/p99 latency (queueing model) with measured"
    ],
    "doneWhen": [
      "2-page write-up of predicted vs. measured latency, explaining where the model breaks down"
    ]
  },
  {
    "id": "rest-4",
    "phase": "machine",
    "type": "rest",
    "weekStart": 52,
    "weekEnd": 52,
    "start": "2027-12-27",
    "end": "2028-01-02",
    "title": "Rest week"
  },
  {
    "id": "data-systems",
    "phase": "distributed",
    "type": "study",
    "weekStart": 53,
    "weekEnd": 61,
    "start": "2028-01-03",
    "end": "2028-03-05",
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
  {
    "id": "rest-5",
    "phase": "distributed",
    "type": "rest",
    "weekStart": 62,
    "weekEnd": 62,
    "start": "2028-03-06",
    "end": "2028-03-12",
    "title": "Rest week"
  },
  {
    "id": "raft",
    "phase": "distributed",
    "type": "study",
    "weekStart": 63,
    "weekEnd": 69,
    "start": "2028-03-13",
    "end": "2028-04-30",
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
    "id": "sicp",
    "phase": "distributed",
    "type": "study",
    "weekStart": 70,
    "weekEnd": 75,
    "start": "2028-05-01",
    "end": "2028-06-11",
    "title": "Crafting Interpreters and bytecode VM",
    "reading": [
      "Nystrom — Crafting Interpreters (free)"
    ],
    "lightReading": [],
    "projects": [
      "Bytecode VM and interpreter: lexical scope, closures, first-class functions, garbage collector"
    ],
    "doneWhen": [
      "Passes the Lox test suite",
      "Memory stays flat on long runs under GC"
    ]
  },
  {
    "id": "rest-6",
    "phase": "distributed",
    "type": "rest",
    "weekStart": 76,
    "weekEnd": 76,
    "start": "2028-06-12",
    "end": "2028-06-18",
    "title": "Rest week"
  },
  {
    "id": "crypto",
    "phase": "distributed",
    "type": "study",
    "weekStart": 77,
    "weekEnd": 80,
    "start": "2028-06-19",
    "end": "2028-07-16",
    "title": "Cryptography and encrypted P2P chat",
    "reading": [
      "Aumasson — Serious Cryptography"
    ],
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
    "id": "staff",
    "phase": "distributed",
    "type": "study",
    "weekStart": 81,
    "weekEnd": 83,
    "start": "2028-07-17",
    "end": "2028-08-06",
    "title": "Staff capstone",
    "reading": [
      "Larson — Staff Engineer",
      "Winters, Manshreck & Wright — Software Engineering at Google (selected chapters)",
      "Beyer et al. — Site Reliability Engineering (Google, free: monitoring, incidents, on-call)"
    ],
    "lightReading": [],
    "projects": [
      "15-page technical design document for a real infrastructure change (consistency, capacity, cost, migration)"
    ],
    "doneWhen": [
      "Reviewed by a senior or staff engineer",
      "Every review comment answered"
    ]
  },
  {
    "id": "rest-7",
    "phase": "distributed",
    "type": "rest",
    "weekStart": 84,
    "weekEnd": 84,
    "start": "2028-08-07",
    "end": "2028-08-13",
    "title": "Rest week"
  }
];

export const ELECTIVES: Elective[] = [
  {
    "id": "el-probability-models",
    "title": "Ross — Introduction to Probability Models (Markov chains, deeper queueing)",
    "duration": "6 weeks",
    "pickIf": "You want to do capacity planning or performance modeling seriously."
  },
  {
    "id": "el-calc3-diffeq",
    "title": "OpenStax — Calculus Volume 3 and Differential Equations",
    "duration": "8–10 weeks",
    "pickIf": "You're moving into ML infrastructure, simulation or control systems."
  },
  {
    "id": "el-sipser-compiler",
    "title": "Sipser chapters 2–5, plus a small compiler",
    "duration": "6–8 weeks",
    "pickIf": "You're aiming at compilers or language tooling."
  },
  {
    "id": "el-ddd-poeaa",
    "title": "Evans — Domain-Driven Design; Fowler — Patterns of Enterprise Application Architecture",
    "duration": "4–6 weeks",
    "pickIf": "You lean toward product and platform architecture rather than core infra."
  },
  {
    "id": "el-sicp",
    "title": "Abelson & Sussman — Structure and Interpretation of Computer Programs (chapters 1–4)",
    "duration": "6 weeks",
    "pickIf": "You want the classic functional programming and metacircular evaluator ideas."
  }
];
