# Core Computer Science (`cs.`): curated concept priorities

Research date: 2026-11-28. Method: 19 web searches (Blind, Glassdoor, GeeksforGeeks/Naukri interview experiences, LeetCode Discuss, interview-prep repos, RFCs, PostgreSQL docs, kernel docs, HN). **Caveat: WebFetch was blocked by the session network policy** (teamblind.com, leetcode.com, pages.cs.wisc.edu would not resolve), so evidence comes from search-result snippets plus expert judgment. Each entry is tagged **[S]** (source-backed frequency signal), **[J]** (judgment), or **[S+J]**.

Existing content: `content/core-cs/domain.json` exists with no concepts yet. `py.gil`, `py.python-memory-model-refcount-gc` and `py.q.threads-vs-processes` already exist, so cross-link to them instead of duplicating. The `sql.` and `system-design` domains will probably cover SQL indexes, replication and load balancing. Keep `cs.` concepts on the *mechanism* (the engine-internals view) and leave usage to those domains.

## Review (2026-11-28, audience: 20–50 LPA)

Reviewed for Indian SDE-2/senior product, service and startup loops, where OS/DBMS/CN are asked directly and classic textbook basics matter.

**What changed**
- **Tier 1 is now 24** (was 25). Order below is the suggested authoring order. Removed from Tier 1: `cs.acid-transactions`, `cs.isolation-levels-anomalies`, `cs.mvcc`, `cs.write-ahead-logging` (owned by `sql.` per CONCEPT_PRIORITIES §2; kept in §3b for the owner's reuse, **do not create**) and `cs.atomics-cas-memory-ordering` (demoted to Tier 2: memory ordering is staff/HFT depth; the audience needs CAS, `volatile`, check-then-act).
- **Promoted to Tier 1:** `cs.memory-layout-stack-heap` (stack vs heap/stack overflow is near-universal) and `cs.http-semantics-caching` (PUT vs POST, idempotency, status codes, 304/ETag).
- **Added (Tier 2):** `cs.thread-pools-and-concurrency-models` (pool sizing, bounded queues, CPU- vs I/O-bound; commonly asked at SDE-2 and missing).
- **Demoted to Tier 3:** `cs.two-phase-locking`, `cs.spinlock-mutex-futex`, `cs.sockets-and-ports`, `cs.compilation-interpretation-jit`; `cs.virtual-memory-sharing-huge-pages` merged into `cs.tlb` as a chapter. §2 owners: `cs.normalization`, `cs.buffer-pool-and-query-execution`, `cs.cdn-and-anycast` also moved to §3b (do not create).
- **Skip additions:** `cs.simd-vectorization` and `cs.ipv6-basics` (Tier 3 rows retained but should not be authored), CPU pipelining/branch prediction and NUMA stay Tier 3 only on demand.
- Kept Tier 1 despite depth risk: `cs.tlb` (textbook staple), `cs.tcp-congestion-control` (flow vs congestion is a classic; CUBIC/BBR one short chapter), `cs.b-tree-vs-lsm-tree` (DDIA-style senior follow-up; Standard size, WAL via link to `sql.wal-and-durability`), `cs.cpu-cache-hierarchy` (locality only; MESI lives in Tier 2).
- All `[J]`/`[S+J]` tags on "Why" lines now read `[judgment → confirmed]` or `[judgment → revised: reason]`.

**Flagships:** unchanged (virtual-memory-paging + tlb, tcp-congestion-control, tcp-handshake-and-teardown, deadlock, fork-exec-copy-on-write, what-happens-when-url, Tier 2 false-sharing-cache-coherence).

**Facts to verify**
- EEVDF replaced CFS in Linux 6.6: **Verified**.
- `tcp_tw_recycle` removed in Linux 4.12: **Verified**.
- Generational ZGC in JDK 21 (JEP 439, opt-in via `-XX:+ZGenerational`; became default in a later release): **Verified** for 21; later default version **Unverified**.
- Initial cwnd 10 (RFC 6928); RFC 5681 loss window 1 after RTO: **Verified**.
- Postgres default READ COMMITTED, RR = snapshot isolation without phantoms; InnoDB default REPEATABLE READ: **Verified**.
- Linux TIME_WAIT fixed at 60 s; TIME_WAIT on the active closer: **Verified**.
- x86-64 4-level paging, 48-bit VA, 5-level 57-bit; Java virtual threads final in JDK 21; io_uring since Linux 5.1: **Verified**.
- Apple M-series 128-byte cache line: **Verified** (L2/reported line size; L1 behaviour varies, keep in `notes`).
- Mars Pathfinder priority inheritance had been disabled: **Verified**.
- **TLS 1.3 = RFC 9846 (July 2026) obsoleting RFC 8446: Unverified (beyond confident knowledge, check the RFC index).** RFC 8446 (2018) is the long-standing reference. Lessons should say "TLS 1.3 (RFC 8446; check for a newer revision)".
- Latency orders of magnitude (L1 ~1 ns, DRAM ~80–100 ns): **Verified** as orders of magnitude only.

**Ownership conflicts:** research had four DB concepts (ACID, isolation, MVCC, WAL), normalization, buffer pool and CDN that §2 assigns to `sql.`/`sd.`; resolved by removing from creatable lists. `cs.deadlock` links `sql.deadlocks`; `cs.garbage-collection` links `py.python-memory-model-refcount-gc` (existing, do not duplicate).

---

## 1. Summary

- Core CS questions come in two styles. **Indian product-company/campus loops** (Amazon India, Oracle, Citrix, Accolite, PubMatic and others, per GfG/Glassdoor reports) ask OS/DBMS/CN directly, both as definitions and in MCQ rounds. **US big-tech general SWE loops** rarely ask OS head-on (Blind: "only maybe for infra roles"). There it shows up indirectly through concurrency, "what happens when you type a URL", and DB-internals follow-ups in system design.
- The recurring core is small and stable: process vs thread, context switch, virtual memory/paging/TLB/page faults, sync primitives, deadlock, scheduling; TCP handshake/reliability/congestion, TCP vs UDP, DNS, HTTP versions, TLS; ACID, isolation anomalies, MVCC, WAL, B-tree vs LSM; cache hierarchy and locality.
- Candidates most often get burned on **depth follow-ups**, not definitions. Examples: flow control vs congestion control, the TLB on context switch, Postgres REPEATABLE READ still allowing write skew, WAL being independent of LSM, TIME_WAIT landing on the active closer, mutex vs binary semaphore ownership, and condition-variable `while` loops.
- The strongest animation candidates: address translation (page walk + TLB), the TCP state machine and cwnd sawtooth, a deadlock cycle forming in a wait-for graph, MVCC version chains, WAL + crash recovery, LSM flush/compaction, the cache-line ping-pong of false sharing, and the URL-to-pixels journey.
- Skip textbook-only arithmetic and trivia: Banker's-algorithm number crunching, Gantt-chart MCQs, disk-arm scheduling, 4NF/5NF, OSI session/presentation layers, classful IP, CRC/Hamming math, LL/LR parse tables.
- Proposed scope (after review): **24 Tier 1 + 13 Tier 2 + 15 Tier 3 = 52 creatable concepts** (7 more are owned by `sql.`/`sd.`, see §3b). Original proposal was 25 + 22 + 10 = 57. That is far below the domain's softTarget of 300, which would be bloat for this domain. Recommendation: hold at about 60 until usage data says otherwise.

---

## 2. Tier 1: Must-have (24)

Order = suggested authoring/reading order. After §2 ownership de-duplication, ACID, isolation, MVCC and WAL belong to `sql.` and are not created here.

#### `cs.process-vs-thread`: Processes vs Threads
- **Why [judgment → confirmed]:** The single most common OS opener in every question bank (Naukri, Guru99, Unstop, hyring) and in Glassdoor reports ("general OS knowledge: difference between mutex/semaphore, process vs thread"). One LinkedIn summary claims processes/threads/context-switch/thread-safety cover "~90%" of OS asks. That figure is anecdotal but directionally consistent.
- **Probes:** What is shared (address space, heap, fds, globals) vs private (stack, registers, TLS)? Cost of creation? When to choose multi-process (isolation, crash containment, GIL) vs threads? Kernel vs user (green) threads, M:N (goroutines, Java virtual threads since JDK 21). What does a PCB/`task_struct` hold? On Linux both are `clone()` with different share flags.
- **Misconceptions:** "Threads are always faster." "Processes can't share memory" (shm, mmap). "A thread crash only kills the thread" (no: a segfault kills the whole process). "Linux threads are fundamentally different from processes" (both are tasks).
- **Animation [worth it]:** Two process boxes, each with its own page-table/address-space map. Then one process spawns threads that share heap/code but get separate stacks and register sets. Then a stray write in one thread corrupts shared heap state seen by another. Then a segfault takes down all threads.
- **Prereqs:** none (entry point). Cross-link `py.gil`, `py.q.threads-vs-processes`.

#### `cs.context-switch`: Context Switching and Its Real Cost
- **Why [judgment → confirmed]:** Listed with process/thread in nearly every bank. Interviewers use it to test whether the candidate understands *indirect* costs.
- **Probes:** What is saved/restored? Process switch vs thread switch (address-space change, so a TLB flush unless PCID/ASID). Voluntary vs involuntary switches. Why do thousands of threads hurt? Direct cost is roughly microseconds; the indirect cache/TLB pollution dominates.
- **Misconceptions:** "A syscall is a context switch." It is a mode switch; a context switch happens only if the scheduler picks another task. "The cost is just saving registers."
- **Animation [worth it]:** A CPU core timeline. A timer interrupt fires, then the kernel saves registers into task A's kernel stack/PCB, then the scheduler picks B, then CR3 switches, then the TLB/caches show cold misses as B resumes. Overlay a "warm cache" meter that drops after each switch.
- **Prereqs:** `cs.process-vs-thread`, `cs.user-kernel-mode-syscalls`.

#### `cs.user-kernel-mode-syscalls`: User Mode, Kernel Mode and System Calls
- **Why [S]:** "System calls" is in every OS topic list. It is also the foundation for I/O, fork and page-fault explanations.
- **Probes:** How does a syscall actually enter the kernel (`syscall` instruction, privilege ring change, syscall table)? Why not just call kernel functions? What is the vDSO (`clock_gettime` without trapping)? Interrupts vs exceptions vs traps. Why did Meltdown mitigations (KPTI) make syscalls slower?
- **Misconceptions:** "printf is a syscall" (it buffers in libc; `write` is the syscall). "Kernel mode is a separate process."
- **Animation [worth it]:** A `read()` call travels from the app through the libc wrapper, loads the syscall number into a register, executes `syscall`, the CPU ring changes to 0, the kernel dispatches via the table, then returns with `sysret`. A side-by-side shows a vDSO call never crossing the boundary.
- **Prereqs:** none.

#### `cs.cpu-scheduling`: CPU Scheduling (FCFS, SJF, RR, MLFQ, CFS/EEVDF)
- **Why [S]:** Heavy in Indian campus/product loops (Citrix and PubMatic reports name "process scheduling") and in MCQ rounds. Lighter in US loops.
- **Probes:** Preemptive vs non-preemptive; turnaround vs response time; starvation and aging; how RR quantum size trades off; MLFQ rules (OSTEP); Linux CFS (vruntime, red-black tree), replaced by **EEVDF in Linux 6.6** (state the version); convoy effect.
- **Misconceptions:** "SJF is practical" (it needs future knowledge, so it is estimated). "A smaller quantum is always more responsive" (switch overhead). Believing CFS is still current in new kernels.
- **Animation [worth it]:** One job set run through FCFS, then RR, then MLFQ as animated Gantt bars with live response/turnaround counters. Then the CFS tree picking the min-vruntime task. Keep it qualitative; do not drill Gantt arithmetic.
- **Prereqs:** `cs.context-switch`.

#### `cs.memory-layout-stack-heap`: Process Memory Layout: Stack, Heap, Static
- **Why [judgment → revised: promoted Tier 2 → Tier 1; "stack vs heap" and "what causes stack overflow" are near-universal at this level]:** Asked as "stack vs heap", "what causes a stack overflow", "where do locals live".
- **Probes:** text/data/bss/heap/mmap/stack regions; stack frames and why recursion overflows; malloc internals in one line (brk/mmap, free lists, arenas); ASLR; heap fragmentation.
- **Misconceptions:** "The heap is the heap data structure." "Stack allocation is always safe."
- **Animation [worth it]:** Address-space column: function calls push frames, the heap grows upward, then a deep recursion collides with the guard page.
- **Prereqs:** `cs.virtual-memory-paging`.

#### `cs.virtual-memory-paging`: Virtual Memory and Paging (Address Translation)
- **Why [S]:** Named in GfG reports ("deadlock, scheduling, virtual memory"), in Blind (LinkedIn asked about virtual memory and mmap; trading firms ask it), and in every topic list.
- **Probes:** Why virtual memory (isolation, overcommit, simpler linking, sharing)? Page size and offset bits; multi-level page tables (x86-64: 4 levels, 9 bits each + 12-bit offset = 48-bit VA; optional 5-level/57-bit); why not a flat table; PTE bits (present, R/W, U/S, dirty, accessed, NX); how two processes share a library's physical pages.
- **Misconceptions:** "Virtual memory = swap." "Each process has its own physical RAM region." "The page table lives in the MMU" (it lives in RAM; the MMU walks it).
- **Animation [highest value]:** Split a virtual address into bit fields, walk CR3 → L4 → L3 → L2 → L1 → frame, then concatenate the offset into the physical address. Count the memory accesses (4 extra), which motivates the TLB.
- **Prereqs:** `cs.cpu-cache-hierarchy` (helpful), none strictly.

#### `cs.tlb`: The TLB (Translation Lookaside Buffer)
- **Why [judgment → confirmed]:** The standard follow-up to paging. It separates candidates who memorized from those who understand.
- **Probes:** What happens on a TLB miss (hardware page walk on x86)? What happens to the TLB on a context switch (flush vs PCID/ASID tagging)? TLB shootdowns on multicore when unmapping. Huge pages and TLB reach. Why random access over a large array is slow even when it fits in RAM.
- **Misconceptions:** "A TLB miss = page fault." "The TLB caches data" (it caches translations).
- **Animation [highest value]:** Reuse the translation scene and add a small TLB box: a hit is a single-step shortcut and a miss triggers the page walk and then fills the TLB. Then a context switch either flushes all entries, or (with PCID) keeps entries tagged by process.
- **Prereqs:** `cs.virtual-memory-paging`.

#### `cs.page-faults-demand-paging`: Page Faults, Demand Paging and Thrashing
- **Why [S]:** "Thrashing" appears verbatim in Citrix and PubMatic reports; demand paging is in the Naukri banks.
- **Probes:** Minor vs major vs invalid (SIGSEGV) faults; the fault handler path; lazy allocation (malloc of 1 GB "succeeds"); overcommit and the OOM killer; working-set and thrashing; page replacement in one breath (LRU approximated by CLOCK; Linux active/inactive lists).
- **Misconceptions:** "Every page fault reads disk." "Page faults are errors."
- **Animation [worth it]:** A load hits a PTE with present=0, the CPU traps to the kernel, the kernel finds a free frame (or evicts with the clock hand), reads from disk or zero-fills, updates the PTE, and restarts the instruction. A second panel shows the working set exceeding RAM: the fault rate spikes and CPU utilisation collapses.
- **Prereqs:** `cs.virtual-memory-paging`, `cs.user-kernel-mode-syscalls`.

#### `cs.fork-exec-copy-on-write`: fork, exec and Copy-on-Write
- **Why [judgment → confirmed]:** Classic Unix interview material ("how does the shell run a command", "what does fork return", zombie vs orphan). Copy-on-write appears in 2026 question lists.
- **Probes:** `fork()` return values; how COW makes fork cheap (page tables copied, pages marked read-only, copied on the first write fault); `exec` replaces the image but keeps fds (unless `O_CLOEXEC`); zombies (exited, not reaped by `wait`) vs orphans (re-parented to init/subreaper); why Redis `BGSAVE` memory can spike; `vfork`/`posix_spawn`.
- **Misconceptions:** "fork copies all memory." "Zombies consume memory/CPU" (they hold a PID and an exit-status entry only). "Orphans become zombies."
- **Animation [worth it]:** Parent memory pages, then fork: the child's page table points to the same frames, now marked RO. The child writes, a fault fires, one page is copied, and only that page diverges. Then exec wipes the child's mappings, then exit, then the zombie waits for `wait()`.
- **Prereqs:** `cs.process-vs-thread`, `cs.page-faults-demand-paging`.

#### `cs.race-conditions-critical-sections`: Race Conditions and Critical Sections
- **Why [judgment → confirmed]:** The basis of every concurrency question. "Why does `count++` from two threads lose updates?" is ubiquitous.
- **Probes:** Read-modify-write decomposition; data race vs race condition (a check-then-act race can exist even with atomic ops); mutual exclusion, progress and bounded waiting; atomicity vs visibility.
- **Misconceptions:** "Single-core machines can't have races" (preemption). "Using atomics means no race conditions" (check-then-act).
- **Animation [worth it]:** Two threads interleave the load/add/store of `count` step by step, and the final value is 1 instead of 2. Replay the same interleaving with a lock to show serialization.
- **Prereqs:** `cs.process-vs-thread`.

#### `cs.mutex-semaphore-condvar`: Mutexes, Semaphores and Condition Variables
- **Why [S]:** "Mutex vs semaphore" is among the most-asked OS questions (Glassdoor; every bank). Sources explicitly flag the "a mutex is a binary semaphore" misconception.
- **Probes:** Ownership (only the locker unlocks a mutex; anyone can post a semaphore); counting semaphores for N resources; producer-consumer with a bounded buffer; condition-variable wait/signal and why the predicate is checked in a `while` loop (spurious wakeups, Mesa semantics); reader-writer locks and writer starvation.
- **Misconceptions:** "A binary semaphore = a mutex." "`if` is fine around `cond.wait()`." "notify transfers the lock immediately."
- **Animation [worth it]:** A bounded-buffer producer/consumer. Slots fill, the producer blocks on a "not full" condvar, the consumer takes an item and signals, and a third thread steals the slot before the woken producer runs. That is the case `while` re-checks for.
- **Prereqs:** `cs.race-conditions-critical-sections`.

#### `cs.deadlock`: Deadlock (Conditions, Prevention, Detection)
- **Why [S]:** In nearly every GfG/Glassdoor OS report and every bank. Also asked in its DB form (two transactions locking rows in opposite order).
- **Probes:** The four Coffman conditions and which one each fix breaks; global lock ordering in practice; `tryLock` with timeout; wait-for-graph detection; how databases detect it and abort a victim; deadlock vs livelock vs starvation; dining philosophers as a mental model (not as trivia).
- **Misconceptions:** "Deadlock needs ≥3 threads." "Detection = prevention." Over-investing in Banker's algorithm.
- **Animation [highest value]:** Threads T1 and T2 with locks A and B as a resource-allocation graph. Edges appear step by step until the cycle closes and turns red. Then rewind and apply lock ordering so the cycle can never form. Optional DB variant: Postgres aborts one transaction with "deadlock detected".
- **Prereqs:** `cs.mutex-semaphore-condvar`.

#### `cs.cpu-cache-hierarchy`: CPU Caches, Locality and the Memory Hierarchy
- **Why [judgment → confirmed]:** Jeff Dean's "latency numbers" (perennial on HN) and Drepper's paper are standard. It comes up as "why is iterating row-major faster", "array vs linked list", and in performance-oriented loops. The HN discussion stresses orders of magnitude over exact numbers.
- **Probes:** L1/L2/L3/DRAM orders of magnitude (about 1 ns / 4 ns / 10–40 ns / 80–100 ns, hardware-dependent); 64-byte cache lines (x86; Apple M-series uses 128 B); spatial vs temporal locality; associativity in one line; write-back; MESI coherence basics; prefetching.
- **Misconceptions:** "Big-O is all that matters." "Memory access is uniform cost." Memorizing exact cycle counts.
- **Animation [worth it]:** A "zoom ladder" from register to L1, L2, L3, DRAM, SSD and network, with a time scale (1 ns scaled to 1 s). Then a 2-D array walked row-major (one miss, then 15 hits per line) vs column-major (a miss every access).
- **Prereqs:** none.
- **Review note:** Keep Tier 1 but teach locality, row- vs column-major and orders of magnitude; MESI belongs to the Tier 2 false-sharing lesson.

#### `cs.network-layers-model`: The Network Stack: TCP/IP Layers and Encapsulation
- **Why [judgment → revised: stays Tier 1 but as a Short lesson; mostly recall (OSI vs TCP/IP is asked directly in Indian loops)]:** "Explain the OSI model" is everywhere in campus loops. Teach the practical 4/5-layer view and mention the OSI mapping without drilling it.
- **Probes:** Encapsulation (HTTP in TCP segment in IP packet in Ethernet frame); what an L4 vs L7 load balancer sees; MTU and fragmentation; where TLS fits.
- **Misconceptions:** "OSI is how the internet is built." Session/presentation layer trivia.
- **Animation [worth it]:** A payload wrapped layer by layer with headers, sent across a router (L3 rewrite of MAC, not IP), and unwrapped.
- **Prereqs:** none.

#### `cs.tcp-vs-udp`: TCP vs UDP
- **Why [S]:** Ubiquitous at every level. The follow-ups give it depth.
- **Probes:** Connection vs connectionless; reliability, ordering, flow/congestion control; header size (20+ vs 8 bytes); why DNS, video calls, games and QUIC use UDP; how to build reliability on UDP; UDP and NAT traversal.
- **Misconceptions:** "UDP is always faster" (no handshake, but no congestion control can mean loss/collapse). "UDP is unreliable so it is useless for important data" (QUIC).
- **Animation [moderate; could be text]:** Side-by-side stream: TCP stalls on a lost packet (head-of-line) while UDP delivers the rest and leaves the gap to the application. Short chapter set.
- **Prereqs:** `cs.network-layers-model` (Tier 2, light).

#### `cs.tcp-handshake-and-teardown`: TCP Three-Way Handshake, Teardown and TIME_WAIT
- **Why [S]:** Glassdoor entries ask about "connection setup and teardown"; TIME_WAIT exhaustion is a real ops issue (Red Hat, Tencent and Baeldung docs).
- **Probes:** Why three messages, not two (both ISNs must be acknowledged; avoid old duplicate SYNs); random ISNs; SYN floods and SYN cookies; the FIN/ACK four-way close and half-close; TIME_WAIT on the **active closer** for 2×MSL (Linux hard-codes 60 s); ephemeral-port exhaustion; fixes (keep-alive/pooling, `tcp_tw_reuse`; `tcp_tw_recycle` was removed in Linux 4.12); RST.
- **Misconceptions:** "TIME_WAIT is on the server." "The handshake exchanges data" (TFO aside). "TIME_WAIT is a bug to disable."
- **Animation [highest value]:** A two-lane sequence diagram with SEQ/ACK numbers ticking. Client and server state-machine badges change (SYN_SENT, SYN_RCVD, ESTABLISHED; FIN_WAIT_1/2, CLOSE_WAIT, LAST_ACK, TIME_WAIT). Then a delayed duplicate segment shows why TIME_WAIT exists.
- **Prereqs:** `cs.tcp-vs-udp`.

#### `cs.tcp-reliability-flow-control`: TCP Reliability and Flow Control
- **Why [S]:** "How TCP keeps data delivery reliable" (Glassdoor). It is the precursor to congestion control, and the source of the most common confusion.
- **Probes:** Sequence numbers, cumulative ACKs, retransmission timeout (RTO from SRTT/RTTVAR), duplicate ACKs, SACK; the receive window (rwnd) and zero-window probes; Nagle + delayed-ACK latency interaction (`TCP_NODELAY`); a byte stream, not messages (framing is the application's job).
- **Misconceptions:** "TCP preserves message boundaries." "Flow control = congestion control." "TCP guarantees delivery" (it guarantees in-order delivery *or* a connection error).
- **Animation [worth it]:** A sliding window over the byte stream with sent-unacked, sendable and blocked regions. The receiver's buffer fills, rwnd shrinks to 0, and the sender stalls. A lost segment triggers 3 dup ACKs and a fast retransmit.
- **Prereqs:** `cs.tcp-handshake-and-teardown`.

#### `cs.tcp-congestion-control`: TCP Congestion Control (Slow Start, AIMD, CUBIC, BBR)
- **Why [judgment → confirmed]:** RFC 5681 material. Asked at networking-heavy, infra and HFT companies, and as the depth probe after flow control.
- **Probes:** Effective window = min(cwnd, rwnd); slow start (exponential per RTT) up to ssthresh; congestion avoidance (+1 MSS/RTT); loss reactions (timeout: cwnd to 1 (RFC 5681 loss window); 3 dup ACKs: fast retransmit + fast recovery halves it, per Reno); Tahoe vs Reno; CUBIC (Linux default); BBR (model-based, not loss-based); initial cwnd 10 (RFC 6928); bufferbloat; why short flows never leave slow start.
- **Misconceptions:** "Slow start is slow" (it is exponential). "The receiver controls congestion." "Loss always means congestion" (wireless).
- **Animation [highest value]:** A live cwnd-vs-time chart. Exponential climb, ssthresh line, linear ramp, triple-dup-ACK halving (sawtooth), timeout collapsing to 1. Then overlay a CUBIC curve and a BBR probe cycle for contrast.
- **Prereqs:** `cs.tcp-reliability-flow-control`.
- **Review note:** Keep Standard length. CUBIC/BBR get one short chapter, not a deep dive. Prioritise slow start, AIMD, flow vs congestion window.

#### `cs.dns-resolution`: DNS Resolution End-to-End
- **Why [S]:** Part of every "type a URL" answer. Resolution flow and TTL caching are standard.
- **Probes:** Stub → recursive resolver (recursive query) → root → TLD → authoritative (iterative referrals); caching layers (browser, OS, resolver) and TTLs; negative caching; why DNS changes "propagate" slowly (no push); lowering TTL before a migration; A/AAAA/CNAME/NS/MX; UDP 53 with TCP fallback (large responses, zone transfers); DoH/DoT; anycast resolvers.
- **Misconceptions:** "The browser asks the root servers directly." "DNS propagation is an active push." "CNAME at the zone apex is fine."
- **Animation [worth it]:** A map of servers with numbered query arrows. The first lookup takes the full chain; a cache-hit replay is a single hop. TTL countdown timers on cached records.
- **Prereqs:** `cs.tcp-vs-udp`.

#### `cs.http-semantics-caching`: HTTP Semantics: Methods, Status Codes, Idempotency, Caching
- **Why [judgment → revised: promoted Tier 2 → Tier 1; PUT vs POST, idempotency, status codes, 304/ETag are constant backend SDE-2 questions]:** Backend interviews constantly ask "PUT vs POST", "is GET idempotent", "what is 304". It overlaps system design, so keep it protocol-level.
- **Probes:** Safe vs idempotent methods; status classes; keep-alive; Cache-Control/ETag/Last-Modified with conditional requests; cookies and statelessness; CORS in one line (it may live in a web domain).
- **Misconceptions:** "POST can't be idempotent." "No-cache means don't cache."
- **Animation [moderate]:** Browser cache freshness timer expires, a revalidation with If-None-Match returns 304. May be better as text plus questions.
- **Prereqs:** `cs.http-1-2-3`.
- **Review note:** Make it Short/Standard with heavy question-card support; animation optional.

#### `cs.http-1-2-3`: HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)
- **Why [S]:** Increasingly common. Head-of-line blocking is the canonical depth probe (Cloudflare, Robin Marx/Smashing, APNIC).
- **Probes:** 1.1 keep-alive, pipelining (rarely deployed) and the 6-connections-per-host workaround; 2 binary framing, stream multiplexing over one TCP connection, HPACK, server push (deprecated by browsers); 2 still suffers TCP-level HOL blocking on loss; 3 = QUIC over UDP, per-stream loss recovery, QPACK, TLS 1.3 built-in, 1-RTT/0-RTT setup, connection migration via connection IDs; real-world gains vary (Cloudflare benchmarks).
- **Misconceptions:** "HTTP/2 eliminated head-of-line blocking" (only at the application layer). "HTTP/3 is always faster." "QUIC is unreliable because it is UDP."
- **Animation [highest value]:** Three lanes loading the same 4 resources. 1.1 queues per connection; 2 interleaves frames on one pipe, and one lost TCP packet freezes all streams; 3 loses one packet and only that stream pauses. Add a handshake-RTT counter per version.
- **Prereqs:** `cs.tcp-reliability-flow-control`, `cs.tls-handshake`.

#### `cs.tls-handshake`: TLS 1.3 Handshake and Certificate Trust
- **Why [judgment → confirmed]:** The "S" in HTTPS is in every URL answer. Security-minded loops ask about forward secrecy and certificate chains. Note: TLS 1.3 is RFC 8446 (2018). The original research cited an RFC 9846 (July 2026) that obsoletes it; **Unverified** (see Review), so cite RFC 8446 and tell authors to check the RFC index for a revision.
- **Probes:** ClientHello with key share, ServerHello + key share, everything after that encrypted (EncryptedExtensions, Certificate, CertificateVerify, Finished): 1-RTT; ECDHE gives forward secrecy (static RSA key exchange removed); asymmetric crypto for auth/key agreement, symmetric AEAD for bulk data; certificate chain to a trusted root, hostname check, revocation (OCSP stapling); SNI (and ECH); 0-RTT resumption replay risk; 1.2 took 2 RTTs.
- **Misconceptions:** "Data is encrypted with the server's public key." "HTTPS hides the domain" (SNI/DNS leak it unless ECH/DoH). "TLS is on top of HTTP."
- **Animation [worth it]:** Message flights with a lock icon appearing mid-handshake. A key-derivation side panel (shared secret, then traffic keys). A certificate chain climbing to the root store.
- **Prereqs:** `cs.tcp-handshake-and-teardown`.

#### `cs.what-happens-when-url`: What Happens When You Type a URL (Capstone)
- **Why [S]:** LinkedIn posts claim it in "80%" of interviews (anecdotal); the alex/what-happens-when repo is famous. Interviewers push into a layer until the candidate runs out of knowledge, so the lesson should link out to each layer's concept.
- **Probes:** URL parse/HSTS, then cache checks, DNS, TCP, TLS, HTTP request, server side (LB, app, DB), response, then parse, CSSOM/DOM, layout, paint, composite. Where does a CDN fit? HTTP/3 changes? Expect the interviewer to pick a layer and keep drilling.
- **Misconceptions:** Skipping caching layers; ordering TLS before TCP for HTTP/1.1–2; forgetting ARP/default gateway at the link layer.
- **Animation [highest value, long-form]:** A journey with a timeline ribbon (ms budget) and one chapter per hop, each ending with "deep dive → `cs.<id>`". This is the concept graph's hub.
- **Prereqs:** `cs.dns-resolution`, `cs.tcp-handshake-and-teardown`, `cs.tls-handshake`, `cs.http-1-2-3`.

#### `cs.b-tree-vs-lsm-tree`: B+Trees vs LSM Trees (Storage Engines)
- **Why [S]:** A recurring storage-engine interview theme ("trace one read, one write, and the background work"). DDIA ch. 3 is the standard reference.
- **Probes:** B+tree: page-oriented, in-place updates, high fan-out so shallow, range scans via leaf links, page splits. LSM: WAL + memtable, flush to immutable SSTables, leveled vs tiered compaction, Bloom filters, tombstones. Read/write/space amplification trade-offs. Examples: InnoDB/Postgres (B-tree) vs RocksDB/Cassandra/LevelDB (LSM). Treat amplification numbers as illustrative.
- **Misconceptions:** "LSM is always faster for writes" (compaction debt, write stalls). "B-trees don't need a WAL." "Deletes free space immediately in LSM."
- **Animation [highest value]:** Split screen. B+tree: an insert descends 3 levels and splits a leaf. LSM: writes fill the memtable, flush to L0, and compaction merges sorted runs downward. A point read checks the memtable, then Bloom filters, then the SSTables, with an amplification counter.
- **Prereqs:** `cs.write-ahead-logging`. Coordinate with `sql.b-tree-index` (that one is about usage; this one is about the engine).

---

---

## 3. Tier 2: Strong (13)

#### `cs.page-replacement-policies`: Page Replacement: LRU, CLOCK and Belady
- **Why [S]:** Campus/MCQ staple. Also the bridge to cache-eviction design (LRU cache is a DSA classic).
- **Probes:** OPT as a bound, FIFO, LRU, why true LRU is too expensive so CLOCK approximates it; dirty-page cost; Belady's anomaly (one line); Linux active/inactive lists.
- **Misconceptions:** "OS uses exact LRU."
- **Animation [worth it]:** A reference string replayed under FIFO/LRU/CLOCK with fault counters; the clock hand sweeping reference bits.
- **Prereqs:** `cs.page-faults-demand-paging`.

#### `cs.mmap-and-page-cache`: mmap, the Page Cache and Buffered I/O
- **Why [S]:** Blind: asked at LinkedIn. Central to "why is my second read fast" and DB-vs-OS caching debates.
- **Probes:** read() copies from the page cache to the user buffer; mmap maps page-cache pages directly; dirty pages and writeback; O_DIRECT (why DBs use it); fsync vs page cache; shared vs private mappings; mmap pitfalls for databases (SIGBUS on I/O error, lack of control).
- **Misconceptions:** "write() hits disk." "mmap is always faster than read."
- **Animation [worth it]:** File blocks, page cache, user buffer: read() copy vs mmap's shared frames; dirty-page writeback by flusher threads.
- **Prereqs:** `cs.page-faults-demand-paging`, `cs.file-systems-inodes`.

#### `cs.file-systems-inodes`: File Systems: Inodes, Directories, Links and Journaling
- **Why [S]:** "File systems" is in every OS topic list. Hard vs soft link is a classic.
- **Probes:** inode (metadata + block pointers; no filename); directories as name-to-inode maps; hard vs symbolic links; deleting an open file (link count vs open refs); journaling (metadata vs data mode, crash consistency); atomic rename + fsync(dir) for safe file replace; file descriptors vs open file descriptions.
- **Misconceptions:** "The filename is stored in the inode." "rm frees space immediately."
- **Animation [worth it]:** Path resolution `/a/b.txt` walks inodes and directory blocks; a hard link adds a second name to the same inode, while a symlink points to a path; a crash mid-write is fixed by journal replay.
- **Prereqs:** `cs.user-kernel-mode-syscalls`.

#### `cs.io-models-epoll`: Blocking vs Non-blocking I/O and epoll (Event Loops)
- **Why [judgment → confirmed]:** The C10K problem and select/poll/epoll scaling (Kerrisk, Julia Evans, Stenberg). It explains Node/nginx/Netty and how async/await works under the hood.
- **Probes:** Blocking, non-blocking, multiplexed, async (io_uring); select/poll are O(n) per call vs epoll's ready-list; level- vs edge-triggered (with ET you must drain until EAGAIN); never block the event loop; thread-per-connection vs event loop trade-offs.
- **Misconceptions:** "Async = multithreaded." "epoll makes the I/O itself non-blocking."
- **Animation [worth it]:** 10k sockets: a thread-per-connection memory/switch meter vs one loop pulling ready fds from the epoll ready list.
- **Prereqs:** `cs.user-kernel-mode-syscalls`, `cs.context-switch`.

#### `cs.atomics-cas-memory-ordering`: Atomics, CAS and Memory Ordering
- **Why [judgment → revised: too deep for 2–8 yr audience; demoted Tier 1 → Tier 2, scope trimmed to CAS, volatile/visibility, check-then-act]:** The senior/infra/HFT differentiator. Sources describe release/acquire publication and its subtleties. Double-checked locking and `volatile` come up in Java/C++ loops.
- **Probes:** Compare-and-swap loops; ABA; why compilers *and* CPUs reorder; happens-before; x86-TSO (only store→load reordering is visible) vs weaker ARM; acquire/release publish patterns; Java `volatile` (visibility plus ordering under the JMM; not atomic compound ops); C++ `seq_cst` default; broken double-checked locking pre-Java 5.
- **Misconceptions:** "volatile makes `++` atomic." "Code passing on x86 is correct" (it may break on ARM/Apple Silicon). "Lock-free = faster."
- **Animation [worth it]:** Two cores with store buffers. Core 0 writes data then flag; without a release fence, core 1 sees the flag before the data. Then add a release/acquire pair and show the ordering edge. Mark the uncertain hardware specifics in `notes`.
- **Prereqs:** `cs.race-conditions-critical-sections`, `cs.cpu-cache-hierarchy`.
- **Review note:** Demoted to Tier 2. Teach: CAS loop, ABA in one line, Java `volatile` and double-checked locking, "works on x86 but not ARM" as a warning. Store-buffer/acquire-release hardware detail goes in step `notes` only.

#### `cs.false-sharing-cache-coherence`: Cache Coherence (MESI) and False Sharing
- **Why [judgment → confirmed]:** Kernel docs and HFT/perf loops. The demo is surprising: there are no shared variables, yet threads slow each other down.
- **Probes:** MESI states; invalidation traffic; independent counters on one 64-byte line; padding/`alignas`/`@Contended`; padding has a cost too (kernel doc caveat).
- **Misconceptions:** "No shared variables means no contention."
- **Animation [highest value]:** Two cores ping-ponging one cache line with the M/S/I state flipping each write; then padding splits them and the throughput meter jumps.
- **Prereqs:** `cs.cpu-cache-hierarchy`.

#### `cs.thread-pools-and-concurrency-models`: Thread Pools, Executors and Sizing (CPU-bound vs I/O-bound)
- **Why [judgment → added in review]:** SDE-2 loops ask "how would you size a thread pool", "what happens when the queue is full", "thread per request vs pool vs event loop". Missing from the original research; the most common applied-concurrency question after locks.
- **Probes:** Why pools (thread creation and memory cost, bounded concurrency); core/max size and queue choice (unbounded queue hides overload); rejection policies; sizing: about N cores for CPU-bound, more for I/O-bound (wait/compute ratio; Little's law); deadlock from pool starvation (task waiting on another task in the same pool); virtual threads/goroutines as the alternative (Java 21).
- **Misconceptions:** "More threads = more throughput." "An unbounded queue is safe."
- **Animation [worth it]:** Tasks arriving at a pool with a queue; throughput vs thread count curve rising then falling from context-switch overhead and contention.
- **Prereqs:** `cs.context-switch`, `cs.mutex-semaphore-condvar`. Cross-link `py.threads-vs-processes-vs-asyncio`.

#### `cs.deadlock-livelock-starvation`: Liveness Failures: Livelock, Starvation, Priority Inversion
- **Why [S]:** Mars Pathfinder is the famous story (Cornell/CMU write-ups); a frequent "tell me a concurrency war story" prompt. Merges priority inversion here instead of a separate Tier 3 item.
- **Probes:** Livelock (both back off forever), starvation (unfair locks, writers in RW locks), priority inversion and inheritance (the Pathfinder mutex had inheritance disabled).
- **Misconceptions:** "Priority inheritance removes inversion" (it bounds it).
- **Animation [worth it]:** Low/medium/high priority timelines: medium preempts low while high waits on low's mutex; replay with inheritance.
- **Prereqs:** `cs.deadlock`.

#### `cs.containers-namespaces-cgroups`: How Containers Work: Namespaces and cgroups
- **Why [judgment → confirmed]:** Very common in backend/infra conversations ("container vs VM"). It is OS knowledge applied.
- **Probes:** PID/net/mount/UTS/user namespaces; cgroups for CPU/memory limits (OOM kill at limit); shared kernel vs VM hypervisor; overlay filesystems; why the JVM/Go once misread CPU counts in containers.
- **Misconceptions:** "Containers are lightweight VMs." "Container isolation is as strong as a VM's."
- **Animation [worth it]:** One kernel, several processes each given a namespace "lens" showing a different PID 1/filesystem; a cgroup memory gauge hitting its limit and triggering the OOM killer.
- **Prereqs:** `cs.process-vs-thread`, `cs.user-kernel-mode-syscalls`.

#### `cs.ip-addressing-routing-nat`: IP Addressing, Subnets, Routing, ARP and NAT
- **Why [S]:** CN rounds (DHCP named in the PubMatic report); essential to cloud networking (VPC CIDRs).
- **Probes:** CIDR and subnet masks; longest-prefix match; default gateway; ARP; DHCP DORA; NAT/PAT port mapping and why it breaks inbound connections; private ranges; IPv6 in one line.
- **Misconceptions:** "MAC addresses are routed end-to-end." Classful addressing (obsolete).
- **Animation [worth it]:** A packet leaving a laptop: ARP for the gateway, then the NAT table rewriting the source ip:port, then routers doing longest-prefix-match hops.
- **Prereqs:** `cs.network-layers-model`.

#### `cs.garbage-collection`: Garbage Collection: Tracing, Generational, Stop-the-World
- **Why [S]:** JVM/GC interview banks (Oracle docs, TheServerSide); GC pauses are a production concern.
- **Probes:** Reference counting (cycles; Python adds a cycle collector, so cross-link `py.python-memory-model-refcount-gc`) vs tracing mark-sweep/compact; the generational hypothesis; minor vs major GC; STW vs concurrent (write barriers, tri-colour marking); G1/ZGC pause targets (ZGC sub-ms; most HotSpot collectors except ZGC were generational, with generational ZGC arriving in JDK 21; state the version); memory leaks in GC languages.
- **Misconceptions:** "GC languages can't leak." "Calling System.gc() helps."
- **Animation [highest value]:** Heap graph: roots, marking spreads (tri-colour), sweep; then young-gen survivors age into old-gen.
- **Prereqs:** `cs.memory-layout-stack-heap`.

#### `cs.ipc-mechanisms`: Inter-Process Communication: Pipes, Sockets, Shared Memory, Signals
- **Why [judgment → confirmed] (question-only / Short; Tier 2):** Common in Naukri/Unstop banks; signals explain SIGTERM vs SIGKILL in deploys.
- **Probes:** Pipe/FIFO, Unix domain socket, shared memory + semaphore, message queues; signal delivery, handlers (async-signal-safety), SIGTERM vs SIGKILL, SIGCHLD reaping, graceful shutdown in containers (PID 1 issue).
- **Misconceptions:** "kill always kills." "Shared memory needs no sync."
- **Animation [moderate]:** `ls | grep` pipe buffer filling and blocking; signal arrival interrupting a program. Could be shorter.
- **Prereqs:** `cs.fork-exec-copy-on-write`.

#### `cs.endianness-and-number-representation`: Integers, Two's Complement, Floating Point and Endianness
- **Why [judgment → revised: question-only per CONCEPT_PRIORITIES; keep as cs.q items plus a Short animation only if cheap]:** `0.1 + 0.2 != 0.3`, integer overflow and byte order on the wire come up in practical coding interviews.
- **Probes:** Two's complement overflow; IEEE-754 (sign/exponent/mantissa, why money is not stored as float); big vs little endian, network byte order.
- **Misconceptions:** "Floats are imprecise randomly" (deterministic rounding).
- **Animation [worth it]:** Bit boxes: 0.1 expanding into a repeating binary fraction; bytes flipping order on the wire.
- **Prereqs:** none.

---

## 3b. Owned by another domain (do NOT create in `cs.`)

Kept for reference so the owner domain can reuse the research.

#### ~~`cs.acid-transactions`~~ [OWNED ELSEWHERE]: ACID Transactions
- **Why [judgment → revised: owned by sql.acid-transactions per CONCEPT_PRIORITIES §2; do NOT create in cs.]:** "What are ACID properties" appears verbatim in GfG reports. It is the most common DBMS opener.
- **Probes:** What each letter *actually* means. A = all-or-nothing via undo/abort. C = app invariants and constraints (the "odd one out"). I = concurrency control and levels. D = WAL + fsync. ACID vs BASE; how a distributed transaction (2PC) differs.
- **Misconceptions:** "Consistency = CAP consistency." "Durable = replicated." "All databases are fully serializable by default."
- **Animation [moderate]:** A bank transfer debit/credit with a crash mid-way: show what each property guarantees. Shorter lesson; much of the depth lives in the children concepts.
- **Prereqs:** none.
- **Review note:** **Do not create this ID.** Research retained for the owner domain only; link to the owner from cs lessons (e.g. cs.b-tree-vs-lsm-tree links sql.wal-and-durability).

#### ~~`cs.isolation-levels-anomalies`~~ [OWNED ELSEWHERE]: Isolation Levels and Read/Write Anomalies
- **Why [judgment → revised: owned by sql.isolation-levels per CONCEPT_PRIORITIES §2; do NOT create in cs.]:** A frequent burn point. The PostgreSQL docs explicitly differ from the SQL standard (RR prevents phantoms in PG; write skew needs SERIALIZABLE/SSI).
- **Probes:** Dirty read, non-repeatable read, phantom, lost update, write skew (doctor on-call example), read skew; the standard RU/RC/RR/SERIALIZABLE matrix vs real engines (Postgres default READ COMMITTED; RR = snapshot isolation; SERIALIZABLE = SSI with retries; MySQL InnoDB default REPEATABLE READ, consistent-snapshot reads plus next-key locks for locking reads); `SELECT … FOR UPDATE`; retry on serialization failure.
- **Misconceptions:** "REPEATABLE READ means serializable enough." "Snapshot isolation is serializable." "Higher isolation is free."
- **Animation [highest value]:** Two transaction timelines interleaving against a small table. Each anomaly is replayed as a scenario; then the same schedule runs under a stronger level, where it either blocks or aborts. The write-skew chapter shows two doctors both going off call.
- **Prereqs:** `cs.acid-transactions`.
- **Review note:** **Do not create this ID.** Research retained for the owner domain only; link to the owner from cs lessons (e.g. cs.b-tree-vs-lsm-tree links sql.wal-and-durability).

#### ~~`cs.mvcc`~~ [OWNED ELSEWHERE]: Multi-Version Concurrency Control
- **Why [judgment → revised: owned by sql.mvcc per CONCEPT_PRIORITIES §2; do NOT create in cs.]:** Senior backend loops probe the costs of MVCC (vacuum, undo-log scans), per prep sources.
- **Probes:** Readers don't block writers; snapshots (Postgres xmin/xmax tuple versions in the heap plus VACUUM/bloat; InnoDB in-place update plus undo-log chains and purge); long-running transactions preventing cleanup; transaction-ID wraparound (Postgres); how SI is built on MVCC; write-write conflicts.
- **Misconceptions:** "MVCC means no locks." "MVCC = serializable." "Deleted rows are gone immediately."
- **Animation [highest value]:** A row's version chain growing as T1, T2 and T3 update it, with each reader's snapshot as a coloured window choosing which version is visible. Then an old open transaction pins dead versions until it ends and vacuum can sweep them.
- **Prereqs:** `cs.isolation-levels-anomalies`.
- **Review note:** **Do not create this ID.** Research retained for the owner domain only; link to the owner from cs lessons (e.g. cs.b-tree-vs-lsm-tree links sql.wal-and-durability).

#### ~~`cs.write-ahead-logging`~~ [OWNED ELSEWHERE]: Write-Ahead Logging and Crash Recovery
- **Why [judgment → revised: owned by sql.wal-and-durability per CONCEPT_PRIORITIES §2; do NOT create in cs.]:** Prep sources flag the trap of tying the WAL to LSM trees. The WAL is how Durability and Atomicity actually work.
- **Probes:** The log record goes to stable storage before the dirty page; commit = log flushed (fsync), pages written later; group commit; checkpoints bound recovery time; redo vs undo; ARIES in one paragraph (analysis/redo/undo, LSNs); WAL as the replication stream (Postgres streaming replication, MySQL binlog is a different log); `synchronous_commit=off` trade-off.
- **Misconceptions:** "Commit writes the table pages to disk." "WAL is an LSM thing." "fsync is cheap" / "write() means durable".
- **Animation [worth it]:** Buffer pool pages, WAL tail and disk. An update appends a log record; commit flushes the log; a crash happens; recovery replays the log from the checkpoint and undoes the uncommitted transaction.
- **Prereqs:** `cs.acid-transactions`, `cs.file-systems-inodes` (fsync).
- **Review note:** **Do not create this ID.** Research retained for the owner domain only; link to the owner from cs lessons (e.g. cs.b-tree-vs-lsm-tree links sql.wal-and-durability).

#### ~~`cs.normalization`~~ [OWNED ELSEWHERE]: Normalization (1NF to BCNF) and When to Denormalize
- **Why [judgment → revised: owned by sql.normalization-and-keys per CONCEPT_PRIORITIES §2; do NOT create in cs.]:** Named in GfG ("normalization, 1NF") and GlobalLogic reports; a high-frequency campus topic. Keep it practical (anomalies, BCNF intuition, denormalizing for reads).
- **Probes:** Update/insert/delete anomalies; functional dependencies; 2NF/3NF/BCNF intuition; denormalization trade-offs.
- **Misconceptions:** "More normal is always better."
- **Animation [moderate]:** A messy table splitting into related tables as each anomaly is demonstrated. Possibly better owned by the `sql.` domain; coordinate.
- **Prereqs:** none.
- **Review note:** **Do not create this ID.** Research retained for the owner domain only; link to the owner from cs lessons (e.g. cs.b-tree-vs-lsm-tree links sql.wal-and-durability).

#### ~~`cs.buffer-pool-and-query-execution`~~ [OWNED ELSEWHERE]: How a Query Executes: Parser, Planner, Buffer Pool
- **Why [judgment → revised: owned by sql.pages-and-buffer-pool per CONCEPT_PRIORITIES §2; do NOT create in cs.]:** Ties the DB concepts together ("what happens when you run a SELECT").
- **Probes:** Parse, then plan (cost-based, statistics), then the iterator/volcano model, then page fetch via the buffer pool (eviction, dirty pages); why stale statistics produce bad plans; `EXPLAIN`.
- **Misconceptions:** "SQL executes in the written order."
- **Animation [worth it]:** A query tree pulling rows upward while pages move into the buffer pool. Coordinate with `sql.`.
- **Prereqs:** `cs.b-tree-vs-lsm-tree`.
- **Review note:** **Do not create this ID.** Research retained for the owner domain only; link to the owner from cs lessons (e.g. cs.b-tree-vs-lsm-tree links sql.wal-and-durability).

#### ~~`cs.cdn-and-anycast`~~ [OWNED ELSEWHERE]: CDNs, Anycast and Edge Caching (protocol view)
- **Why [judgment → revised: owned by sd.cdn per CONCEPT_PRIORITIES §2; do NOT create in cs.]:** It appears in every URL answer. Coordinate with system-design; keep this to the DNS/anycast/TLS-termination mechanics, or drop it if system-design owns it.
- **Animation [moderate]:** A user routed to the nearest PoP; cache hit vs miss to origin.
- **Prereqs:** `cs.dns-resolution`.

---
- **Review note:** **Do not create this ID.** Research retained for the owner domain only; link to the owner from cs lessons (e.g. cs.b-tree-vs-lsm-tree links sql.wal-and-durability).

---

## 4. Tier 3: Niche/optional (15)

| ID | Title | Why optional | Animation? |
|---|---|---|---|
| `cs.numa` | NUMA and Memory Locality | HFT/DB-perf only; local vs remote node latency | Yes, small |
| `cs.cpu-pipelining-branch-prediction` | Pipelining and Branch Prediction | The "sorted array is faster" SO classic; perf roles | Yes |
| `cs.simd-vectorization` | SIMD/Vectorization basics | Perf/ML infra only | Text |
| `cs.io-uring` | io_uring and Completion-Based I/O | Modern Linux (5.1+); infra niche | Yes (rings) |
| `cs.zero-copy-sendfile` | Zero-Copy I/O (sendfile, splice) | Kafka/nginx follow-up | Yes, short |
| `cs.aries-recovery` | ARIES Recovery in Depth | DB-engine roles; Tier 1 WAL covers the basics | Yes |
| `cs.linkers-loaders` | Linking, Loading and Dynamic Libraries | Systems roles; "DLL hell", PLT/GOT | Text-leaning |
| `cs.lock-free-data-structures` | Lock-Free Queues, ABA, Hazard Pointers | Senior C++/HFT; risky to over-teach | Yes |
| `cs.quic-internals` | QUIC Internals (connection IDs, loss recovery) | Only if HTTP/3 depth is demanded | Yes |
| `cs.ipv6-basics` | IPv6 Essentials | Rarely probed; one-liners usually suffice | Text |

---
| `cs.two-phase-locking` | Locking in Databases: 2PL, Row Locks, Gap Locks | Demoted from Tier 2; InnoDB-deep, sql owns isolation/deadlocks (detail retained in the appendix below) | Maybe |
| `cs.spinlock-mutex-futex` | Spinlocks vs Mutexes (and futexes) | Demoted from Tier 2; systems/HFT niche, one chapter of mutex lesson | Short |
| `cs.sockets-and-ports` | Sockets, Ports and the Accept Queue | Demoted from Tier 2; SYN/accept queue and 5-tuple myth | Short |
| `cs.compilation-interpretation-jit` | Compilers, Interpreters and JIT | Demoted from Tier 2; low direct frequency, question-only candidate | Text |
| `cs.virtual-memory-sharing-huge-pages` | Shared mappings, overcommit, huge pages | Not standalone; merged as a chapter of `cs.tlb` | Short |

### Appendix: retained detail for demoted items

#### `cs.two-phase-locking`: Locking in Databases: 2PL, Row Locks, Gap Locks
- **Why [judgment → revised: demoted Tier 2 → Tier 3; gap locks are InnoDB-deep; sql owns isolation/deadlocks]:** The pessimistic counterpart to MVCC; DB deadlocks; `FOR UPDATE`.
- **Probes:** Shared/exclusive locks; strict 2PL gives serializability; lock granularity and escalation; InnoDB gap/next-key locks preventing phantoms; optimistic concurrency (version column) vs pessimistic locking; DB deadlock detection.
- **Misconceptions:** "2PL = two-phase commit." "Row locks prevent phantoms."
- **Animation [worth it]:** Growing/shrinking-phase lock count graph per transaction; a gap lock blocking an insert into a range.
- **Prereqs:** `cs.isolation-levels-anomalies`, `cs.deadlock`.

#### `cs.spinlock-mutex-futex`: Spinlocks vs Mutexes (and futexes)
- **Why [judgment → revised: demoted Tier 2 → Tier 3; systems/HFT niche; one chapter inside cs.mutex-semaphore-condvar]:** A follow-up to mutex questions at systems/HFT shops.
- **Probes:** Busy-wait vs sleep; when spinning wins (short critical sections, multicore); adaptive mutexes; Linux futex fast path in user space vs syscall on contention; why never spin on a single core; lock convoys.
- **Misconceptions:** "Spinlocks are always bad." "Every mutex lock is a syscall."
- **Animation [worth it]:** Uncontended lock = one CAS in user space; contended = futex_wait syscall and the sleep queue.
- **Prereqs:** `cs.mutex-semaphore-condvar`, `cs.atomics-cas-memory-ordering`.

#### `cs.sockets-and-ports`: Sockets, Ports and the Accept Queue
- **Why [judgment → revised: demoted Tier 2 → Tier 3; accept-queue detail is niche; "65k connections" myth goes in a tcp-handshake chapter]:** Explains "address already in use", backlog, and SO_REUSEADDR/SO_REUSEPORT. Bridges to epoll.
- **Probes:** bind/listen/accept/connect; 5-tuple uniqueness; SYN queue vs accept queue (backlog); ephemeral ports; SO_REUSEPORT load spreading.
- **Misconceptions:** "A server can only have 65k connections" (the limit is per 5-tuple, not per listening port).
- **Animation [worth it]:** Server socket with SYN and accept queues filling under load; each accepted connection gets a new socket with the same local port.
- **Prereqs:** `cs.tcp-handshake-and-teardown`.

#### `cs.compilation-interpretation-jit`: Compilers, Interpreters and JIT
- **Why [judgment → revised: demoted Tier 2 → Tier 3 / question-only; low direct frequency]:** Low frequency as a direct question; it underpins "why is Python slow", "JVM warm-up" and "what is bytecode". One compact lesson instead of compiler-theory sprawl.
- **Probes:** Lex, parse, AST, IR, optimize, codegen; AOT vs interpreter vs bytecode VM vs tiered JIT (profiling, deopt); static vs dynamic linking in one chapter; why warm-up affects benchmarks.
- **Misconceptions:** "Interpreted languages have no compilation step." "JIT is always slower than AOT."
- **Animation [worth it]:** `a = b + c` flowing through the pipeline stages; a hot loop counter crossing a JIT threshold and being swapped for native code.
- **Prereqs:** none.

#### `cs.virtual-memory-sharing-huge-pages`: Shared Memory Mappings, Overcommit and Huge Pages
- **Why [judgment → revised: not a standalone concept; merge as a chapter of cs.tlb]:** The follow-up layer for DB/infra interviews (Postgres shared_buffers, THP warnings in Redis/Mongo docs). Optional merge into `cs.tlb`.
- **Probes:** Shared libraries mapped once; overcommit modes; transparent huge pages latency spikes; TLB reach math.
- **Animation [moderate]:** TLB reach with 4 KB vs 2 MB pages.
- **Prereqs:** `cs.tlb`.


---

## 5. Fluff / skip list

- **Banker's algorithm arithmetic**: campus MCQ drill; in practice, lock ordering or detection is used. One sentence in `cs.deadlock` is enough.
- **Gantt-chart/average-waiting-time computation**: MCQ-only. Teach scheduling trade-offs qualitatively.
- **Disk-arm scheduling (SCAN, C-LOOK, SSTF)**: an HDD-era textbook topic, essentially never asked outside campus MCQs.
- **x86 segmentation details / segmentation-with-paging**: obsolete in 64-bit long mode (flat segments).
- **Peterson's/Bakery/Dekker algorithms in depth**: historical; broken on modern CPUs without fences. Mention them as a memory-ordering anecdote only.
- **Monolithic vs microkernel essays**: occasionally asked as a definition and has low signal. A Q card at most.
- **OSI session/presentation layer trivia**: no real protocol mapping. Teach the TCP/IP model.
- **Classful IP addressing (Class A/B/C)**: obsolete since CIDR (1993).
- **CRC/Hamming code computation, CSMA/CD, token ring, Go-Back-N/Selective Repeat window math**: data-link textbook content; not asked in SWE loops.
- **4NF/5NF/DKNF, relational algebra/calculus, ER-diagram notation**: academic. Stop normalization at BCNF intuition.
- **RAID level memorization**: rarely asked; storage-specialist only.
- **LL/LR parse tables, DFA minimization, theory of computation**: compiler-course content with no SWE interview signal.
- **Exact latency numbers to the nanosecond**: HN consensus is orders of magnitude; hardware varies.
- **Thread-library API trivia (pthread attr flags)**: a reference lookup, not a concept.
- **Every dining-philosophers variant**: one as a mental model inside `cs.deadlock`, not its own concept.

---

## 6. Interview question seeds (`cs.q.<slug>`)

1. `cs.q.count-plus-plus-two-threads`: Two threads each run `count++` 1M times; why isn't the result 2M, and what are three ways to fix it? (→ race conditions, atomics)
2. `cs.q.malloc-1gb-succeeds`: Why can `malloc(1 GB)` succeed on a machine with 512 MB free, and when does it actually fail? (→ demand paging, overcommit, OOM)
3. `cs.q.tlb-after-context-switch`: What happens to the TLB when the OS switches between two processes? Between two threads of the same process? (→ TLB, PCID)
4. `cs.q.binary-semaphore-vs-mutex`: Is a binary semaphore the same as a mutex? Give a case where swapping one for the other is a bug. (→ ownership)
5. `cs.q.while-not-if-condvar`: Why must a condition-variable wait be wrapped in a `while` loop? (→ spurious wakeups, Mesa semantics)
6. `cs.q.time-wait-port-exhaustion`: A service making many short outbound HTTP calls starts failing with "cannot assign requested address". Diagnose and fix. (→ TIME_WAIT, pooling)
7. `cs.q.flow-vs-congestion-control`: What is the difference between TCP flow control and congestion control, and which window wins? (→ min(cwnd, rwnd))
8. `cs.q.http2-hol-blocking`: HTTP/2 multiplexes streams; why can one lost packet still stall all of them, and how does HTTP/3 fix that? (→ QUIC)
9. `cs.q.dns-change-not-visible`: You changed a DNS record an hour ago; some users still hit the old IP. Why, and how should you have planned it? (→ TTL, caching)
10. `cs.q.write-skew-on-call`: Two doctors both go off call concurrently under REPEATABLE READ in Postgres; why did the invariant break, and what fixes it? (→ SI vs SERIALIZABLE, FOR UPDATE)
11. `cs.q.commit-without-writing-table`: How can a database acknowledge a commit before the table pages are on disk without losing data on a crash? (→ WAL, fsync)
12. `cs.q.lsm-vs-btree-workload`: For a write-heavy time-series ingest vs a read-heavy OLTP app, which storage engine do you pick and why? (→ amplification)
13. `cs.q.column-vs-row-traversal`: Why is summing a 2-D array row-by-row much faster than column-by-column in C/Java? (→ cache lines, locality)
14. `cs.q.fork-in-redis-memory-spike`: Redis RSS nearly doubles during BGSAVE on a write-heavy instance. Why? (→ fork + COW)
15. `cs.q.zombie-vs-orphan`: What are zombie and orphan processes, and what should a parent (or container PID 1) do about them? (→ wait, SIGCHLD, init)

---

## 7. Sources

(Read via search-result content; WebFetch was blocked by the network policy for teamblind.com, leetcode.com and pages.cs.wisc.edu.)

Frequency / interview-experience signals
- https://www.teamblind.com/post/how-common-are-os-questions-in-big-tech-swe-interviews-ktobhfhk: Blind thread; OS rare in general big-tech loops, "maybe infra roles"; threading questions more likely.
- https://www.teamblind.com/post/interview-questions-seti-sre-devops-rlwhkofv: Blind; virtual memory/memory mapping asked at LinkedIn; trading firms ask Linux, TCP and VM.
- https://www.geeksforgeeks.org/amazon-interview-experience-for-sde-1-on-campus-5/amp/: Amazon campus MCQs mostly DS + OS, some networking/DBMS.
- https://www.geeksforgeeks.org/?p=484205: Citrix R&D report; thrashing, multithreading, process scheduling.
- https://www.geeksforgeeks.org/?p=335010: OFSS report; DBMS/OS/DSA/CN MCQ section.
- https://www.geeksforgeeks.org/oracle-interview-experience-for-server-technology-on-campus/amp/: Oracle campus; OS deadlock/scheduling/VM, normalization.
- https://clear.glassdoor.nl/Interview/GlobalLogic-Interview-Questions-E23009_P27.htm: SQL, normalization, indexing, transactions in an OA.
- https://www.glassdoor.ca/Interview/general-OS-knowledge-difference-between-mutex-semaphore-process-vs-thread-explain-differences-between-process-thread-do-QTN_1538439.htm: verbatim "mutex vs semaphore, process vs thread".
- https://www.naukri.com/code360/library/important-subjects-to-crack-interviews-of-product-based-companies: product companies test OS/DBMS/CN beyond DSA.
- https://www.geeksforgeeks.org/?p=1023282: "21 days to prepare CS core subjects" placement syllabus (OS, DBMS, CN).
- https://in.linkedin.com/in/sah1l: anecdotal "~90% of OS asks" = processes/threads/context switch/thread safety.
- https://www.naukri.com/blog/operating-system-interview-questions/: 45-question OS bank (topic distribution).
- https://hyring.com/jobseeker-toolkit/interview-questions/technical/operating-systems: 2026 OS bank incl. COW, microkernel.
- https://www.golinuxcloud.com/operating-system-interview-questions/: backend loops stop at process/thread, VM, deadlock.
- https://leetcode.com/discuss/post/7338371/essential-cs-fundamentals-topics-for-int-38ni/: CS fundamentals topic list (title/snippet only).
- https://leetcode.com/discuss/interview-question/3293671/Advanced-Operating-Systems-FAANG-Interview-Questions-2023/: advanced OS FAANG list (snippet).
- https://github.com/topics/cs-fundamentals: placement-prep repos (OS/DBMS/CN/OOP) showing the typical syllabus.
- https://github.com/shahzaneer/Interview-Prep-Fresh-Grads (via awesome.ecosyste.ms): fresh-grad core-subject repo.

URL question
- https://github.com/alex/what-happens-when: canonical deep walkthrough.
- https://dev.to/antonfrattaroli/what-happens-when-you-type-googlecom-into-a-browser-and-press-enter-39g8: interviewers push until the candidate hits their knowledge limit.
- https://in.linkedin.com/in/manorjn: anecdotal "asked in 80% of my interviews".

Curricula
- https://teachyourselfcs.com/: OSTEP, Berkeley CS162; Kurose & Ross, Stanford CS144; Red Book, CS186.

Networking
- https://www.rfc-editor.org/rfc/rfc5681.txt: current TCP congestion-control spec (slow start, CA, fast retransmit/recovery).
- https://www.rfc-editor.org/rfc/rfc2001: obsolete precursor; cwnd vs advertised window min().
- https://www.wikipedia.org/wiki/TCP_Reno: Tahoe vs Reno behaviour.
- https://www.baeldung.com/cs/cost-time-wait-server-side: purpose and cost of TIME_WAIT.
- https://intl.cloud.tencent.com/document/product/214/10328: client-side TIME_WAIT accumulation, fixes.
- https://access.redhat.com/node/667153: reducing TIME_WAIT sockets.
- https://blog.cloudflare.com/http-3-vs-http-2/: HOL blocking; mixed real-world H3 gains.
- https://smashingmagazine.com/2021/08/http3-core-concepts-part1/: Robin Marx, HTTP/3 core concepts.
- https://calendar.perfplanet.com/2020/head-of-line-blocking-in-quic-and-http-3-the-details/: HOL blocking details.
- https://datatracker.ietf.org/doc/html/rfc9846: claimed TLS 1.3 revision (July 2026); UNVERIFIED, RFC 8446 is the long-standing TLS 1.3 spec.
- https://www.cloudflare.com/learning/ssl/ssl-vs-tls/: TLS handshake overview.
- https://www.cloudflare.com/learning/dns/what-is-recursive-dns: recursive resolver, caching, TTL.
- https://learn.microsoft.com/windows-server/networking/dns/queries-lookups: recursive vs iterative queries.
- https://jvns.ca/blog/2017/06/03/async-io-on-linux--select--poll--and-epoll/: select/poll/epoll scaling numbers.
- https://www.man7.org/training/download/lusp_epoll_slides-mkerrisk-man7.org.pdf: Kerrisk; level vs edge triggered.
- https://daniel.haxx.se/docs/poll-vs-select.html: event-based APIs vs poll/select.

Databases
- https://www.postgresql.org/docs/current/transaction-iso.html: PG isolation matrix; RR prevents phantoms; retries.
- https://wiki.postgresql.org/wiki/SSI: write skew; SSI in SERIALIZABLE.
- https://arxiv.org/pdf/1208.4179: Serializable Snapshot Isolation in PostgreSQL (Ports & Grittner).
- https://prachub.com/resources/b-tree-vs-lsm-tree-for-database-interviews-reads-writes-compaction-and-amplification: B+tree vs LSM interview framing; WAL ≠ LSM trap.
- https://codemia.io/courses/system_design_fundamentals/database_indexing_and_storage_mechanisms: MVCC costs (vacuum/undo).
- https://www.yugabyte.com/blog/a-busy-developers-guide-to-database-storage-engines-advanced-topics/: storage engine trade-offs.

Hardware / concurrency / runtimes
- https://news.ycombinator.com/item?id=4047623: HN on latency numbers; "measure, don't memorize"; L1 is about 4–5 cycles.
- https://gist.github.com/jboner/2841832: latency numbers gist.
- https://lwn.net/Articles/250967/: Drepper, "What every programmer should know about memory".
- https://www.earthli.com/news/view_article.php?id=4301: 2021 review; Drepper still mostly accurate.
- https://docs.kernel.org/next/kernel-hacking/false-sharing.html: false sharing; padding has costs.
- https://algomaster.io/learn/operating-systems/memory-ordering-and-false-sharing: release/acquire publication subtleties.
- https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html: Mars Pathfinder priority inversion.
- https://en.wikipedia.org/wiki/Fork_(system_call): fork + COW on Linux.
- https://www.tutorialspoint.com/zombie-and-orphan-processes-in-linux: zombie vs orphan.
- https://docs.oracle.com/en/java/javase/17/gctuning/garbage-collector-implementation.html: HotSpot generational collectors.
- https://www.theserverside.com/feature/Java-garbage-collection-interview-questions-and-answers/: GC interview questions.

Judgment notes: the tiering inside Tier 1, the animation-worthiness calls, the version facts (EEVDF in Linux 6.6, `tcp_tw_recycle` removed in 4.12, generational ZGC in JDK 21, initial cwnd 10 per RFC 6928, InnoDB RR default) and the misconception lists draw on expert knowledge, not the sources above. Authors should re-verify them and put them in step `notes`.
