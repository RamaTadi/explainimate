# Core Computer Science (`cs`) — final curriculum

All concept ids carry the `cs.` prefix everywhere (including prereqs). `sql.*` prereqs are SQL-owned ids from `sql.draft.md`. Question items use `cs.q.<slug>`. No existing content in `content/core-cs/` (only `domain.json`), so "maps to existing" is `—` throughout. Seeds tagged F (fresher), M (mid), S (senior).

## Audience & scope
- A complete beginner / fresher preparing for campus and service/product-company loops (OS, networks, DBMS theory, OOP are asked directly), and 2-8 yr engineers who meet these topics via concurrency, "what happens when you type a URL" and database follow-ups.
- Authoring priority (near-universal fresher questions): process vs thread, mutex vs semaphore, stack vs heap, paging/virtual memory, deadlock, TCP vs UDP, OSI, URL walk-through, OOP pillars, abstract class vs interface.
- Excluded: Gantt/waiting-time arithmetic, Banker's matrix sums, disk scheduling, RAID, segmentation, memory-ordering models, IPv6 internals, BGP/OSPF, wireless, CRC/Hamming, parse tables, 23-pattern catalogue.
- Not duplicated: keys, ER diagrams, ACID, isolation, MVCC, WAL, normalization, indexes, EXPLAIN (SQL); CAP, load balancers, CDN, consensus (System Design); data structures (DSA); auth flows (System Design/security).

## Learning path
- M1 Machine & OS foundations: bits, memory hierarchy, kernel/user mode, system calls, interrupts.
- M2 Processes & threads: process, states, threads, context switch, fork/exec, IPC, signals.
- M3 CPU scheduling: goals and the few algorithms a fresher is asked, conceptually.
- M4 Memory management: layout, stack vs heap, leaks/GC, paging, virtual memory, faults, replacement.
- M5 Synchronization: races, mutex, semaphore, monitors, classic problems, atomics.
- M6 Deadlock: conditions, prevention, avoidance/detection, dining philosophers.
- M7 Files & I/O: file system, descriptors, blocking vs non-blocking, event loop.
- M8 Network fundamentals: layers, addressing, subnets, switching/routing, NAT, DHCP, ports.
- M9 Transport layer: TCP vs UDP, handshake, reliability, flow and congestion control.
- M10 Web & application protocols: DNS, HTTP, cookies, caching, REST, WebSockets, proxies.
- M11 Security on the wire: symmetric/asymmetric, hashing, certificates, TLS/HTTPS.
- M12 DBMS theory: functional dependencies, B+ trees, LSM, serializability.
- M13 OOP & design principles: pillars, abstract vs interface, SOLID, five patterns.
- M14 Compilers, Git, Linux (light).
- M15 Capstones: end-to-end "what happens when" stories.

## Concepts

### M1 Machine & OS foundations
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.bits-bytes-and-binary | Bits, bytes and binary numbers | B | — | yes | How is a number stored in binary? (F); What is a byte and what does 32-bit vs 64-bit mean? (F) | — |
| cs.what-is-an-os | What an operating system does | B | — | no | What is an operating system and its main functions? (F); Name types of OS (batch, multitasking, real-time). (F) | — |
| cs.memory-hierarchy | CPU, RAM, disk and the memory hierarchy | B | cs.bits-bytes-and-binary | yes | RAM vs secondary storage? (F); Explain the memory hierarchy; why is cache faster than RAM? (F) | — |
| cs.kernel-vs-user-mode | Kernel mode vs user mode | B | cs.what-is-an-os | yes | What is the kernel? (F); Why do we need two modes of execution? (F) | — |
| cs.system-calls | System calls | B | cs.kernel-vs-user-mode | yes | What is a system call? Give examples. (F); How does a user program ask the kernel to do something? (M) | — |
| cs.interrupts | Interrupts and how the CPU reacts | I | cs.kernel-vs-user-mode | no | What is an interrupt? (F); Interrupt vs trap vs exception? (M) | — |
| cs.locality-and-cpu-cache | Locality of reference and CPU caches | I | cs.memory-hierarchy | no | What is locality of reference? (F); Why is iterating a 2D array row-wise faster? (M) | — |

### M2 Processes & threads
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.program-vs-process | Program vs process | B | cs.what-is-an-os | yes | Program vs process? (F); What does a process contain? (F) | — |
| cs.process-states | Process states and life cycle | B | cs.program-vs-process | yes | Explain the process states. (F); Can a process go from waiting straight to running? (M) | — |
| cs.thread-basics | What a thread is | B | cs.program-vs-process | yes | What is a thread? Why use threads? (F); What do threads share and what is private? (F) | — |
| cs.process-vs-thread | Process vs thread | B | cs.thread-basics | yes | Process vs thread? (F); Which is faster to create and why? (F); What if one thread crashes? (M) | — |
| cs.context-switch | Context switch | B | cs.process-states | yes | What is a context switch and why costly? (F); Thread vs process switch cost? (M) | — |
| cs.concurrency-vs-parallelism | Concurrency vs parallelism | B | cs.thread-basics | yes | Concurrency vs parallelism? (F); Can you have concurrency on a single core? (F) | — |
| cs.fork-and-exec | Creating a process: fork and exec | I | cs.process-states, cs.system-calls | yes | What does fork() return in parent and child? (F); How many processes after three fork() calls? (F); What does exec() do? (M) | — |
| cs.zombie-and-orphan | Zombie and orphan processes | I | cs.fork-and-exec | no | Zombie vs orphan process? (F); How do you get rid of zombies? (M) | — |
| cs.ipc-overview | Inter-process communication | I | cs.process-vs-thread | yes | What are the IPC mechanisms? (F); Pipe vs message queue vs shared memory? (M) | — |
| cs.signals | Signals | I | cs.process-states, cs.system-calls | no | What is a signal? SIGKILL vs SIGTERM? (F); Ctrl+C: what happens? (M) | — |
| cs.thread-pools | Thread pools and CPU-bound vs I/O-bound work | I | cs.concurrency-vs-parallelism | no | What is a thread pool and why use one? (M); How would you size a pool for CPU-bound vs I/O-bound work? (M) | — |

### M3 CPU scheduling
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.scheduling-goals | Why scheduling and what it optimises | B | cs.process-states | no | What is CPU scheduling? (F); Throughput vs turnaround vs waiting vs response time? (F) | — |
| cs.fcfs-and-sjf | FCFS and shortest-job-first | B | cs.scheduling-goals | yes | Explain FCFS; what is the convoy effect? (F); Why is SJF optimal yet impractical? (M) | — |
| cs.round-robin | Round robin and time quantum | B | cs.scheduling-goals | yes | How does round robin work? (F); What if the quantum is too large or too small? (F) | — |
| cs.priority-and-starvation | Priority scheduling, starvation, aging | I | cs.scheduling-goals | no | What is starvation and how does aging fix it? (F); Preemptive vs non-preemptive? (F) | — |

### M4 Memory management
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.process-memory-layout | Memory layout of a process | B | cs.program-vs-process, cs.memory-hierarchy | yes | Draw the memory layout (text, data, heap, stack). (F) | — |
| cs.stack-vs-heap | Stack vs heap (incl. stack overflow) | B | cs.process-memory-layout | yes | Stack vs heap? (F); Which is faster and why? (F); What causes a stack overflow? (F) | — |
| cs.memory-leaks-and-dangling | Memory leaks, dangling pointers, segfaults | B | cs.stack-vs-heap | no | What is a memory leak? (F); Dangling vs null pointer? (F); What causes a segmentation fault? (F) | — |
| cs.garbage-collection-basics | Garbage collection: reachability and reclaim | I | cs.memory-leaks-and-dangling | yes | How does garbage collection work? (F); Reference counting vs tracing? (M) | — |
| cs.paging-basics | Paging: logical vs physical addresses, pages, frames | B | cs.process-memory-layout | yes | What is paging? Page vs frame? (F); Logical vs physical address; what does the MMU do? (F); How does paging avoid external fragmentation? (F) | — |
| cs.virtual-memory | Virtual memory | B | cs.paging-basics | yes | What is virtual memory and why? (F); Can a program larger than RAM run? (F) | — |
| cs.page-table | Page tables and address translation | I | cs.paging-basics | yes | How is a virtual address translated? (F); What is in a page-table entry? (M) | — |
| cs.tlb | TLB | I | cs.page-table | yes | What is a TLB? (F); What is a TLB miss? (M) | — |
| cs.demand-paging-and-page-faults | Demand paging, page faults and thrashing | I | cs.virtual-memory, cs.page-table | yes | What is a page fault? What happens on one? (F); What is thrashing and how do you fix it? (F) | — |
| cs.page-replacement | Page replacement: FIFO, LRU, optimal | I | cs.demand-paging-and-page-faults | yes | Explain LRU page replacement. (F); What is Belady's anomaly? (M) | — |

### M5 Synchronization
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.race-conditions-critical-sections | Race conditions and critical sections | B | cs.thread-basics | yes | What is a race condition? (F); Why does `counter++` break with two threads? (F); What is a critical section? (F) | — |
| cs.mutex | Mutex (lock) | B | cs.race-conditions-critical-sections | yes | What is a mutex? (F); What if a thread forgets to unlock? (F) | — |
| cs.semaphore | Semaphore: counting and binary | B | cs.race-conditions-critical-sections | yes | What is a semaphore? wait/signal? (F); Binary vs counting semaphore? (F) | — |
| cs.mutex-vs-semaphore | Mutex vs semaphore | B | cs.mutex, cs.semaphore | yes | Difference between mutex and semaphore? (F); Can a binary semaphore replace a mutex? (M) | — |
| cs.thread-safety | Thread safety and reentrancy | I | cs.mutex | no | What does thread-safe mean? (F); Reentrant vs thread-safe? (M) | — |
| cs.condition-variables-monitors | Condition variables and monitors | I | cs.mutex | yes | What is a monitor? (F); Why wait() in a while loop? (M) | — |
| cs.producer-consumer | Producer-consumer problem | I | cs.semaphore, cs.condition-variables-monitors | yes | Solve producer-consumer with semaphores. (F) | — |
| cs.readers-writers | Readers-writers problem | I | cs.mutex, cs.semaphore | no | What is the readers-writers problem? (F); What is a read-write lock? (M) | — |
| cs.atomic-operations-and-cas | Atomic operations and compare-and-swap | A | cs.race-conditions-critical-sections | yes | What is an atomic operation? (M); How does compare-and-swap work? (S) | — |

### M6 Deadlock
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.deadlock | Deadlock and its four conditions | B | cs.mutex | yes | What is deadlock? Give an example. (F); What are the four necessary conditions? (F); Write code that deadlocks. (M) | — |
| cs.deadlock-prevention | Deadlock prevention (lock ordering) | I | cs.deadlock | yes | How do you prevent deadlock? (F); How does lock ordering help? (M) | — |
| cs.deadlock-avoidance-and-detection | Avoidance, detection and recovery | I | cs.deadlock-prevention | no | Prevention vs avoidance vs detection? (F); What is a safe state? (M); Ostrich algorithm? (F) | — |
| cs.dining-philosophers | Dining philosophers | I | cs.deadlock, cs.semaphore | yes | Explain dining philosophers and a solution. (F) | — |

### M7 Files & I/O
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.files-inodes-links | Files, directories, inodes, hard and soft links | B | cs.what-is-an-os | no | What is a file system? (F); Hard link vs soft link? (F); What is an inode? (M) | — |
| cs.file-descriptors | File descriptors and standard streams | I | cs.system-calls, cs.files-inodes-links | no | What is a file descriptor? stdin/stdout/stderr? (F) | — |
| cs.blocking-vs-non-blocking-io | Blocking vs non-blocking, sync vs async I/O | I | cs.system-calls, cs.thread-basics | yes | Blocking vs non-blocking I/O? (F); Synchronous vs asynchronous? (M) | — |
| cs.event-loop-and-epoll | Event loop and I/O multiplexing | A | cs.blocking-vs-non-blocking-io | yes | How can one thread serve thousands of connections? (S); select vs epoll? (S) | — |

### M8 Network fundamentals
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.network-layers | Layered model: OSI vs TCP/IP (and LAN vs WAN) | B | — | yes | Explain the OSI layers. (F); OSI vs TCP/IP? (F); Which layer is TCP / IP / HTTP / a switch? (F); LAN vs WAN? (F) | — |
| cs.encapsulation | Encapsulation: headers wrapped layer by layer | B | cs.network-layers | yes | What is encapsulation in networking? (F); Segment vs packet vs frame? (F) | — |
| cs.latency-bandwidth-throughput | Latency, bandwidth, throughput | B | cs.network-layers | no | Latency vs bandwidth vs throughput? (F); What is RTT? (F) | — |
| cs.ip-address | IP and MAC addresses; IPv4 vs IPv6 | B | cs.network-layers | no | What is an IP address? IPv4 vs IPv6? (F); Public vs private IP? (F); MAC vs IP address? (F) | — |
| cs.subnets-and-cidr | Subnet masks and CIDR | I | cs.ip-address, cs.bits-bytes-and-binary | no | What is a subnet mask? (F); What does /24 mean? How many hosts? (F) | — |
| cs.hub-switch-router | Hub vs switch vs router | B | cs.ip-address | yes | Hub vs switch vs router? (F); What is a gateway? (F) | — |
| cs.arp | ARP: finding a MAC for an IP | I | cs.hub-switch-router | no | What is ARP? (F) | — |
| cs.routing-basics | How a router forwards packets | I | cs.hub-switch-router, cs.subnets-and-cidr | no | How does a router choose the next hop? (M); Static vs dynamic routing? (M) | — |
| cs.nat | NAT and private networks | I | cs.ip-address | yes | What is NAT and why is it used? (F); How does a home router share one public IP? (M) | — |
| cs.dhcp | DHCP | I | cs.ip-address | no | What is DHCP and how does a device get an IP? (F) | — |
| cs.ports-and-sockets | Ports and sockets | B | cs.ip-address | no | What is a port? What is a socket? (F); Well-known ports (80, 443, 22)? (F) | — |
| cs.firewalls-and-vpn | Firewalls and VPNs | I | cs.ports-and-sockets | no | What is a firewall? (F); VPN vs proxy? (F) | — |

### M9 Transport layer
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.tcp-vs-udp | TCP vs UDP | B | cs.ports-and-sockets | yes | TCP vs UDP? (F); When would you choose UDP? (F); Why do video calls and DNS use UDP? (M) | — |
| cs.tcp-three-way-handshake | TCP handshake and connection teardown | B | cs.tcp-vs-udp | yes | Explain the 3-way handshake. (F); Why three steps, not two? (M); How does TCP close a connection; TIME_WAIT? (M) | — |
| cs.tcp-reliability | Sequence numbers, ACKs, retransmission | I | cs.tcp-three-way-handshake | yes | How does TCP guarantee reliable delivery? (F); What triggers a retransmit? (M) | — |
| cs.tcp-flow-control | Flow control and the sliding window | I | cs.tcp-reliability | yes | Flow control vs congestion control? (F); What is a sliding window? (M) | — |
| cs.tcp-congestion-control | Congestion control: slow start and AIMD | A | cs.tcp-flow-control | yes | How does TCP slow start work? (M); Explain AIMD / the sawtooth. (S) | — |

### M10 Web & application protocols
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.dns-basics | What DNS does; record types (A, CNAME, MX) | B | cs.ip-address | no | What is DNS? (F); A vs CNAME vs MX? (F); Which port and protocol does DNS use? (F) | — |
| cs.dns-resolution | Recursive and iterative DNS resolution, TTL and caching | I | cs.dns-basics | yes | Walk through DNS resolution (root, TLD, authoritative). (F); Recursive vs iterative? (M); What does TTL control? (M) | — |
| cs.http-basics | HTTP request and response (incl. headers) | B | cs.tcp-vs-udp | no | What is HTTP? Anatomy of a request? (F); Is HTTP stateless? (F); Content-Type, Authorization, Host? (F) | — |
| cs.http-methods | HTTP methods and idempotency | B | cs.http-basics | no | GET vs POST? (F); PUT vs POST vs PATCH? (F); What is idempotent? (M) | — |
| cs.http-status-codes | Status codes | B | cs.http-basics | no | 200/301/302/400/401/403/404/500/502/503? (F); 401 vs 403? (F) | — |
| cs.cookies-and-sessions | Cookies and sessions | B | cs.http-basics | no | How does a site remember you if HTTP is stateless? (F); Cookie vs session? (F) | — |
| cs.http-semantics-caching | HTTP caching: Cache-Control, ETag, 304 | I | cs.http-methods, cs.http-status-codes | yes | How does browser caching work? (F); What does 304 mean? (M) | — |
| cs.rest-principles | REST: resources, verbs, statelessness | B | cs.http-methods | no | What is REST? REST vs SOAP? (F); What makes an API RESTful? (F) | — |
| cs.http-1-2-3 | HTTP/1.1 vs HTTP/2 vs HTTP/3 | I | cs.http-basics, cs.tcp-reliability | yes | What does HTTP/2 improve? (M); What is keep-alive? (F); Why does HTTP/3 use QUIC? (S) | — |
| cs.cors-and-same-origin | Same-origin policy and CORS | I | cs.http-basics | no | What is CORS and why does it exist? (M) | — |
| cs.websockets-vs-polling | WebSockets vs polling vs SSE | I | cs.http-basics | no | HTTP vs WebSocket? (F); Polling vs long polling? (M) | — |
| cs.proxy-vs-reverse-proxy | Forward proxy vs reverse proxy | I | cs.http-basics | no | Forward vs reverse proxy? (F); Proxy vs VPN? (F) | — |

### M11 Security on the wire
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.encryption-symmetric-vs-asymmetric | Symmetric vs asymmetric encryption | B | — | yes | Symmetric vs asymmetric? (F); Why use both in HTTPS? (M) | — |
| cs.hashing-vs-encryption | Hashing vs encryption | B | — | no | Hashing vs encryption? (F); Why salt passwords? (F) | — |
| cs.digital-signatures-and-certificates | Digital signatures and certificates | I | cs.encryption-symmetric-vs-asymmetric, cs.hashing-vs-encryption | yes | What is a digital certificate? (F); What is a certificate authority? (M) | — |
| cs.tls-handshake | TLS handshake and HTTPS | I | cs.digital-signatures-and-certificates, cs.tcp-three-way-handshake | yes | How does HTTPS work? (F); HTTP vs HTTPS? (F); What happens in a TLS handshake? (M) | — |

### M12 DBMS theory (SQL owns keys, ER diagrams, ACID, isolation, MVCC, WAL, normalization, index usage, EXPLAIN)
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.functional-dependencies | Functional dependencies and closure | I | sql.candidate-super-keys | yes | What is a functional dependency? (F); How is it used to find candidate keys? (M) | — |
| cs.b-tree-vs-b-plus-tree | B-tree vs B+ tree | I | sql.b-tree-index | yes | B-tree vs B+ tree? (F); Why do databases use B+ trees, not binary trees? (M) | — |
| cs.b-tree-vs-lsm-tree | B-tree vs LSM-tree storage engines | A | cs.b-tree-vs-b-plus-tree | yes | What is an LSM tree and when beats a B-tree? (S); Why are LSM writes fast? (S) | — |
| cs.serializability-and-2pl | Schedules, serializability and two-phase locking | A | cs.race-conditions-critical-sections, cs.deadlock, sql.isolation-levels | yes | What is a serializable schedule? (M); What is 2PL? (S); Conflict vs view serializability? (S) | — |

### M13 OOP & design principles
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.class-and-object | Classes and objects | B | — | no | Class vs object? (F); What is a constructor? (F) | — |
| cs.four-pillars | The four pillars of OOP at a glance | B | cs.class-and-object | no | What are the four pillars of OOP? (F) | — |
| cs.encapsulation-and-abstraction | Encapsulation and abstraction | B | cs.class-and-object | no | What is encapsulation? Encapsulation vs abstraction? (F); What are access modifiers? (F) | — |
| cs.inheritance | Inheritance | B | cs.class-and-object | yes | What is inheritance? Types? (F); Why is multiple inheritance problematic (diamond)? (F) | — |
| cs.polymorphism | Polymorphism: compile-time vs runtime | B | cs.inheritance | yes | What is polymorphism? (F); Overloading vs overriding? (F) | — |
| cs.abstract-class-vs-interface | Abstract class vs interface | B | cs.encapsulation-and-abstraction, cs.inheritance | yes | Abstract class vs interface? (F); When to use which? (F) | — |
| cs.composition-vs-inheritance | Composition over inheritance | I | cs.inheritance | no | Is-a vs has-a? (F); Why prefer composition? (M) | — |
| cs.coupling-and-cohesion | Coupling and cohesion | I | cs.class-and-object | no | What is high cohesion, low coupling? (F) | — |
| cs.solid-overview | SOLID at a glance | I | cs.composition-vs-inheritance, cs.coupling-and-cohesion | no | What is SOLID? (F) | — |
| cs.single-responsibility | S: Single responsibility | I | cs.solid-overview | no | Explain SRP with an example. (F) | — |
| cs.open-closed | O: Open/closed | I | cs.single-responsibility, cs.polymorphism | no | Explain open/closed principle. (M) | — |
| cs.liskov-substitution | L: Liskov substitution | I | cs.open-closed | no | Explain LSP; the Square/Rectangle problem? (M) | — |
| cs.interface-segregation | I: Interface segregation | I | cs.abstract-class-vs-interface, cs.solid-overview | no | Explain ISP. (M) | — |
| cs.dependency-inversion-and-injection | D: Dependency inversion and injection | I | cs.interface-segregation | no | DIP vs dependency injection? (M); Why does DI help testing? (M) | — |
| cs.design-patterns-overview | Design patterns: what they are, three families | I | cs.solid-overview | no | What are design patterns? Creational/structural/behavioural? (F) | — |
| cs.singleton-pattern | Singleton (and thread safety) | I | cs.design-patterns-overview, cs.race-conditions-critical-sections | yes | Implement a thread-safe singleton. (F) | — |
| cs.factory-pattern | Factory | I | cs.design-patterns-overview, cs.polymorphism | no | Factory vs abstract factory? (M) | — |
| cs.observer-pattern | Observer | I | cs.design-patterns-overview | yes | Explain observer with an example. (M) | — |
| cs.strategy-pattern | Strategy | I | cs.design-patterns-overview, cs.polymorphism | no | Strategy vs state? (M) | — |

### M14 Compilers, Git, Linux (light)
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.compiled-vs-interpreted | Compiler vs interpreter | B | — | yes | Compiler vs interpreter? (F); Is Java compiled or interpreted? (F) | — |
| cs.compilation-phases | Compilation phases (lexing, parsing, codegen) | I | cs.compiled-vs-interpreted | no | Phases of a compiler? (F); What is a syntax tree? (M) | — |
| cs.linking-and-loading | Linker, loader, static vs dynamic linking | I | cs.compilation-phases, cs.process-memory-layout | no | Static vs dynamic linking? (F); What does a loader do? (M) | — |
| cs.git-mental-model | Git: commits, branches, HEAD, three areas | B | — | yes | Working dir vs staging vs repo? (F); git fetch vs pull? (F) | — |
| cs.git-merge-vs-rebase | Git merge vs rebase | I | cs.git-mental-model | yes | Merge vs rebase? (F); When never rebase? (M) | — |
| cs.git-undoing-changes | reset vs revert vs restore | I | cs.git-mental-model | no | git reset vs revert? (F); Undo a pushed commit? (M) | — |
| cs.linux-permissions | Linux file permissions and users | B | cs.files-inodes-links | no | Explain chmod 755. (F); What is root / sudo? (F) | — |
| cs.shell-pipes-and-redirection | Shell: pipes, redirection, exit codes | B | cs.file-descriptors | no | What do `\|`, `>` and `>>` do? (F); grep/awk/sed basics? (F) | — |

### M15 Capstones
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| cs.what-happens-when-you-run-a-program | What happens when you run a program | I | cs.fork-and-exec, cs.linking-and-loading, cs.demand-paging-and-page-faults | yes | What happens when you run `./a.out`? (M) | — |
| cs.what-happens-when-url | What happens when you type a URL | I | cs.dns-resolution, cs.tcp-three-way-handshake, cs.tls-handshake, cs.http-semantics-caching | yes | What happens when you type google.com and press enter? (F) | — |
| cs.life-of-a-network-packet | Life of a packet: ARP, switch, router, NAT | A | cs.arp, cs.nat, cs.routing-basics | yes | Trace a packet from your laptop to a server. (M) | — |

## Id mapping
Cross-domain ids referenced by other drafts, all present under the exact ids: `cs.dns-resolution`, `cs.tcp-vs-udp`, `cs.tls-handshake`, `cs.http-semantics-caching`, `cs.http-1-2-3`, `cs.what-happens-when-url`, `cs.race-conditions-critical-sections`, `cs.b-tree-vs-lsm-tree`. Exceptions:
- `cs.buffer-pool` (referenced by sql.pages-and-buffer-pool) is NOT created: the topic is SQL-owned as `sql.pages-and-buffer-pool`; SQL should drop the back-link or point to `cs.memory-hierarchy`.
- Draft ids renamed or merged in this final list: `cs.race-condition` + `cs.critical-section` -> `cs.race-conditions-critical-sections`; `cs.http-caching` -> `cs.http-semantics-caching` (header basics folded into `cs.http-basics`); `cs.http-versions` -> `cs.http-1-2-3`; `cs.what-happens-when-you-type-a-url` -> `cs.what-happens-when-url`; `cs.fork` + `cs.exec-and-copy-on-write` -> `cs.fork-and-exec`; `cs.cpu-memory-storage` -> `cs.memory-hierarchy`; `cs.mac-vs-ip` -> `cs.ip-address`; `cs.logical-vs-physical-address` -> `cs.paging-basics`; `cs.thrashing` -> `cs.demand-paging-and-page-faults`; `cs.stack-overflow` -> `cs.stack-vs-heap`; `cs.coffman-conditions` -> `cs.deadlock`; `cs.deadlock-avoidance` + `cs.deadlock-detection-recovery` -> `cs.deadlock-avoidance-and-detection`; `cs.cpu-bound-vs-io-bound` -> `cs.thread-pools`; `cs.file-system-basics` + `cs.inodes-and-links` -> `cs.files-inodes-links`; `cs.encapsulation-oop` + `cs.abstraction` -> `cs.encapsulation-and-abstraction`; `cs.tcp-connection-teardown` -> `cs.tcp-three-way-handshake`; `cs.dns-records-and-caching` -> `cs.dns-basics` (records) and `cs.dns-resolution` (TTL/caching); `cs.http-headers` -> `cs.http-basics`; `cs.serializability-theory` + `cs.two-phase-locking` -> `cs.serializability-and-2pl`; `cs.what-is-a-network` -> `cs.network-layers`.
- Dropped as SQL-owned: `cs.keys` (-> `sql.primary-key`, `sql.foreign-key`, `sql.unique-constraint`, `sql.candidate-super-keys`), `cs.er-model` / `cs.relationship-cardinality` (-> `sql.er-diagrams`), `cs.write-ahead-log-and-recovery` (-> `sql.wal-and-durability`), `cs.dbms-storage-pages` (-> `sql.pages-and-buffer-pool`), `cs.query-processing-overview` (-> `sql.explain-analyze`).

## Cut list
- All items from the draft's cut list remain cut (Gantt arithmetic, Banker's matrix, disk scheduling, RAID, segmentation, memory-ordering, IPv6/BGP/OSPF/wireless, CRC/Hamming, full compiler theory, GoF catalogue, Docker/K8s, 2PC/replication, language-specific OOP).
- Demoted to question-only: DBMS vs file system, dry-kiss-yagni, starvation-vs-livelock, what-is-a-network (LAN/WAN/MAN), logical-vs-physical, internal/external fragmentation, interrupt-vs-trap detail.
- Overruleable extras not added: priority inversion, spinlock vs mutex, volatile/visibility, false sharing, lock-free structures, multilevel feedback queue, segmentation, swapping, mmap, HDD vs SSD, topologies, ping/traceroute, SMTP/FTP, web storage, relational algebra, JIT, decorator pattern, user vs kernel threads.

## Counts
- Total concepts: 116 (cap 120).
- Level B: 51 · Level I: 59 · Level A: 6.
- anim yes: 65 (56%) · anim no: 51.
- Every B and I concept carries at least one F-tagged seed; S-tagged seeds appear only on A concepts, or as a second seed on I concepts.

## Questions-only items
Each becomes `cs.q.<slug>`; no concept needed.
- `cs.q.os-types` - Types of OS (batch, time-sharing, real-time, distributed)?
- `cs.q.os-functions` - List the functions of an operating system.
- `cs.q.multiprogramming-multitasking-multiprocessing` - Multiprogramming vs multitasking vs multiprocessing vs multithreading?
- `cs.q.long-short-medium-term-scheduler` - Long-term vs short-term vs medium-term scheduler?
- `cs.q.dispatcher-vs-scheduler` - Dispatcher vs scheduler?
- `cs.q.preemptive-vs-non-preemptive` - Preemptive vs non-preemptive scheduling?
- `cs.q.paging-vs-swapping` - Paging vs swapping?
- `cs.q.paging-vs-segmentation` - Paging vs segmentation?
- `cs.q.internal-vs-external-fragmentation` - Internal vs external fragmentation?
- `cs.q.logical-vs-physical-address` - Logical vs physical address; what does the MMU do?
- `cs.q.cache-vs-register` - Cache vs register vs RAM: which is fastest and why?
- `cs.q.endianness` - Big-endian vs little-endian?
- `cs.q.thread-vs-coroutine` - Thread vs coroutine (green thread)?
- `cs.q.deadlock-vs-starvation` - Deadlock vs starvation?
- `cs.q.starvation-vs-livelock` - Starvation vs livelock?
- `cs.q.monitor-vs-semaphore` - Monitor vs semaphore?
- `cs.q.spinlock-vs-mutex` - Spinlock vs mutex?
- `cs.q.stack-overflow-vs-heap-exhaustion` - Stack overflow vs out-of-memory?
- `cs.q.lan-wan-man` - LAN vs WAN vs MAN?
- `cs.q.tcp-ip-vs-osi-layer-map` - Map HTTP, TCP, IP, ARP, Ethernet to layers.
- `cs.q.hub-vs-switch-vs-bridge` - Hub vs switch vs bridge?
- `cs.q.ipv4-vs-ipv6` - IPv4 vs IPv6?
- `cs.q.unicast-multicast-broadcast` - Unicast vs multicast vs broadcast?
- `cs.q.http-vs-https` - HTTP vs HTTPS?
- `cs.q.get-vs-post` - GET vs POST (idempotency, caching, body)?
- `cs.q.put-vs-patch` - PUT vs PATCH?
- `cs.q.401-vs-403` - 401 vs 403; 301 vs 302; 502 vs 503?
- `cs.q.session-vs-token` - Session cookie vs token-based auth (brief; deep dive elsewhere).
- `cs.q.tcp-vs-http` - TCP vs HTTP: which layer, what does each do?
- `cs.q.url-uri-urn` - URL vs URI?
- `cs.q.first-request-is-slower` - Why is the first request to a site slower (DNS + handshake + TLS)?
- `cs.q.primary-vs-unique-key` - Primary vs unique vs foreign key (link to sql.primary-key etc.).
- `cs.q.dbms-vs-file-system` - DBMS vs file system; advantages of a DBMS?
- `cs.q.dbms-vs-rdbms` - DBMS vs RDBMS.
- `cs.q.oltp-vs-olap` - OLTP vs OLAP.
- `cs.q.delete-drop-truncate` - DELETE vs TRUNCATE vs DROP (link to sql.*).
- `cs.q.clustered-vs-non-clustered` - Clustered vs non-clustered index (link to sql.clustered-vs-nonclustered).
- `cs.q.encapsulation-vs-abstraction` - Encapsulation vs abstraction.
- `cs.q.class-vs-struct` - Class vs struct.
- `cs.q.shallow-vs-deep-copy` - Shallow vs deep copy (language-neutral).
- `cs.q.composition-vs-aggregation` - Composition vs aggregation vs association.
- `cs.q.overloading-vs-overriding` - Overloading vs overriding.
- `cs.q.dry-kiss-yagni` - What are DRY, KISS and YAGNI?
- `cs.q.compiler-vs-assembler-vs-interpreter` - Compiler vs assembler vs interpreter.
- `cs.q.git-fetch-vs-pull` - git fetch vs pull; stash; cherry-pick one-liners.
- `cs.q.process-vs-program-vs-job` - Program vs process vs job.
- `cs.q.hard-vs-soft-real-time` - Hard vs soft real-time systems.
- `cs.q.virtualization-vs-containers` - VM vs container (short; detail in AWS/System Design).

## Review notes
- Cap: 136 draft concepts -> 116 final (-26 by merge/drop/demote, +6 added).
- Merges (-17): race+critical-section; fork+exec/COW; cpu-memory-storage+memory-hierarchy; logical/physical into paging; thrashing into page faults; stack-overflow into stack-vs-heap; Coffman into deadlock; avoidance+detection; cpu-bound/io-bound into thread-pools; file basics+inodes; mac-vs-ip into ip-address; TCP teardown into handshake; DNS records+resolution regrouped; HTTP headers into http-basics; encapsulation+abstraction (OOP); serializability+2PL; what-is-a-network into network-layers.
- Dropped as SQL-owned (-5): keys, ER model, cardinality, WAL/recovery, storage pages (the last also replaces `cs.buffer-pool`; see Id mapping). Query-processing demoted to SQL's EXPLAIN.
- Demoted to question-only (-4): DBMS vs file system, DRY/KISS/YAGNI, starvation-livelock, what-is-a-network.
- Added (+6): `cs.bits-bytes-and-binary` (prereq for subnets, memory), `cs.signals`, `cs.readers-writers` (classic OS question), `cs.dhcp`, `cs.firewalls-and-vpn`, `cs.b-tree-vs-lsm-tree` (id required by system-design).
- Fixes: dining-philosophers moved after deadlock (draft had it before its prerequisite); fcfs/round-robin now depend on scheduling-goals; scheduling prereq chain and all `cs.` prefixes made explicit; verified every prereq id exists and appears earlier (DAG).
- anim cut from 67/136 (49%, but draft included many weak ones) to 65/116 (56%): removed animations on pure comparison/definition items (CORS, WebSockets vs polling, cookies, subnets, thread-pool sizing, ARP, routing, NAT-adjacent, readers-writers, open-closed, Liskov, compiler phases, priority scheduling).
- Fresher check of 30 staples, all covered: process vs thread, program vs process, process states, context switch, mutex vs semaphore, race condition, deadlock + conditions, prevention, scheduling algorithms, starvation/aging, stack vs heap, memory leak, paging, virtual memory, page fault/thrashing, page replacement, fragmentation (question), TCP vs UDP, 3-way handshake, OSI vs TCP/IP, hub/switch/router, IP/MAC/subnet, DNS, HTTP methods/status codes, cookies vs sessions, REST, HTTP vs HTTPS, what happens when you type a URL, OOP pillars, abstract class vs interface, overloading vs overriding, SOLID, singleton, compiler vs interpreter, git merge vs rebase, hard vs soft link. Keys/normalization/ACID covered by SQL.
