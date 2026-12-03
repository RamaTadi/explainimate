# Core Computer Science (`cs`) — curriculum draft

Conventions: all concept ids carry the prefix `cs.`; in the **prereqs** column the prefix is omitted for brevity (`process-vs-thread` = `cs.process-vs-thread`). Question seeds are tagged F (fresher), M (mid), S (senior). Questions get ids `cs.q.<slug>`. `sql.*` references are to the SQL domain's ids (names to be reconciled with the SQL draft). Existing content in `content/core-cs/`: none (only `domain.json`), so every "maps to existing" is `—`.

## Audience & scope
- Serves a complete beginner / fresher preparing for campus and service/product-company loops (OS, networks, DBMS, OOP are asked directly), and 2–8 yr engineers who meet these topics through concurrency, "what happens when you type a URL" and database follow-ups.
- Order of authoring: M2 (process vs thread), M5 (mutex vs semaphore), M4 (stack vs heap, paging), M9 (TCP vs UDP) first, as these are the near-universal fresher questions; M1 is the tiny prerequisite layer under them.
- Deliberately excluded: Gantt-chart/waiting-time arithmetic, Banker's algorithm sums, disk-arm scheduling, x86 segmentation, memory-ordering models, IPv6 internals, OSI session/presentation trivia, CRC/Hamming calculation, RAID memorisation, parse tables.
- Not duplicated: ACID, isolation levels, MVCC, normalization, index usage (owned by SQL); CAP, load balancers, CDNs, caching strategy, consensus (owned by System Design); data structures (DSA); JWT/OAuth auth flows (System Design/security). Core CS keeps only the theory underneath them and links via prereqs or cross-domain notes.
- The domain is large and naturally broad; the list is 136 concepts, within the 80–140 target. Some modules (M14) are optional "only if commonly asked" and kept tiny.

## Learning path
- M1 Machine & OS foundations — what an OS is, CPU/memory/disk, kernel vs user mode, system calls, interrupts.
- M2 Processes & threads — program vs process, states, fork/exec, threads, context switch, IPC.
- M3 CPU scheduling — goals and the handful of algorithms a fresher is asked, conceptually.
- M4 Memory management — stack vs heap, allocation, paging, virtual memory, page faults, replacement.
- M5 Synchronization — race conditions, mutex, semaphore, monitors, classic problems, atomics.
- M6 Deadlock — the four conditions, graphs, prevention/avoidance/detection.
- M7 Files & I/O — file system basics, inodes, descriptors, blocking vs non-blocking I/O.
- M8 Network fundamentals — layers, IP, MAC, subnets, NAT, switches/routers, ports/sockets.
- M9 Transport layer — TCP vs UDP, handshake, reliability, flow and congestion control.
- M10 Web & application protocols — DNS, HTTP, caching, cookies, WebSockets, proxies.
- M11 Security on the wire — encryption, hashing, certificates, TLS/HTTPS.
- M12 DBMS theory — DBMS vs files, keys, ER model, storage and B+ trees, query processing, recovery, transaction theory.
- M13 OOP & design principles — four pillars, abstract vs interface, SOLID, common patterns.
- M14 Compilers, Git, Linux (light) — compiled vs interpreted, linking, Git mental model, shell basics.
- M15 Capstones — end-to-end "what happens when…" stories that tie modules together.

## Concepts

### M1 Machine & OS foundations
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.what-is-an-os | What an operating system does | B | — | no | What is an operating system and what are its main functions? (F); Name some types of OS (batch, multitasking, real-time). (F) | — |
| cs.cpu-memory-storage | CPU, RAM and disk: the three players | B | — | yes | What is the difference between RAM and secondary storage? (F); What are registers and cache? (F) | — |
| cs.kernel-vs-user-mode | Kernel mode vs user mode | B | what-is-an-os | yes | What is the kernel? (F); Why do we need two modes of execution? (F) | — |
| cs.system-calls | System calls | B | kernel-vs-user-mode | yes | What is a system call? Give examples. (F); How does a user program ask the kernel to do something? (M) | — |
| cs.interrupts | Interrupts and how the CPU reacts | I | kernel-vs-user-mode | no | What is an interrupt? (F); Interrupt vs trap vs exception? (M) | — |

### M2 Processes & threads
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.program-vs-process | Program vs process | B | what-is-an-os | yes | Program vs process? (F); What does a process contain in memory? (F) | — |
| cs.process-states | Process states and life cycle | B | program-vs-process | yes | Explain the process states. (F); Can a process go from waiting straight to running? (M) | — |
| cs.fork | Creating a process with fork | I | program-vs-process, system-calls | yes | What does fork() return in parent and child? (F); How many processes after three fork() calls? (F/M) | — |
| cs.exec-and-copy-on-write | exec and copy-on-write | A | fork | yes | What does exec() do? (M); Why is fork cheap thanks to copy-on-write? (S) | — |
| cs.zombie-and-orphan | Zombie and orphan processes | I | fork | no | Zombie vs orphan process? (F/M); How do you get rid of zombies? (M) | — |
| cs.thread-basics | What a thread is | B | program-vs-process | yes | What is a thread? Why use threads? (F); What do threads of one process share and what is private? (F) | — |
| cs.process-vs-thread | Process vs thread | B | thread-basics | yes | Process vs thread? (F); Which is faster to create and why? (F); What happens if one thread crashes? (M) | — |
| cs.context-switch | Context switch | B | process-states | yes | What is a context switch and why is it costly? (F); Thread vs process switch cost? (M) | — |
| cs.concurrency-vs-parallelism | Concurrency vs parallelism | B | thread-basics | yes | Concurrency vs parallelism? (F/M); Can you have concurrency on a single core? (F) | — |
| cs.cpu-bound-vs-io-bound | CPU-bound vs I/O-bound work | I | concurrency-vs-parallelism | no | CPU-bound vs I/O-bound? (M); How would you size a thread pool for each? (M/S) | — |
| cs.thread-pools | Thread pools | I | cpu-bound-vs-io-bound | yes | What is a thread pool and why use one? (M); What happens when the queue is full? (S) | — |
| cs.ipc-overview | Inter-process communication | I | process-vs-thread | yes | What are the IPC mechanisms? (F/M); Pipe vs message queue vs shared memory? (M) | — |

### M3 CPU scheduling
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.scheduling-goals | Why scheduling and what it optimises | B | process-states | no | What is CPU scheduling? (F); Throughput vs turnaround vs waiting vs response time? (F) | — |
| cs.fcfs-and-sjf | FCFS and shortest-job-first | B | — | yes | Explain FCFS; what is the convoy effect? (F); Why is SJF optimal yet impractical? (M) | — |
| cs.round-robin | Round robin and time quantum | B | — | yes | How does round robin work? (F); What if the quantum is too large or too small? (F/M) | — |
| cs.priority-and-starvation | Priority scheduling, starvation, aging | I | scheduling-goals | no | What is starvation and how does aging fix it? (F/M) | — |

### M4 Memory management
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.memory-hierarchy | Registers, cache, RAM, disk: the memory hierarchy | B | cpu-memory-storage | yes | Explain the memory hierarchy. (F); Why is cache faster than RAM? (F) | — |
| cs.locality-and-cpu-cache | Locality of reference and CPU caches | I | memory-hierarchy | no | What is locality of reference? (F/M); Why is iterating a 2D array row-wise faster? (M) | — |
| cs.process-memory-layout | Memory layout of a process | B | program-vs-process | yes | Draw the memory layout (text, data, heap, stack). (F) | — |
| cs.stack-vs-heap | Stack vs heap | B | process-memory-layout | yes | Stack vs heap? (F); Which is faster and why? (F); Where do local variables / objects live? (F) | — |
| cs.stack-overflow | Stack overflow and infinite recursion | B | stack-vs-heap | no | What causes a stack overflow? (F); Can the heap overflow? (M) | — |
| cs.memory-leaks-and-dangling | Memory leaks, dangling pointers, segfaults | B | stack-vs-heap | no | What is a memory leak? (F); Dangling pointer vs null pointer? (F); What causes a segmentation fault? (F/M) | — |
| cs.garbage-collection-basics | Garbage collection: reachability and reclaim | I | stack-vs-heap, memory-leaks-and-dangling | yes | How does garbage collection work? (F/M); Reference counting vs tracing? (M) | — |
| cs.logical-vs-physical-address | Logical vs physical addresses and the MMU | B | process-memory-layout | no | Logical vs physical address? (F); What does the MMU do? (F) | — |
| cs.paging-basics | Paging: pages and frames | B | logical-vs-physical-address | yes | What is paging? Page vs frame? (F); How is paging free of external fragmentation? (F/M) | — |
| cs.page-table | Page tables and address translation | I | paging-basics | yes | How is a virtual address translated? (F/M); What is in a page-table entry? (M) | — |
| cs.tlb | TLB | I | page-table, memory-hierarchy | yes | What is a TLB? (F/M); What is a TLB miss? (M); Why flush the TLB on process switch? (S) | — |
| cs.virtual-memory | Virtual memory | B | paging-basics | yes | What is virtual memory and why do we need it? (F); Can a program larger than RAM run? (F) | — |
| cs.demand-paging-and-page-faults | Demand paging and page faults | I | virtual-memory, page-table | yes | What is a page fault? What happens on one? (F/M); Minor vs major fault? (S) | — |
| cs.page-replacement | Page replacement: FIFO, LRU, optimal | I | demand-paging-and-page-faults | yes | Explain LRU page replacement. (F); What is Belady's anomaly? (M); Why is true LRU hard in hardware? (S) | — |
| cs.thrashing | Thrashing and working set | I | page-replacement | yes | What is thrashing and how do you fix it? (F/M) | — |

### M5 Synchronization
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.race-condition | Race conditions | B | thread-basics | yes | What is a race condition? (F); Why does `counter++` break with two threads? (F/M) | — |
| cs.critical-section | Critical section and mutual exclusion | B | race-condition | yes | What is a critical section? (F); What three properties must a solution satisfy? (M) | — |
| cs.mutex | Mutex (lock) | B | critical-section | yes | What is a mutex? (F); What if a thread forgets to unlock? (F/M) | — |
| cs.semaphore | Semaphore: counting and binary | B | critical-section | yes | What is a semaphore? wait/signal? (F); Binary vs counting semaphore? (F) | — |
| cs.mutex-vs-semaphore | Mutex vs semaphore | B | mutex, semaphore | yes | Difference between mutex and semaphore? (F); Mutex ownership? (M); Can a binary semaphore replace a mutex? (M) | — |
| cs.condition-variables-monitors | Condition variables and monitors | I | mutex | yes | What is a monitor? (F/M); Why wait() in a while loop (spurious wakeups)? (M/S) | — |
| cs.producer-consumer | Producer–consumer problem | I | semaphore, condition-variables-monitors | yes | Solve producer–consumer with semaphores. (F/M) | — |
| cs.dining-philosophers | Dining philosophers | I | mutex, deadlock | yes | Explain dining philosophers and a solution. (F/M) | — |
| cs.atomic-operations-and-cas | Atomic operations and compare-and-swap | A | race-condition | yes | What is an atomic operation? (M); How does compare-and-swap work? (S); What is the ABA problem? (S) | — |
| cs.thread-safety | Thread safety and reentrancy | I | mutex | no | What does thread-safe mean? (F/M); Reentrant vs thread-safe? (M) | — |
| cs.starvation-livelock | Starvation and livelock | I | mutex | no | Starvation vs livelock vs deadlock? (F/M) | — |

### M6 Deadlock
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.deadlock | Deadlock | B | mutex | yes | What is deadlock? Give an example. (F); Write code that deadlocks. (F/M) | — |
| cs.coffman-conditions | The four necessary conditions | B | deadlock | no | What are the four conditions for deadlock? (F) | — |
| cs.deadlock-prevention | Deadlock prevention (lock ordering) | I | coffman-conditions | yes | How do you prevent deadlock? (F/M); How does lock ordering help? (M) | — |
| cs.deadlock-avoidance | Avoidance: safe states, Banker's idea | I | deadlock-prevention | no | Prevention vs avoidance vs detection? (F/M); What is a safe state? (M) | — |
| cs.deadlock-detection-recovery | Detection and recovery | I | — | no | How do you recover from deadlock? (M); Ostrich algorithm? (F) | — |

### M7 Files & I/O
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.file-system-basics | Files, directories, file systems | B | what-is-an-os | no | What is a file system? (F); File attributes and operations? (F) | — |
| cs.inodes-and-links | Inodes, hard links, soft links | I | file-system-basics | no | Hard link vs soft link? (F/M); What is an inode? (M) | — |
| cs.file-descriptors | File descriptors and standard streams | I | system-calls, file-system-basics | no | What is a file descriptor? stdin/stdout/stderr? (F/M) | — |
| cs.blocking-vs-non-blocking-io | Blocking vs non-blocking, sync vs async I/O | I | system-calls, thread-basics | yes | Blocking vs non-blocking I/O? (F/M); Synchronous vs asynchronous? (M) | — |
| cs.event-loop-and-epoll | Event loop and I/O multiplexing | A | blocking-vs-non-blocking-io | yes | How can one thread serve thousands of connections? (S); select vs epoll? (S) | — |

### M8 Network fundamentals
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.what-is-a-network | Networks, LAN, WAN, the internet | B | — | no | What is a computer network? LAN vs WAN vs MAN? (F) | — |
| cs.network-layers | Layered model: OSI vs TCP/IP | B | what-is-a-network | yes | Explain the OSI layers. (F); OSI vs TCP/IP? (F); Which layer does TCP / IP / HTTP / a switch belong to? (F) | — |
| cs.encapsulation | Encapsulation: headers wrapped layer by layer | B | network-layers | yes | What is encapsulation in networking? (F); Segment vs packet vs frame? (F/M) | — |
| cs.ip-address | IP addresses and IPv4 vs IPv6 | B | network-layers | no | What is an IP address? IPv4 vs IPv6? (F); Public vs private IP? (F) | — |
| cs.mac-vs-ip | MAC address vs IP address | B | ip-address | no | MAC vs IP address? (F) | — |
| cs.subnets-and-cidr | Subnet masks and CIDR | I | ip-address | no | What is a subnet mask? (F); What does /24 mean? How many hosts? (F/M) | — |
| cs.hub-switch-router | Hub vs switch vs router | B | network-layers, mac-vs-ip | yes | Hub vs switch vs router? (F); What is a gateway? (F) | — |
| cs.arp | ARP: finding a MAC for an IP | I | mac-vs-ip, hub-switch-router | no | What is ARP? (F/M) | — |
| cs.routing-basics | How a router forwards packets | I | hub-switch-router, subnets-and-cidr | no | How does a router choose the next hop? (M); Static vs dynamic routing? (M) | — |
| cs.nat | NAT and private networks | I | ip-address | no | What is NAT and why is it used? (F/M); How does a home router share one public IP? (M) | — |
| cs.ports-and-sockets | Ports and sockets | B | ip-address | no | What is a port? What is a socket? (F); Well-known ports (80, 443, 22)? (F) | — |
| cs.latency-bandwidth-throughput | Latency, bandwidth, throughput | B | what-is-a-network | no | Latency vs bandwidth vs throughput? (F); What is RTT? (F) | — |

### M9 Transport layer
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.tcp-vs-udp | TCP vs UDP | B | ports-and-sockets | yes | TCP vs UDP? (F); When would you choose UDP? (F/M); Why is UDP used for video calls/DNS? (M) | — |
| cs.tcp-three-way-handshake | TCP three-way handshake | B | tcp-vs-udp | yes | Explain the 3-way handshake. (F); Why three steps, not two? (M) | — |
| cs.tcp-connection-teardown | Connection teardown and TIME_WAIT | I | tcp-three-way-handshake | yes | How does TCP close a connection? (F/M); What is TIME_WAIT and why? (S) | — |
| cs.tcp-reliability | Sequence numbers, ACKs, retransmission | I | tcp-three-way-handshake | yes | How does TCP guarantee reliable delivery? (F/M); What triggers a retransmit? (M) | — |
| cs.tcp-flow-control | Flow control and the sliding window | I | tcp-reliability | yes | Flow control vs congestion control? (F/M); What is a sliding window? (M) | — |
| cs.tcp-congestion-control | Congestion control: slow start and AIMD | A | tcp-flow-control | yes | How does TCP slow start work? (M); Explain AIMD / the sawtooth. (S) | — |

### M10 Web & application protocols
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.dns-basics | What DNS does | B | ip-address | no | What is DNS? (F); Which port and protocol does DNS use? (F/M) | — |
| cs.dns-resolution | Recursive and iterative DNS resolution | I | dns-basics | no | Walk through DNS resolution (root, TLD, authoritative). (F/M); Recursive vs iterative? (M) | — |
| cs.dns-records-and-caching | DNS record types, TTL, caching | I | dns-resolution | no | A vs CNAME vs MX? (F/M); What is TTL and what's cached where? (M) | — |
| cs.http-basics | HTTP request and response | B | tcp-vs-udp | no | What is HTTP? Anatomy of a request? (F); Is HTTP stateless? (F) | — |
| cs.http-methods | HTTP methods and idempotency | B | http-basics | no | GET vs POST? (F); PUT vs POST vs PATCH? (F/M); What is idempotent? (M) | — |
| cs.http-status-codes | Status codes | B | http-basics | no | 200/301/302/400/401/403/404/500/502/503? (F); 401 vs 403? (F) | — |
| cs.http-headers | Important HTTP headers | I | http-basics | no | Content-Type, Authorization, Cache-Control, Host? (F/M) | — |
| cs.cookies-and-sessions | Cookies and sessions | B | http-headers | no | How does a website remember you if HTTP is stateless? (F); Cookie vs session? (F) | — |
| cs.http-caching | HTTP caching: Cache-Control, ETag, 304 | I | http-headers | no | How does browser caching work? (M); What does 304 mean? (M) | — |
| cs.http-versions | HTTP/1.1 vs HTTP/2 vs HTTP/3 | I | http-basics, tcp-reliability | no | What does HTTP/2 improve? (M); Keep-alive? (F/M); Why HTTP/3 uses QUIC? (S) | — |
| cs.rest-principles | REST: resources, verbs, statelessness | B | http-methods | no | What is REST? REST vs SOAP? (F); What makes an API RESTful? (F/M) | — |
| cs.cors-and-same-origin | Same-origin policy and CORS | I | http-headers | no | What is CORS and why does it exist? (M) | — |
| cs.websockets-vs-polling | WebSockets vs polling vs SSE | I | http-basics | no | HTTP vs WebSocket? (F/M); Polling vs long polling? (M) | — |
| cs.proxy-vs-reverse-proxy | Forward proxy vs reverse proxy | I | http-basics | no | Forward vs reverse proxy? (F/M); Proxy vs VPN? (F) | — |

### M11 Security on the wire
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.encryption-symmetric-vs-asymmetric | Symmetric vs asymmetric encryption | B | — | yes | Symmetric vs asymmetric? (F); Why use both in HTTPS? (M) | — |
| cs.hashing-vs-encryption | Hashing vs encryption | B | — | no | Hashing vs encryption? (F); Why salt passwords? (F/M) | — |
| cs.digital-signatures-and-certificates | Digital signatures and certificates | I | encryption-symmetric-vs-asymmetric, hashing-vs-encryption | yes | What is a digital certificate? (F/M); What is a certificate authority? (M) | — |
| cs.tls-handshake | TLS handshake | I | digital-signatures-and-certificates, tcp-three-way-handshake | yes | How does HTTPS work? (F/M); HTTP vs HTTPS? (F); What happens in a TLS handshake? (M) | — |

### M12 DBMS theory (SQL owns ACID, isolation, MVCC, normalization, index usage)
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.dbms-vs-file-system | DBMS vs file system | B | file-system-basics | no | What is a DBMS? DBMS vs file system? (F); Advantages of a DBMS? (F) | — |
| cs.er-model | ER model: entities, attributes, relationships | B | — | no | What is an ER diagram? (F); Weak vs strong entity? (F/M) | — |
| cs.relationship-cardinality | Cardinality: 1:1, 1:N, M:N | B | er-model | no | How do you model many-to-many? (F) | — |
| cs.keys | Super, candidate, primary, foreign, composite keys | B | — | no | Primary key vs unique key? (F); Candidate vs super key? (F); Primary vs foreign key? (F) | — |
| cs.functional-dependencies | Functional dependencies and closure | I | keys | yes | What is a functional dependency? (F/M); Why do they matter for normalization (see sql.*)? (M) | — |
| cs.dbms-storage-pages | How a DB stores data: pages and the buffer pool | I | file-system-basics, memory-hierarchy | no | How is data stored on disk in a DB? (M); What is a buffer pool? (S) | — |
| cs.b-tree-vs-b-plus-tree | B-tree vs B+ tree | I | dbms-storage-pages | yes | B-tree vs B+ tree? (F/M); Why do databases use B+ trees not binary trees? (M) | — |
| cs.query-processing-overview | Parse → plan → optimise → execute | I | — | no | What happens when you run a SQL query inside the DB? (M); What does the optimizer do? (M) | — |
| cs.write-ahead-log-and-recovery | Write-ahead logging and crash recovery | A | dbms-storage-pages | yes | How does a DB recover after a crash? (M/S); Why a WAL? (S) | — |
| cs.serializability-theory | Schedules and serializability | A | race-condition, deadlock | yes | What is a serializable schedule? (M); Conflict vs view serializability? (S) | — |
| cs.two-phase-locking | Two-phase locking and DB deadlocks | A | serializability-theory, deadlock-detection-recovery | no | What is 2PL? (S); How do DBs detect deadlocks? (S) | — |

### M13 OOP & design principles
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.class-and-object | Classes and objects | B | — | no | Class vs object? (F); What is a constructor? (F) | — |
| cs.four-pillars | The four pillars of OOP at a glance | B | class-and-object | no | What are the four pillars of OOP? (F) | — |
| cs.encapsulation-oop | Encapsulation and access modifiers | B | class-and-object | no | What is encapsulation? Encapsulation vs abstraction? (F) | — |
| cs.abstraction | Abstraction | B | class-and-object | no | What is abstraction? How do you achieve it? (F) | — |
| cs.inheritance | Inheritance | B | class-and-object | no | What is inheritance? Types? (F); Why is multiple inheritance problematic (diamond)? (F/M) | — |
| cs.polymorphism | Polymorphism: compile-time vs runtime | B | inheritance | yes | What is polymorphism? (F); Overloading vs overriding? (F) | — |
| cs.abstract-class-vs-interface | Abstract class vs interface | B | abstraction, inheritance | yes | Abstract class vs interface? (F); When use which? (F/M) | — |
| cs.composition-vs-inheritance | Composition over inheritance | I | inheritance | no | Is-a vs has-a? (F/M); Why prefer composition? (M) | — |
| cs.coupling-and-cohesion | Coupling and cohesion | I | class-and-object | no | What is high cohesion, low coupling? (F/M) | — |
| cs.solid-overview | SOLID at a glance | I | composition-vs-inheritance | no | What is SOLID? (F/M) | — |
| cs.single-responsibility | S: Single responsibility | I | solid-overview | no | Explain SRP with an example. (F/M) | — |
| cs.open-closed | O: Open/closed | I | single-responsibility, polymorphism | yes | Explain open/closed principle. (M) | — |
| cs.liskov-substitution | L: Liskov substitution | I | open-closed | yes | Explain LSP; classic Square/Rectangle problem? (M) | — |
| cs.interface-segregation | I: Interface segregation | I | abstract-class-vs-interface | no | Explain ISP. (M) | — |
| cs.dependency-inversion-and-injection | D: Dependency inversion and injection | I | interface-segregation | no | DIP vs dependency injection? (M); Why does DI help testing? (M) | — |
| cs.dry-kiss-yagni | DRY, KISS, YAGNI | B | — | no | What are DRY and KISS? (F) | — |
| cs.design-patterns-overview | Design patterns: what they are, three families | I | solid-overview | no | What are design patterns? Creational/structural/behavioural? (F/M) | — |
| cs.singleton-pattern | Singleton (and thread safety) | I | design-patterns-overview, race-condition | yes | Implement a thread-safe singleton. (F/M) | — |
| cs.factory-pattern | Factory | I | design-patterns-overview, polymorphism | no | Factory vs abstract factory? (M) | — |
| cs.observer-pattern | Observer | I | design-patterns-overview | yes | Explain observer with an example. (M) | — |
| cs.strategy-pattern | Strategy | I | design-patterns-overview, polymorphism | no | Strategy vs state? (M) | — |

### M14 Compilers, Git, Linux (light; only commonly asked)
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.compiled-vs-interpreted | Compiler vs interpreter | B | — | yes | Compiler vs interpreter? (F); Is Java compiled or interpreted? (F/M) | — |
| cs.compilation-phases | Compilation phases (lexing → parsing → codegen) | I | compiled-vs-interpreted | no | Phases of a compiler? (F); What is a syntax tree? (M) | — |
| cs.linking-and-loading | Linker, loader, static vs dynamic linking | I | compiled-vs-interpreted, process-memory-layout | no | Static vs dynamic linking? (F/M); What does a loader do? (M) | — |
| cs.git-mental-model | Git: commits, branches, HEAD, three areas | B | — | yes | Working dir vs staging vs repo? (F); git fetch vs pull? (F) | — |
| cs.git-merge-vs-rebase | Git merge vs rebase | I | git-mental-model | yes | Merge vs rebase? (F/M); When never rebase? (M) | — |
| cs.git-undoing-changes | reset vs revert vs checkout/restore | I | git-mental-model | no | git reset vs revert? (F/M); Undo a pushed commit? (M) | — |
| cs.linux-permissions | Linux file permissions and users | B | file-system-basics | no | Explain chmod 755. (F); What is root / sudo? (F) | — |
| cs.shell-pipes-and-redirection | Shell: pipes, redirection, exit codes | B | file-descriptors | no | What do `|`, `>` and `>>` do? (F); grep/awk/sed basics? (F) | — |

### M15 Capstones
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.what-happens-when-you-run-a-program | What happens when you run a program | I | fork, exec-and-copy-on-write, linking-and-loading, demand-paging-and-page-faults | yes | What happens when you run `./a.out`? (M) | — |
| cs.what-happens-when-you-type-a-url | What happens when you type a URL | I | dns-resolution, tcp-three-way-handshake, tls-handshake, http-basics, http-caching | yes | What happens when you type google.com and press enter? (F/M/S) | — |
| cs.life-of-a-network-packet | Life of a packet: ARP, switch, router, NAT | A | arp, nat, routing-basics | yes | Trace a packet from your laptop to a server. (M/S) | — |

## Cut list
- Gantt-chart/average-waiting-time arithmetic, SRTF/HRRN variants, real-time scheduling (EDF/RMS): calculation drills, not understanding; seeds in questions-only.
- Banker's algorithm step-by-step numeric: the safe-state idea is kept in `cs.deadlock-avoidance`; the matrix drill is cut.
- Disk-arm scheduling (SCAN/C-SCAN), RAID levels, x86 segmentation, buddy/slab allocators: hardware or kernel trivia.
- Peterson/Bakery/Dekker in depth, memory-ordering models (acquire/release), SIMD: staff-level or HFT-only.
- IPv6 header details, classful addressing, OSI session/presentation internals, BGP/OSPF internals, wireless/802.11, CRC/Hamming: low interview yield.
- ACID, isolation levels, MVCC, normalization forms, indexes usage, joins, views, triggers: SQL owns them (`sql.*`).
- CAP theorem, load balancer algorithms, CDN, consensus (Raft/Paxos), sharding, rate limiting: System Design owns them.
- JWT/OAuth/session-token auth flows, XSS/CSRF/SQL-injection deep dives: security/system-design; only network-level attacks kept.
- Language-specific OOP (C++ vtables, Java generics, Python MRO, constructors/destructors per language): language domains; here only the language-neutral idea.
- UML class-diagram drawing and a full 23 GoF pattern catalogue: only five patterns commonly asked are kept; LLD problems (parking lot, etc.) belong to System Design.
- Full compiler theory (LL/LR parse tables, optimisation passes, register allocation), assembly: only phases and linking kept.
- Docker/Kubernetes, cloud networking, virtualization/hypervisors internals: AWS/System Design; add `cs.containers-vs-vms` later only if the owner wants it.
- Distributed transactions/2PC, replication: System Design.
- Trimmed to stay under 140 (overruleable, ids reserved if wanted back): bootstrapping, monolithic-vs-microkernel, PCB, user-vs-kernel threads, signals, spinlock-vs-mutex, volatile/visibility, priority inversion, false sharing, lock-free, readers-writers, multilevel feedback queue, multi-level page tables (folded into page-table), segmentation, swapping, mmap/shared memory, malloc fragmentation, contiguous allocation, resource-allocation graph (folded into detection), HDD vs SSD, I/O buffering, topologies, switching types, ping/traceroute, DHCP, client-server vs P2P, UDP use cases, head-of-line blocking, SMTP/FTP, web storage, firewalls/VPN, network attacks, three-schema, relational algebra, hash-vs-tree index, row/column store, LSM-tree, database types, DBMS vs RDBMS, static members, overloading vs overriding (folded into polymorphism), decorator, JIT, Linux process commands, server-under-load capstone. Most survive as `cs.q.*` question items or inside a neighbouring concept's explanation.

## Counts
- Total concepts: 136
- Level B: 63 · Level I: 65 · Level A: 8
- anim yes: 67 (69 anim no)
- Fresher (F-tagged) seeds appear on every B concept and nearly every I concept; senior-only seeds are confined to A concepts.

## Questions-only items
Each becomes `cs.q.<slug>`; no concept needed (answerable from existing concepts or a short note).
- `cs.q.os-types` — What are the types of operating systems (batch, time-sharing, real-time, distributed)?
- `cs.q.os-functions` — List the functions of an operating system.
- `cs.q.multiprogramming-multitasking-multiprocessing` — Multiprogramming vs multitasking vs multiprocessing vs multithreading?
- `cs.q.long-short-medium-term-scheduler` — Long-term vs short-term vs medium-term scheduler?
- `cs.q.dispatcher-vs-scheduler` — Dispatcher vs scheduler?
- `cs.q.paging-vs-swapping` — Paging vs swapping?
- `cs.q.internal-vs-external-fragmentation` — Internal vs external fragmentation?
- `cs.q.cache-vs-register` — Cache vs register vs RAM: which is fastest and why?
- `cs.q.endianness` — What is big-endian vs little-endian?
- `cs.q.thread-vs-coroutine` — Thread vs coroutine (green thread)?
- `cs.q.deadlock-vs-starvation` — Deadlock vs starvation?
- `cs.q.starvation-vs-livelock` — Starvation vs livelock?
- `cs.q.monitor-vs-semaphore` — Monitor vs semaphore?
- `cs.q.stack-overflow-vs-heap-exhaustion` — Stack overflow vs out-of-memory?
- `cs.q.tcp-ip-vs-osi-layer-map` — Map protocols (HTTP, TCP, IP, ARP, Ethernet) to OSI layers.
- `cs.q.hub-vs-switch` — Hub vs switch vs bridge?
- `cs.q.ipv4-vs-ipv6` — IPv4 vs IPv6?
- `cs.q.unicast-multicast-broadcast` — Unicast vs multicast vs broadcast?
- `cs.q.http-vs-https` — HTTP vs HTTPS?
- `cs.q.get-vs-post` — GET vs POST (idempotency, caching, body)?
- `cs.q.put-vs-patch` — PUT vs PATCH?
- `cs.q.401-vs-403` — 401 vs 403; 301 vs 302; 502 vs 503?
- `cs.q.session-vs-token` — Session cookie vs token-based auth (brief; deep dive lives elsewhere).
- `cs.q.tcp-vs-http` — TCP vs HTTP: which layer, what does each do?
- `cs.q.url-uri-urn` — URL vs URI?
- `cs.q.what-is-latency-of-dns-lookup` — Why is the first request to a site slower (DNS + handshake + TLS)?
- `cs.q.primary-vs-unique-key` — Primary key vs unique key vs foreign key.
- `cs.q.delete-drop-truncate` — DELETE vs TRUNCATE vs DROP (link to sql.*).
- `cs.q.clustered-vs-non-clustered` — Clustered vs non-clustered index (link to sql.*).
- `cs.q.dbms-vs-rdbms` — DBMS vs RDBMS.
- `cs.q.oltp-vs-olap` — OLTP vs OLAP.
- `cs.q.encapsulation-vs-abstraction` — Encapsulation vs abstraction.
- `cs.q.class-vs-struct` — Class vs struct.
- `cs.q.shallow-vs-deep-copy` — Shallow vs deep copy (language-neutral idea).
- `cs.q.composition-vs-aggregation` — Composition vs aggregation vs association.
- `cs.q.compiler-vs-assembler-vs-interpreter` — Compiler vs assembler vs interpreter.
- `cs.q.git-fetch-vs-pull` — git fetch vs pull; git stash; git cherry-pick one-liners.
- `cs.q.process-vs-program-vs-job` — Program vs process vs job.
- `cs.q.hard-vs-soft-real-time` — Hard vs soft real-time systems.
- `cs.q.virtualization-vs-containers` — VM vs container (short, defer detail to AWS/System Design).
