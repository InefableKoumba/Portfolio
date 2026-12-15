# Systems and infrastructure engineer schedule

Dec 11, 2026 · @Inefable KOUMBA

## How this plan fits 5 hours a day

This is a 20-month plan, January 2027 to August 2028. It covers nearly all of your original roadmap, followed by electives. You put in 5 hours a day, 6 days a week, so about 30 hours a week and 2,300 hours in total. Sunday is a full day off.

At this pace most of the original scope fits back in, so calculus, TCP implementation, cryptography and the 20-proof portfolio are part of the core plan again. Some changes from your PDF still stand:

| Change from the original roadmap | Why |
| --- | --- |
| Probability and queueing moved ahead of distributed systems | Tail latency, capacity planning and load testing depend on them. Calculus 1 now comes just before probability, which needs integrals. |
| Calculus 3 and differential equations moved to electives | They rarely come up in infra work outside ML infra, simulation and control systems. |
| *Clean Code* replaced by Ousterhout, *A Philosophy of Software Design* | Ousterhout focuses on module depth and complexity, which suits systems design. Much of *Clean Code*'s advice is now disputed. |
| CLRS used as a reference, with Skiena as the main algorithms text | Skiena reads faster. Use CLRS for proofs and the chapters each project needs. |
| C (King + K&R) and Nand2Tetris come before CS:APP | CS:APP and OSTEP assume you can read and write C; Nand2Tetris Part 1 gives you a graded hardware-from-gates project. |
| Rosen replaced by MIT *Mathematics for Computer Science* | More rigorous, written for CS students, and covers discrete probability. |
| TUN/TAP replaced by Stanford CS144 labs, and *Crafting Interpreters* replaces SICP | Graded specs and tests for a real TCP implementation and a bytecode VM with GC; SICP moves to electives. |
| Trappe & Washington replaced by *Serious Cryptography* + Cryptopals | Practical cryptography and hands-on attacks instead of math-heavy theory. |
| The LSM engine and the replicated KV store are one project | Build the storage engine once, then add Raft on top via MIT 6.5840 labs. |
| Leadership books are read along the way | They are light reading and are most useful while you're still working. |
| Added Kerrisk (*TLPI*), Drepper's memory paper, Beej's Guide, CMU 15-445, foundational papers, Gossip Glomers, TLA+/Jepsen, Google *SRE*, and *Systems Performance* | Fills the Linux systems, databases, distributed verification, and operations gaps with hands-on labs and primary sources. |

&#91;embedded content: core plan timeline · 15 blocks, Jan 2027 – Aug 2028\]

The gaps between bars are rest weeks. Each block's project builds on the ones before it, ending in the design-doc capstone.

## Daily rhythm

Each study day has three blocks totalling 5 hours: reading while you're fresh, building after, and a short review to finish. Monday to Saturday follow this pattern. Sunday is off.

| Block | Length | What you do |
| --- | --- | --- |
| Deep reading | 2 h | Read the main text with a notebook open. Stop after 50 minutes for a 10-minute break. |
| Exercises | 30 min | Do 2–3 problems from the chapter you just read, or one proof. |
| Build | 2 h | Work on the current project. Commit to Git when you finish. |
| Review | 30 min | Write a short summary of what you learned today, plus a few pages of the light-reading book. |

Saturday can be one long build day instead (4 h build, 1 h review) if a project needs unbroken time.

Minimum day: when a day goes badly, do 2 hours, either the reading or the build, and stop. Five hours a day is a lot on top of a job, and missing days without guilt is what keeps the plan going.

Rest week: after each block of 9–13 weeks there is a week with no new material. Use it to finish the project, write it up, and review.

## January–July 2027: Math, foundations and algorithms

By July 11, 2027 you can write C, reason with proofs, and implement classic algorithms and a regex engine from scratch.

| Weeks | Dates (2027) | Main reading | Projects | Done when |
| --- | --- | --- | --- | --- |
| 1–3 | Jan 4 – Jan 24 | Gelfand & Shen, *Algebra*; Gelfand et al., *Functions and Graphs*; OpenStax *Precalculus* (functions, exponents and logarithms, trigonometry). Light: *The Pragmatic Programmer*. | Asymptote engine: 10 rational functions analyzed and sketched by hand. Proof log of the log identities and coordinate rotations. | Your hand analysis of all 10 functions matches a plotted check, and the proof log is complete. |
| 4–8 | Jan 25 – Feb 28 | King, *C Programming: A Modern Approach* (main text); K&R, *The C Programming Language* (second pass); Nisan & Schocken, *The Elements of Computing Systems* (Nand2Tetris, Part 1). Light: Ousterhout; Petzold, *Code* (2nd ed.). | Expression parser and evaluator in your typed language (AST, tree optimization). Nand2Tetris Part 1 projects (logic gates, ALU, RAM, Hack CPU, assembler). | The parser handles nested functions with tests. Nand2Tetris Part 1 hardware simulator tests pass and the Hack CPU runs assembled programs. |
| 9–13 | Mar 1 – Apr 4 | Lehman, Leighton & Meyer, *Mathematics for Computer Science* (MIT, free): logic, proofs, induction, counting, relations, graphs, discrete probability | Proof portfolio of 20 theorems | Every proof is checked against the book's solution or by a reviewer. |
| 14 | Apr 5 – Apr 11 | Rest week |  |  |
| 15–20 | Apr 12 – May 23 | Skiena, *Algorithm Design Manual*; CLRS chapters on heaps, hashing, trees, graphs and DP | In-memory graph database: your own hash map, adjacency lists and priority heap, plus BFS, Dijkstra and Tarjan's SCC | Results match a reference library on random graphs with 100k+ edges. |
| 21–22 | May 24 – Jun 6 | Sipser, chapter 1 (regular languages) | Regex engine: NFA built with Thompson's construction, turned into a DFA by subset construction | It passes 50+ pattern tests. |
| 23–26 | Jun 7 – Jul 4 | OpenStax *Calculus Vol. 1*, plus *Vol. 2* chapters on integration and series | Symbolic differentiation engine (it extends your expression parser). Numerical integration toolkit (Riemann, trapezoid, Simpson). | The derivatives match a CAS on 30 test functions, and the integrals reach a target error. |
| 27 | Jul 5 – Jul 11 | Rest week |  |  |

## July–December 2027: The machine, the network and performance

By January 2, 2028 you understand what your code becomes on the CPU, how the OS runs it, and how to predict a server's latency under load. This is the heaviest stretch of the plan.

| Weeks | Dates (2027) | Main reading | Projects | Done when |
| --- | --- | --- | --- | --- |
| 28–36 | Jul 12 – Sep 12 | Bryant & O'Hallaron, *CS:APP*, cover to cover; Kerrisk, *The Linux Programming Interface* (processes, signals, pipes, IPC); Drepper, *"What Every Programmer Should Know About Memory"* (free) | CS:APP labs: Data, Bomb, Cache, Malloc. Custom Unix shell in C (fork/exec, pipes, redirection, &, signals). | The labs pass their autograders. The shell runs `cat f \| grep x \| wc -l > out &`, and Ctrl-C and Ctrl-Z behave correctly. |
| 37–40 | Sep 13 – Oct 10 | Arpaci-Dusseau, *OSTEP*. Light: *The Mythical Man-Month*. | Thread pool and concurrent hash map in C. One xv6 kernel project from OSTEP. | It runs clean under ThreadSanitizer, and the xv6 change boots and passes its tests. |
| 41 | Oct 11 – Oct 17 | Rest week |  |  |
| 42–47 | Oct 18 – Nov 28 | Kurose & Ross, *Computer Networking*, chapters 1–6, plus the TLS sections; *Beej's Guide to Network Programming* (free); Kerrisk, *The Linux Programming Interface* (sockets, epoll) | Async TCP server on raw epoll (C or Rust). Stanford CS144 labs: implement TCP from scratch (byte stream, reassembler, receiver, sender, network interface). | The server holds 10,000+ idle connections. The CS144 TCP lab test suite passes. |
| 48–51 | Nov 29 – Dec 26 | Blitzstein & Hwang, *Introduction to Probability* (core chapters); Harchol-Balter, *Performance Modeling and Design of Computer Systems* (queueing chapters). Light: Gregg, *Systems Performance*. | Load-test your TCP server and compare its predicted p50 and p99 latency with what you measure | A 2-page write-up of predicted vs. measured latency, explaining where the model breaks down. |
| 52 | Dec 27 – Jan 2 | Rest week |  |  |

## January–August 2028: Data systems, distributed engines and staff-level work

By August 13, 2028 you have built a replicated, fault-tolerant KV store, an interpreter with a garbage collector, and an encrypted P2P protocol, and written a staff-level design document.

| Weeks | Dates (2028) | Main reading | Projects | Done when |
| --- | --- | --- | --- | --- |
| 53–61 | Jan 3 – Mar 5 | Kleppmann, *Designing Data-Intensive Applications*; Nygard, *Release It!*; CMU 15-445 (Database Systems, Andy Pavlo) lectures; Foundational papers: GFS, MapReduce, Bigtable, Dynamo, Spanner | LSM storage engine (WAL, memtable, SSTables, Bloom filters, compaction) + CMU 15-445 storage-engine labs. Idempotent, event-sourced ledger with chaos scripts. | The engine survives `kill -9` mid-write. Ledger balances stay correct after 10,000 chaos runs. |
| 62 | Mar 6 – Mar 12 | Rest week |  |  |
| 63–69 | Mar 13 – Apr 30 | The Raft paper (Ongaro & Ousterhout); Petrov, *Database Internals*; MIT 6.5840 lectures; Jepsen analyses | MIT 6.5840 labs (Raft + 3-node replicated KV store built on your LSM engine). TLA+ specification for Raft. Fly.io Gossip Glomers challenges. | Passes MIT 6.5840 tests and 1,000+ randomized partition/crash runs; histories pass a linearizability checker (e.g. Porcupine); TLA+ spec model-checks Raft safety properties. |
| 70–75 | May 1 – Jun 11 | Nystrom, *Crafting Interpreters* (free) | Bytecode VM and interpreter with lexical scope, closures, first-class functions and a garbage collector | Passes the Lox test suite, and memory stays flat on long runs under GC. |
| 76 | Jun 12 – Jun 18 | Rest week |  |  |
| 77–80 | Jun 19 – Jul 16 | Aumasson, *Serious Cryptography* | Cryptopals challenges (sets 1–4). Encrypted P2P chat: ECDH key exchange, AES-GCM, signatures (use vetted libraries in anything real). | Cryptopals sets 1–4 solved. Two peers exchange messages that a packet capture shows are encrypted. |
| 81–83 | Jul 17 – Aug 6 | Larson, *Staff Engineer*; Winters et al., *Software Engineering at Google* (selected chapters); Beyer et al., *Site Reliability Engineering* (Google, free: monitoring, incidents, on-call) | Capstone: a 15-page design document for a real infrastructure change, covering consistency, capacity, cost and migration | A senior or staff engineer has reviewed it, and you have answered every comment. |
| 84 | Aug 7 – Aug 13 | Rest week |  |  |

## From August 14, 2028: Electives and open source

Once the core plan is done, the most valuable next step is contributing to a real infrastructure project, such as etcd, TiKV, RocksDB, PostgreSQL or the Linux networking stack. Spend about half your time on that, and the rest on one elective at a time.

| Elective | Time | Pick it if |
| --- | --- | --- |
| Ross, *Introduction to Probability Models* (Markov chains, deeper queueing) | 6 weeks | You want to do capacity planning or performance modeling seriously. |
| OpenStax *Calculus Vol. 3* and *Differential Equations* | 8–10 weeks | You're moving into ML infrastructure, simulation or control systems. |
| Sipser, chapters 2–5, plus a small compiler | 6–8 weeks | You're aiming at compilers or language tooling. |
| Evans, *Domain-Driven Design*; Fowler, *Patterns of Enterprise Application Architecture* | 4–6 weeks | You lean toward product and platform architecture rather than core infra. |
| Abelson & Sussman, *SICP* (chapters 1–4) | 6 weeks | You want the classic functional programming and metacircular evaluator ideas. |

## Rules for staying on track

1. When you fall behind, push the whole schedule back. Never squeeze two blocks into one, because that is how plans like this get abandoned.
2. Keep Sunday completely off, and take every rest week. At 30 hours a week, burnout is a bigger risk than going too slowly.
3. Read for understanding, not completion. Do enough exercises to check you understand, not every one.
4. Every project gets a README covering what it does, how you tested it and what you learned. Publish it on GitHub. These become your portfolio for staff-level interviews.
5. At the end of each block, answer three questions in one page: what did I finish, what slipped, and what changes next?
6. Connect what you learn to your job. Volunteer for the on-call issue, the performance investigation or the design review that uses it.
7. Find one person to check in with every month, such as a colleague, a study group or an online community.
