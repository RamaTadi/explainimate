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
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.bits-bytes-and-binary | Bits, bytes and binary numbers | B | — | yes | How is a number stored in binary? (F); What is a byte and what does 32-bit vs 64-bit mean? (F) | — | Eight toggling bit switches form a byte; the decimal value updates as bits flip, then widen to 32/64 bits [M] |
| cs.what-is-an-os | What an operating system does | B | — | yes | What is an operating system and its main functions? (F); Name types of OS (batch, multitasking, real-time). (F) | — | Apps request CPU, memory, disk; the OS layer in the middle arbitrates and hides the hardware [S] |
| cs.bootstrapping | Booting: from power-on to a running OS | B | cs.what-is-an-os | yes | What happens when you switch on a computer? (F) | — | Firmware runs, bootloader loads kernel, kernel starts first process, login appears [M] |
| cs.memory-hierarchy | CPU, RAM, disk and the memory hierarchy | B | cs.bits-bytes-and-binary | yes | RAM vs secondary storage? (F); Explain the memory hierarchy; why is cache faster than RAM? (F) | — | A pyramid of registers, cache, RAM, disk with size and latency bars; data fetched up the levels on a miss [M] |
| cs.kernel-vs-user-mode | Kernel mode vs user mode | B | cs.what-is-an-os | yes | What is the kernel? (F); Why do we need two modes of execution? (F) | — | App in user ring tries a privileged action, is blocked, and crosses into kernel via a controlled gate [M] |
| cs.system-calls | System calls | B | cs.kernel-vs-user-mode | yes | What is a system call? Give examples. (F); How does a user program ask the kernel to do something? (M) | — | A read() call travels from user program through the trap into the kernel and back with data [M] |
| cs.monolithic-vs-microkernel | Monolithic vs microkernel | I | cs.kernel-vs-user-mode | yes | Monolithic kernel vs microkernel? (F) | — | Same services (file, driver) inside one kernel block vs as separate user processes with messages between [S] |
| cs.interrupts | Interrupts and how the CPU reacts | I | cs.kernel-vs-user-mode | yes | What is an interrupt? (F); Interrupt vs trap vs exception? (M) | — | CPU running a program is interrupted by a keyboard signal, runs a handler, then resumes [S] |
| cs.locality-and-cpu-cache | Locality of reference and CPU caches | I | cs.memory-hierarchy | yes | What is locality of reference? (F); Why is iterating a 2D array row-wise faster? (M) | — | Row-wise vs column-wise walk of a 2D array: cache hits and misses counted [M] |

### M2 Processes & threads
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.program-vs-process | Program vs process | B | cs.what-is-an-os | yes | Program vs process? (F); What does a process contain? (F) | — | A file on disk (program) is loaded into memory and becomes a running process with its own resources [S] |
| cs.pcb-and-process-control-block | The process control block (PCB) | B | cs.program-vs-process | yes | What does the OS store for each process? (F); What is a PCB? (F) | — | A process card listing pid, state, registers, memory pointers is saved and restored at a switch [S] |
| cs.process-states | Process states and life cycle | B | cs.program-vs-process | yes | Explain the process states. (F); Can a process go from waiting straight to running? (M) | — | State diagram dot moves new, ready, running, waiting, terminated as events happen [M] |
| cs.thread-basics | What a thread is | B | cs.program-vs-process | yes | What is a thread? Why use threads? (F); What do threads share and what is private? (F) | — | One process box with several threads sharing code and heap but each with its own stack [M] |
| cs.process-vs-thread | Process vs thread | B | cs.thread-basics | yes | Process vs thread? (F); Which is faster to create and why? (F); What if one thread crashes? (M) | — | Side by side: two processes with separate memory vs two threads sharing it; one crashes and effect shown [M] |
| cs.user-vs-kernel-threads | User-level vs kernel-level threads | I | cs.thread-basics, cs.kernel-vs-user-mode | yes | User vs kernel threads? (M); What is the difference between user and kernel threads? (F) | — | Many user threads mapped onto one kernel thread blocks together; one-to-one does not [M] |
| cs.context-switch | Context switch | B | cs.process-states | yes | What is a context switch and why costly? (F); Thread vs process switch cost? (M) | — | CPU saves process A registers into its control block and loads B; idle overhead bar shown [M] |
| cs.cpu-bound-vs-io-bound | CPU-bound vs I/O-bound work | B | cs.process-states | yes | CPU-bound vs I/O-bound process? (F) | — | Two timelines: one burns CPU nonstop, one alternates short CPU bursts with long waits [S] |
| cs.concurrency-vs-parallelism | Concurrency vs parallelism | B | cs.thread-basics | yes | Concurrency vs parallelism? (F); Can you have concurrency on a single core? (F) | — | One core interleaving two tasks vs two cores running them at the same instant [S] |
| cs.fork-and-exec | Creating a process: fork and exec | I | cs.process-states, cs.system-calls | yes | What does fork() return in parent and child? (F); How many processes after three fork() calls? (F); What does exec() do? (M) | — | fork() clones a process into parent and child with different return values; exec replaces the child image [M] |
| cs.zombie-and-orphan | Zombie and orphan processes | I | cs.fork-and-exec | yes | Zombie vs orphan process? (F); How do you get rid of zombies? (M) | — | Child exits and lingers as a zombie until the parent reads its status; orphan adopted by init [S] |
| cs.ipc-overview | Inter-process communication | I | cs.process-vs-thread | yes | What are the IPC mechanisms? (F); Pipe vs message queue vs shared memory? (M) | — | Pipe, message queue, shared memory each moving data between two processes [M] |
| cs.signals | Signals | I | cs.process-states, cs.system-calls | yes | What is a signal? SIGKILL vs SIGTERM? (F); Ctrl+C: what happens? (M) | — | Ctrl+C sends SIGINT to a process; handler runs or default action kills; SIGKILL cannot be caught [S] |
| cs.thread-pools | Thread pools and CPU-bound vs I/O-bound work | I | cs.concurrency-vs-parallelism | yes | What is a thread pool and why use one? (M); How would you size a pool for CPU-bound vs I/O-bound work? (M); What is a thread pool? (F) | — | Tasks queue up and a fixed set of worker threads pick them up; sizing for CPU vs I/O work [M] |

### M3 CPU scheduling
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.scheduling-goals | Why scheduling and what it optimises | B | cs.process-states | yes | What is CPU scheduling? (F); Throughput vs turnaround vs waiting vs response time? (F) | — | One CPU timeline with competing metrics (throughput, waiting, response) highlighted for the same jobs [S] |
| cs.fcfs-and-sjf | FCFS and shortest-job-first | B | cs.scheduling-goals | yes | Explain FCFS; what is the convoy effect? (F); Why is SJF optimal yet impractical? (M) | — | Same jobs scheduled FCFS and SJF on a timeline; convoy effect and average wait compared [M] |
| cs.round-robin | Round robin and time quantum | B | cs.scheduling-goals | yes | How does round robin work? (F); What if the quantum is too large or too small? (F) | — | Jobs rotate through fixed time slices; quantum slider shows too small vs too large [M] |
| cs.priority-and-starvation | Priority scheduling, starvation, aging | I | cs.scheduling-goals | yes | What is starvation and how does aging fix it? (F); Preemptive vs non-preemptive? (F) | — | Low-priority job never runs while high-priority arrivals continue; aging raises its priority until it runs [M] |
| cs.scheduling-worked-examples | Worked scheduling problems: Gantt charts and waiting time | B | cs.fcfs-and-sjf, cs.round-robin | yes | Calculate average waiting time for FCFS, SJF and RR on this table. (F) | — | A job table is drawn on a Gantt chart step by step while turnaround and waiting time are computed live [M] |
| cs.multilevel-feedback-queue | Multilevel feedback queue | I | cs.round-robin, cs.priority-and-starvation | yes | What is a multilevel feedback queue? (F) | — | Jobs start at high queue, drop a level when they use their whole slice, I/O-bound ones stay high [M] |

### M4 Memory management
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.process-memory-layout | Memory layout of a process | B | cs.program-vs-process, cs.memory-hierarchy | yes | Draw the memory layout (text, data, heap, stack). (F) | — | A process address space stacked as text, data, heap, stack with arrows showing growth [M] |
| cs.stack-vs-heap | Stack vs heap (incl. stack overflow) | B | cs.process-memory-layout | yes | Stack vs heap? (F); Which is faster and why? (F); What causes a stack overflow? (F) | — | Function calls push and pop stack frames; heap blocks allocated and freed; runaway recursion overflows [M] |
| cs.stack-overflow | Stack overflow | B | cs.stack-vs-heap | yes | What causes a stack overflow? (F) | — | Infinite recursion keeps pushing frames until the stack limit is hit and the process crashes [S] |
| cs.memory-leaks-and-dangling | Memory leaks, dangling pointers, segfaults | B | cs.stack-vs-heap | yes | What is a memory leak? (F); Dangling vs null pointer? (F); What causes a segmentation fault? (F) | — | Allocations lose their pointer and pile up; a freed block pointer dangles and a read crashes [M] |
| cs.garbage-collection-basics | Garbage collection: reachability and reclaim | I | cs.memory-leaks-and-dangling | yes | How does garbage collection work? (F); Reference counting vs tracing? (M) | — | Object graph from roots; unreachable nodes are marked and swept away [M] |
| cs.paging-basics | Paging: logical vs physical addresses, pages, frames | B | cs.process-memory-layout | yes | What is paging? Page vs frame? (F); Logical vs physical address; what does the MMU do? (F); How does paging avoid external fragmentation? (F) | — | A process cut into pages dropped into scattered physical frames through a page table [M] |
| cs.logical-vs-physical-address | Logical vs physical addresses and the MMU | B | cs.paging-basics | yes | Logical vs physical address; what does the MMU do? (F) | — | CPU emits a logical address; the MMU maps it to a physical address with a base-plus-offset or page lookup [S] |
| cs.virtual-memory | Virtual memory | B | cs.paging-basics | yes | What is virtual memory and why? (F); Can a program larger than RAM run? (F) | — | A program larger than RAM runs with only needed pages resident, the rest on disk [M] |
| cs.fragmentation | Internal vs external fragmentation | B | cs.paging-basics | yes | Internal vs external fragmentation? (F) | — | Fixed blocks waste space inside; variable blocks leave gaps between that cannot fit a request [M] |
| cs.segmentation | Segmentation | I | cs.paging-basics | yes | Paging vs segmentation? (F) | — | Program split into variable-size code, data, stack segments with base and limit checks [S] |
| cs.page-table | Page tables and address translation | I | cs.paging-basics | yes | How is a virtual address translated? (F); What is in a page-table entry? (M) | — | Virtual address split into page number and offset, looked up to a frame, then recombined [M] |
| cs.tlb | TLB | I | cs.page-table | yes | What is a TLB? (F); What is a TLB miss? (M) | — | Translation first checks a small fast TLB; hit skips the page table, miss walks it and fills the TLB [M] |
| cs.multi-level-page-tables | Multi-level page tables | I | cs.page-table | yes | Why use multi-level page tables? (M); Why is a single page table too big? (F) | — | A huge single table replaced by a two-level tree where unused branches are never allocated [M] |
| cs.demand-paging-and-page-faults | Demand paging, page faults and thrashing | I | cs.virtual-memory, cs.page-table | yes | What is a page fault? What happens on one? (F); What is thrashing and how do you fix it? (F) | — | Access to a non-resident page raises a fault; OS loads the page from disk and retries [M] |
| cs.thrashing | Thrashing | I | cs.demand-paging-and-page-faults | yes | What is thrashing and how do you fix it? (F) | — | Too many processes: page-fault rate spikes and CPU utilisation collapses; lowering degree of multiprogramming recovers [M] |
| cs.page-replacement | Page replacement: FIFO, LRU, optimal | I | cs.demand-paging-and-page-faults | yes | Explain LRU page replacement. (F); What is Belady's anomaly? (M) | — | Same reference string run through FIFO, LRU and Optimal with fault counts compared [M] |
| cs.swapping-and-mmap | Swapping and memory-mapped files | I | cs.virtual-memory | yes | Paging vs swapping? (F); What is mmap? (M) | — | A whole idle process swapped to disk and back; a file mapped into the address space and read like memory [M] |
| cs.memory-allocation | Dynamic allocation: malloc, free and fragmentation | I | cs.stack-vs-heap, cs.fragmentation | yes | How does malloc work? (F); What is heap fragmentation? (M) | — | A heap strip of blocks allocated and freed with a free list searched for a fit [M] |

### M5 Synchronization
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.race-conditions-critical-sections | Race conditions and critical sections | B | cs.thread-basics | yes | What is a race condition? (F); Why does `counter++` break with two threads? (F); What is a critical section? (F) | — | Two threads read, add one and write counter++ interleaved so an update is lost [M] |
| cs.mutex | Mutex (lock) | B | cs.race-conditions-critical-sections | yes | What is a mutex? (F); What if a thread forgets to unlock? (F) | — | Only the thread holding the lock enters the critical section; others wait in line [M] |
| cs.semaphore | Semaphore: counting and binary | B | cs.race-conditions-critical-sections | yes | What is a semaphore? wait/signal? (F); Binary vs counting semaphore? (F) | — | A counter of permits: wait decrements and may block, signal increments; binary vs counting [M] |
| cs.mutex-vs-semaphore | Mutex vs semaphore | B | cs.mutex, cs.semaphore | yes | Difference between mutex and semaphore? (F); Can a binary semaphore replace a mutex? (M) | — | Same two threads under a mutex (owner unlocks) vs a semaphore (anyone signals) [M] |
| cs.spinlock-vs-mutex | Spinlock vs mutex | I | cs.mutex | yes | Spinlock vs mutex? (F) | — | Waiter busy-loops burning CPU (spin) vs sleeping until woken (mutex) for short and long waits [S] |
| cs.thread-safety | Thread safety and reentrancy | I | cs.mutex | yes | What does thread-safe mean? (F); Reentrant vs thread-safe? (M) | — | A shared structure used by two threads corrupts unless guarded; reentrant function safe by design [S] |
| cs.priority-inversion | Priority inversion | A | cs.mutex, cs.priority-and-starvation | yes | What is priority inversion? (M); How is it solved? (S) | — | Low-priority task holds a lock, medium task preempts it, high-priority task stalls; priority inheritance fixes [M] |
| cs.condition-variables-monitors | Condition variables and monitors | I | cs.mutex | yes | What is a monitor? (F); Why wait() in a while loop? (M) | — | A thread waits on a condition and sleeps; another signals; the while-loop recheck shown [M] |
| cs.producer-consumer | Producer-consumer problem | I | cs.semaphore, cs.condition-variables-monitors | yes | Solve producer-consumer with semaphores. (F) | — | Bounded buffer filled by a producer and drained by a consumer using empty/full semaphores [M] |
| cs.readers-writers | Readers-writers problem | I | cs.mutex, cs.semaphore | yes | What is the readers-writers problem? (F); What is a read-write lock? (M) | — | Many readers share the lock at once but a writer needs exclusive access [M] |
| cs.atomic-operations-and-cas | Atomic operations and compare-and-swap | A | cs.race-conditions-critical-sections | yes | What is an atomic operation? (M); How does compare-and-swap work? (S) | — | CAS compares expected value then swaps in one step; a loser retries [M] |
| cs.volatile-and-visibility | Visibility between threads: caches and volatile | A | cs.race-conditions-critical-sections, cs.locality-and-cpu-cache | yes | What does volatile do? (M) | — | Thread A updates a flag in its cache but thread B keeps reading the stale value until it is flushed [M] |
| cs.false-sharing | False sharing | A | cs.locality-and-cpu-cache, cs.thread-basics | yes | What is false sharing? (S) | — | Two threads write different variables on one cache line which bounces between cores [M] |
| cs.lock-free-structures | Lock-free data structures | A | cs.atomic-operations-and-cas | yes | What does lock-free mean? (S) | — | A stack push by CAS retry loop while two threads compete and nobody blocks [M] |

### M6 Deadlock
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.deadlock | Deadlock and its four conditions | B | cs.mutex | yes | What is deadlock? Give an example. (F); What are the four necessary conditions? (F); Write code that deadlocks. (M) | — | Two threads each hold one lock and wait for the other, a cycle forms in the wait graph [M] |
| cs.coffman-conditions | The four deadlock conditions (Coffman) | B | cs.deadlock | yes | What are the four necessary conditions for deadlock? (F) | — | Four checkboxes (mutual exclusion, hold and wait, no preemption, circular wait) all lit when a deadlock forms; break one and it clears [M] |
| cs.livelock-and-starvation | Livelock and starvation | I | cs.deadlock | yes | Deadlock vs livelock vs starvation? (F) | — | Two people sidestepping each other endlessly in a corridor (livelock) vs one waiting forever behind others (starvation) [S] |
| cs.deadlock-prevention | Deadlock prevention (lock ordering) | I | cs.deadlock | yes | How do you prevent deadlock? (F); How does lock ordering help? (M) | — | Same two threads acquire locks in a global order and no cycle can form [M] |
| cs.deadlock-avoidance | Deadlock avoidance and safe states | I | cs.deadlock-prevention | yes | What is a safe state? (M); Prevention vs avoidance? (F) | — | Resource allocation checked against a safe sequence before granting; an unsafe grant is refused [M] |
| cs.bankers-algorithm | Banker's algorithm | I | cs.deadlock-avoidance | yes | Explain the banker's algorithm with an example. (F) | — | Available, allocation and need tables updated step by step while a safe order of processes is found [L] |
| cs.deadlock-detection-recovery | Deadlock detection and recovery | I | cs.deadlock-prevention | yes | How do you detect and recover from deadlock? (F); What is the ostrich algorithm? (F) | — | Wait-for graph scanned for a cycle; a victim process is killed or rolled back to break it [M] |
| cs.dining-philosophers | Dining philosophers | I | cs.deadlock, cs.semaphore | yes | Explain dining philosophers and a solution. (F) | — | Five philosophers and forks around a table deadlock with naive picks; ordered pick fixes it [M] |

### M7 Files & I/O
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.files-inodes-links | Files, directories, inodes, hard and soft links | B | cs.what-is-an-os | yes | What is a file system? (F); Hard link vs soft link? (F); What is an inode? (M) | — | A directory entry points to an inode that points to data blocks; hard link adds a second name, soft link a path [M] |
| cs.disk-scheduling | Disk scheduling: FCFS, SSTF, SCAN | I | cs.files-inodes-links | yes | Explain SCAN disk scheduling. (F) | — | A disk head sweeping across tracks serving the same request queue under three algorithms with total head travel counted [M] |
| cs.hdd-vs-ssd-and-raid | HDD vs SSD and RAID levels | I | cs.memory-hierarchy | yes | RAID 0 vs 1 vs 5? (F); HDD vs SSD? (F) | — | Same blocks striped, mirrored or with parity across disks; pull one disk and see what survives [M] |
| cs.file-descriptors | File descriptors and standard streams | I | cs.system-calls, cs.files-inodes-links | yes | What is a file descriptor? stdin/stdout/stderr? (F) | — | A process table of fd numbers 0,1,2 mapped to stdin, stdout, stderr and opened files [S] |
| cs.io-buffering-and-dma | I/O buffering, caching and DMA | I | cs.interrupts, cs.file-descriptors | yes | What is DMA? (F); What is buffering? (F) | — | A device copies data into memory by DMA while the CPU does other work, then raises one interrupt [M] |
| cs.blocking-vs-non-blocking-io | Blocking vs non-blocking, sync vs async I/O | I | cs.system-calls, cs.thread-basics | yes | Blocking vs non-blocking I/O? (F); Synchronous vs asynchronous? (M) | — | Thread blocks waiting for data vs polling or being notified while doing other work [M] |
| cs.event-loop-and-epoll | Event loop and I/O multiplexing | A | cs.blocking-vs-non-blocking-io | yes | How can one thread serve thousands of connections? (S); select vs epoll? (S) | — | One thread watches many sockets and handles whichever is ready [M] |

### M8 Network fundamentals
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.network-layers | Layered model: OSI vs TCP/IP (and LAN vs WAN) | B | — | yes | Explain the OSI layers. (F); OSI vs TCP/IP? (F); Which layer is TCP / IP / HTTP / a switch? (F); LAN vs WAN? (F) | — | Message travels down seven or four layers and back up, each layer labelled with an example protocol [M] |
| cs.what-is-a-network | What a network is: LAN, WAN, topologies | B | cs.network-layers | yes | LAN vs WAN vs MAN? (F); Name network topologies. (F) | — | Devices wired in bus, star, ring and mesh with one link cut to show which topologies survive [M] |
| cs.client-server-vs-p2p | Client-server vs peer-to-peer | B | cs.network-layers | yes | Client-server vs peer-to-peer? (F) | — | Many clients asking one server vs peers swapping file pieces directly [S] |
| cs.encapsulation | Encapsulation: headers wrapped layer by layer | B | cs.network-layers | yes | What is encapsulation in networking? (F); Segment vs packet vs frame? (F) | — | Data gets segment, packet, frame headers wrapped round it as it descends, unwrapped on arrival [M] |
| cs.circuit-vs-packet-switching | Circuit vs packet switching | B | cs.network-layers | yes | Circuit vs packet switching? (F) | — | A dedicated reserved line vs a message cut into packets that take different paths and reassemble [S] |
| cs.latency-bandwidth-throughput | Latency, bandwidth, throughput | B | cs.network-layers | yes | Latency vs bandwidth vs throughput? (F); What is RTT? (F) | — | Pipe analogy: length is latency, width is bandwidth, actual flow is throughput; RTT ping shown [S] |
| cs.ip-address | IP and MAC addresses; IPv4 vs IPv6 | B | cs.network-layers | yes | What is an IP address? IPv4 vs IPv6? (F); Public vs private IP? (F); MAC vs IP address? (F) | — | An address split into network and host bits; private vs public ranges and MAC vs IP labelling on a frame [M] |
| cs.mac-vs-ip | MAC vs IP addresses | B | cs.ip-address | yes | MAC vs IP address? (F) | — | A packet hopping across routers: IP stays the same end to end, MAC rewrites at each hop [M] |
| cs.subnets-and-cidr | Subnet masks and CIDR | I | cs.ip-address, cs.bits-bytes-and-binary | yes | What is a subnet mask? (F); What does /24 mean? How many hosts? (F) | — | A /24 mask applied bit by bit to find network and host part; host count computed [M] |
| cs.hub-switch-router | Hub vs switch vs router | B | cs.ip-address | yes | Hub vs switch vs router? (F); What is a gateway? (F) | — | A frame goes through a hub (to all), a switch (to one port by MAC), a router (to another network) [M] |
| cs.arp | ARP: finding a MAC for an IP | I | cs.hub-switch-router | yes | What is ARP? (F) | — | Host broadcasts who has this IP, owner replies with its MAC, entry cached [S] |
| cs.routing-basics | How a router forwards packets | I | cs.hub-switch-router, cs.subnets-and-cidr | yes | How does a router choose the next hop? (M); Static vs dynamic routing? (M); What does a router do? (F) | — | Router reads destination IP, finds longest matching route entry, forwards to the next hop [M] |
| cs.ping-and-traceroute | ping, traceroute and basic diagnostics | I | cs.routing-basics | yes | How do you debug a connection that does not work? (F); How does traceroute work? (M) | — | Packets with rising TTL expire at each router in turn revealing the route [M] |
| cs.nat | NAT and private networks | I | cs.ip-address | yes | What is NAT and why is it used? (F); How does a home router share one public IP? (M) | — | Private hosts share one public IP; the NAT table maps ports and rewrites addresses both ways [M] |
| cs.dhcp | DHCP | I | cs.ip-address | yes | What is DHCP and how does a device get an IP? (F) | — | New device broadcasts discover, gets offer, requests and acknowledges an IP lease [S] |
| cs.ports-and-sockets | Ports and sockets | B | cs.ip-address | yes | What is a port? What is a socket? (F); Well-known ports (80, 443, 22)? (F) | — | One IP address with many numbered ports each delivering to a different app; socket as IP plus port pair [S] |
| cs.firewalls-and-vpn | Firewalls and VPNs | I | cs.ports-and-sockets | yes | What is a firewall? (F); VPN vs proxy? (F) | — | Packets checked against rules at a gateway; VPN wraps traffic in an encrypted tunnel [S] |

### M9 Transport layer
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.tcp-vs-udp | TCP vs UDP | B | cs.ports-and-sockets | yes | TCP vs UDP? (F); When would you choose UDP? (F); Why do video calls and DNS use UDP? (M) | — | Same data sent by TCP (ordered, acknowledged) and UDP (fire and forget) over a lossy link [M] |
| cs.tcp-three-way-handshake | TCP handshake and connection teardown | B | cs.tcp-vs-udp | yes | Explain the 3-way handshake. (F); Why three steps, not two? (M); How does TCP close a connection; TIME_WAIT? (M) | — | SYN, SYN-ACK, ACK exchange then FIN teardown on a timeline [M] |
| cs.udp-use-cases | Why UDP: streaming, DNS, games | I | cs.tcp-vs-udp | yes | Why do video calls and DNS use UDP? (F) | — | A video call dropping a lost packet and continuing vs TCP freezing to retransmit [S] |
| cs.tcp-reliability | Sequence numbers, ACKs, retransmission | I | cs.tcp-three-way-handshake | yes | How does TCP guarantee reliable delivery? (F); What triggers a retransmit? (M) | — | Numbered segments, ACKs and a lost segment retransmitted after timeout [M] |
| cs.tcp-flow-control | Flow control and the sliding window | I | cs.tcp-reliability | yes | Flow control vs congestion control? (F); What is a sliding window? (M) | — | Receiver advertises a window; sliding window of sender advances as ACKs arrive; zero window stalls [M] |
| cs.tcp-congestion-control | Congestion control: slow start and AIMD | A | cs.tcp-flow-control | yes | How does TCP slow start work? (M); Explain AIMD / the sawtooth. (S) | — | Congestion window sawtooth: slow start doubles, congestion avoidance adds one, loss halves [M] |

### M10 Web & application protocols
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.dns-basics | What DNS does; record types (A, CNAME, MX) | B | cs.ip-address | yes | What is DNS? (F); A vs CNAME vs MX? (F); Which port and protocol does DNS use? (F) | — | Name lookup returns A, CNAME and MX records for one domain in a record table [S] |
| cs.dns-resolution | Recursive and iterative DNS resolution, TTL and caching | I | cs.dns-basics | yes | Walk through DNS resolution (root, TLD, authoritative). (F); Recursive vs iterative? (M); What does TTL control? (M) | — | Resolver asks root, TLD and authoritative servers in turn, caching with TTL [M] |
| cs.smtp-and-ftp | Email (SMTP, IMAP) and FTP | I | cs.tcp-vs-udp | yes | How does email get delivered? (F); FTP vs SFTP? (F) | — | A message hops from sender client to SMTP server to recipient server and is fetched by IMAP [M] |
| cs.http-basics | HTTP request and response (incl. headers) | B | cs.tcp-vs-udp | yes | What is HTTP? Anatomy of a request? (F); Is HTTP stateless? (F); Content-Type, Authorization, Host? (F) | — | A request with method, path and headers goes out and a response with status and body returns [M] |
| cs.url-anatomy | Anatomy of a URL (and URI vs URL) | B | cs.http-basics | yes | What are the parts of a URL? (F); URL vs URI? (F) | — | A URL string broken into scheme, host, port, path, query, fragment pieces [S] |
| cs.http-headers | HTTP headers that matter | B | cs.http-basics | yes | What do Content-Type, Authorization and Host do? (F) | — | A request and response with headers highlighted one at a time and their effect shown [S] |
| cs.http-methods | HTTP methods and idempotency | B | cs.http-basics | yes | GET vs POST? (F); PUT vs POST vs PATCH? (F); What is idempotent? (M) | — | GET, POST, PUT, DELETE on a resource; repeat the call to show which are idempotent [M] |
| cs.http-status-codes | Status codes | B | cs.http-basics | yes | 200/301/302/400/401/403/404/500/502/503? (F); 401 vs 403? (F) | — | Request outcomes sorted into 2xx, 3xx, 4xx, 5xx lanes with meaning [S] |
| cs.cookies-and-sessions | Cookies and sessions | B | cs.http-basics | yes | How does a site remember you if HTTP is stateless? (F); Cookie vs session? (F) | — | Server sets a cookie holding a session id; browser sends it back on later requests [M] |
| cs.web-storage-and-tokens | Browser storage: cookies, localStorage, sessionStorage | B | cs.cookies-and-sessions | yes | Cookie vs localStorage vs sessionStorage? (F) | — | Three browser boxes with different lifetime and what is sent to the server [S] |
| cs.http-semantics-caching | HTTP caching: Cache-Control, ETag, 304 | I | cs.http-methods, cs.http-status-codes | yes | How does browser caching work? (F); What does 304 mean? (M) | — | Browser cache serves fresh copy, revalidates with ETag and receives 304 [M] |
| cs.rest-principles | REST: resources, verbs, statelessness | B | cs.http-methods | yes | What is REST? REST vs SOAP? (F); What makes an API RESTful? (F) | — | Resources addressed by URLs and manipulated by verbs; each request self-contained (stateless) [S] |
| cs.http-1-2-3 | HTTP/1.1 vs HTTP/2 vs HTTP/3 | I | cs.http-basics, cs.tcp-reliability | yes | What does HTTP/2 improve? (M); What is keep-alive? (F); Why does HTTP/3 use QUIC? (S) | — | Several requests on HTTP/1.1 queue, on HTTP/2 multiplex on one connection, HTTP/3 over QUIC avoids blocking [M] |
| cs.head-of-line-blocking | Head-of-line blocking | A | cs.tcp-reliability, cs.http-1-2-3 | yes | What is head-of-line blocking? (S) | — | One lost packet stalls all multiplexed streams on TCP; QUIC streams proceed independently [M] |
| cs.cors-and-same-origin | Same-origin policy and CORS | I | cs.http-basics | yes | What is CORS and why does it exist? (M); What is the same-origin policy? (F) | — | A page on origin A fetches origin B and is blocked unless the response carries the allow header [S] |
| cs.websockets-vs-polling | WebSockets vs polling vs SSE | I | cs.http-basics | yes | HTTP vs WebSocket? (F); Polling vs long polling? (M) | — | Repeated polling requests vs one persistent socket pushing messages [M] |
| cs.proxy-vs-reverse-proxy | Forward proxy vs reverse proxy | I | cs.http-basics | yes | Forward vs reverse proxy? (F); Proxy vs VPN? (F) | — | Client behind a forward proxy vs servers hidden behind a reverse proxy [S] |

### M11 Security on the wire
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.encryption-symmetric-vs-asymmetric | Symmetric vs asymmetric encryption | B | — | yes | Symmetric vs asymmetric? (F); Why use both in HTTPS? (M) | — | One shared key locks and unlocks vs a public key locks, private key unlocks; both combined in HTTPS [M] |
| cs.hashing-vs-encryption | Hashing vs encryption | B | — | yes | Hashing vs encryption? (F); Why salt passwords? (F) | — | Hash is one-way and fixed length; encryption reverses with a key; a salt changes the hash [M] |
| cs.digital-signatures-and-certificates | Digital signatures and certificates | I | cs.encryption-symmetric-vs-asymmetric, cs.hashing-vs-encryption | yes | What is a digital certificate? (F); What is a certificate authority? (M) | — | Sender signs a hash with private key, receiver verifies with public key; CA vouches for the key [M] |
| cs.tls-handshake | TLS handshake and HTTPS | I | cs.digital-signatures-and-certificates, cs.tcp-three-way-handshake | yes | How does HTTPS work? (F); HTTP vs HTTPS? (F); What happens in a TLS handshake? (M) | — | Hello, certificate check, key exchange and encrypted traffic starts, as a message timeline [M] |
| cs.network-attacks | Common network attacks: DDoS, MITM, spoofing, ARP poisoning | I | cs.tcp-three-way-handshake, cs.arp | yes | What is a DDoS attack? (F); What is a man-in-the-middle attack? (F) | — | A flood of fake SYNs fills a server queue; an interceptor sits between two parties until TLS blocks it [M] |

### M12 DBMS theory (SQL owns keys, ER diagrams, ACID, isolation, MVCC, WAL, normalization, index usage, EXPLAIN)
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.functional-dependencies | Functional dependencies and closure | I | sql.candidate-super-keys | yes | What is a functional dependency? (F); How is it used to find candidate keys? (M) | — | Table where attribute A determines B; closure grown step by step until a candidate key appears [M] |
| cs.dbms-vs-file-system | DBMS vs file system | B | cs.files-inodes-links | yes | DBMS vs file system? (F); Advantages of a DBMS? (F) | — | Same task of updating a customer in two files with inconsistency vs a DBMS keeping one consistent copy [S] |
| cs.dbms-vs-rdbms | DBMS vs RDBMS and database types | B | cs.dbms-vs-file-system | yes | DBMS vs RDBMS? (F) | — | Data stored as plain records vs related tables with keys and constraints [S] |
| cs.relational-algebra | Relational algebra: select, project, join | I | cs.functional-dependencies | yes | What are the basic relational algebra operators? (F) | — | A table filtered by select, narrowed by project and combined by join step by step [M] |
| cs.b-tree-vs-b-plus-tree | B-tree vs B+ tree | I | sql.b-tree-index | yes | B-tree vs B+ tree? (F); Why do databases use B+ trees, not binary trees? (M) | — | Search down a B-tree vs a B+ tree where leaves are linked for range scans [M] |
| cs.hash-vs-tree-index | Hash index vs tree index | I | cs.b-tree-vs-b-plus-tree | yes | Hash index vs B-tree index? (F) | — | Equality lookup is one hop with a hash, but a range query forces a scan; the tree handles both [M] |
| cs.query-processing-overview | Query processing: parse, optimise, execute | I | cs.b-tree-vs-b-plus-tree, sql.explain-analyze | yes | How does a database execute a query? (F) | — | SQL turns into a parse tree, optimiser picks a plan, executor streams rows [M] |
| cs.b-tree-vs-lsm-tree | B-tree vs LSM-tree storage engines | A | cs.b-tree-vs-b-plus-tree | yes | What is an LSM tree and when beats a B-tree? (S); Why are LSM writes fast? (S) | — | Writes buffer in memory then flush to sorted files and compact vs in-place B-tree page updates [M] |
| cs.serializability-theory | Schedules and serializability | A | cs.race-conditions-critical-sections, cs.deadlock, sql.isolation-levels | yes | What is a serializable schedule? (M); Conflict vs view serializability? (S) | — | Two transactions interleaved and checked against a serial order with a precedence graph [M] |
| cs.two-phase-locking | Two-phase locking | A | cs.serializability-theory, cs.mutex | yes | What is 2PL? (S); Why can 2PL deadlock? (S) | — | Locks only grow then only shrink across a transaction timeline; a deadlock cycle appears [M] |

### M13 OOP & design principles
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.class-and-object | Classes and objects | B | — | yes | Class vs object? (F); What is a constructor? (F) | — | A class blueprint stamps out several objects each with its own field values [S] |
| cs.four-pillars | The four pillars of OOP at a glance | B | cs.class-and-object | yes | What are the four pillars of OOP? (F) | — | Four tiles (encapsulation, abstraction, inheritance, polymorphism) each lit with a one-line mini example [S] |
| cs.static-members | Static vs instance members | B | cs.class-and-object | yes | Static vs non-static member? (F) | — | One shared counter on the class vs separate fields on each object [S] |
| cs.encapsulation-oop | Encapsulation | B | cs.class-and-object | yes | What is encapsulation? (F); What are access modifiers? (F) | — | Private fields hidden behind public methods; direct poke refused, getter allowed [S] |
| cs.abstraction | Abstraction | B | cs.class-and-object | yes | Encapsulation vs abstraction? (F) | — | A car driver sees steering and pedals while the engine details are hidden [S] |
| cs.inheritance | Inheritance | B | cs.class-and-object | yes | What is inheritance? Types? (F); Why is multiple inheritance problematic (diamond)? (F) | — | Child class gains parent fields and methods; diamond problem shown with two parents [M] |
| cs.polymorphism | Polymorphism: compile-time vs runtime | B | cs.inheritance | yes | What is polymorphism? (F); Overloading vs overriding? (F) | — | Same call on different shapes runs different code; overload picked at compile time, override at run time [M] |
| cs.overloading-vs-overriding | Overloading vs overriding | B | cs.polymorphism | yes | Overloading vs overriding? (F) | — | Same method name with different parameters picked at compile time vs subclass replacing the parent method picked at run time [M] |
| cs.shallow-vs-deep-copy | Shallow vs deep copy | B | cs.class-and-object | yes | Shallow vs deep copy? (F) | — | Copying an object holding a list: shallow copies share the list, deep copy gets its own [M] |
| cs.abstract-class-vs-interface | Abstract class vs interface | B | cs.abstraction, cs.inheritance | yes | Abstract class vs interface? (F); When to use which? (F) | — | Abstract class with shared code vs interface as pure contract implemented by unrelated classes [M] |
| cs.composition-vs-inheritance | Composition over inheritance | I | cs.inheritance | yes | Is-a vs has-a? (F); Why prefer composition? (M) | — | A rigid inheritance tree rebuilt by plugging parts into a class (has-a) [M] |
| cs.coupling-and-cohesion | Coupling and cohesion | I | cs.class-and-object | yes | What is high cohesion, low coupling? (F) | — | Tangled class dependencies untangled into focused classes with few links [S] |
| cs.solid-overview | SOLID at a glance | I | cs.composition-vs-inheritance, cs.coupling-and-cohesion | yes | What is SOLID? (F) | — | Five SOLID letters unfold as five small before/after class sketches [S] |
| cs.dry-kiss-yagni | DRY, KISS and YAGNI | B | cs.coupling-and-cohesion | yes | What are DRY, KISS and YAGNI? (F) | — | Copied code merged into one function (DRY); an over-built design simplified (KISS, YAGNI) [S] |
| cs.single-responsibility | S: Single responsibility | I | cs.solid-overview | yes | Explain SRP with an example. (F) | — | A class doing billing, email and storage split into three focused classes [S] |
| cs.open-closed | O: Open/closed | I | cs.single-responsibility, cs.polymorphism | yes | Explain open/closed principle. (M); What does open for extension, closed for modification mean? (F) | — | Adding a new shape requires editing an if-chain vs just adding a subclass [S] |
| cs.liskov-substitution | L: Liskov substitution | I | cs.open-closed | yes | Explain LSP; the Square/Rectangle problem? (M); What is the Liskov substitution principle in one line? (F) | — | Square substituted for Rectangle breaks a width/height test; a correct hierarchy passes [M] |
| cs.interface-segregation | I: Interface segregation | I | cs.abstract-class-vs-interface, cs.solid-overview | yes | Explain ISP. (M); Why avoid fat interfaces? (F) | — | A fat interface forcing empty methods split into small role interfaces [S] |
| cs.dependency-inversion-and-injection | D: Dependency inversion and injection | I | cs.interface-segregation | yes | DIP vs dependency injection? (M); Why does DI help testing? (M); What is dependency injection? (F) | — | A high-level class hard-wired to MySQL vs given an interface and injected mock for tests [M] |
| cs.design-patterns-overview | Design patterns: what they are, three families | I | cs.solid-overview | yes | What are design patterns? Creational/structural/behavioural? (F) | — | Three shelves (creational, structural, behavioural) with pattern cards sorted onto them [S] |
| cs.singleton-pattern | Singleton (and thread safety) | I | cs.design-patterns-overview, cs.race-conditions-critical-sections | yes | Implement a thread-safe singleton. (F) | — | Two threads race to create the instance; a lock keeps exactly one [M] |
| cs.factory-pattern | Factory | I | cs.design-patterns-overview, cs.polymorphism | yes | Factory vs abstract factory? (M); What is the factory pattern? (F) | — | A request for a shape name goes to a factory that returns the right object, caller unaware of class [S] |
| cs.observer-pattern | Observer | I | cs.design-patterns-overview | yes | Explain observer with an example. (M); What is the observer pattern? (F) | — | A subject changes and notifies all subscribed observers [S] |
| cs.strategy-pattern | Strategy | I | cs.design-patterns-overview, cs.polymorphism | yes | Strategy vs state? (M); What is the strategy pattern? (F) | — | A context swaps in different sorting or pricing algorithms at runtime [S] |
| cs.decorator-pattern | Decorator | I | cs.design-patterns-overview, cs.composition-vs-inheritance | yes | Decorator vs inheritance? (M); What is the decorator pattern? (F) | — | A plain coffee object wrapped in milk then sugar decorators with cost accumulating [S] |

### M14 Compilers, Git, Linux (light)
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.compiled-vs-interpreted | Compiler vs interpreter | B | — | yes | Compiler vs interpreter? (F); Is Java compiled or interpreted? (F) | — | Source to machine code once then run, vs interpreter executing line by line each time [M] |
| cs.compilation-phases | Compilation phases (lexing, parsing, codegen) | I | cs.compiled-vs-interpreted | yes | Phases of a compiler? (F); What is a syntax tree? (M) | — | Source text becomes tokens, syntax tree, then machine code through labelled stages [M] |
| cs.jit-compilation | JIT compilation and bytecode | I | cs.compiled-vs-interpreted | yes | Is Java compiled or interpreted? (F); What is a JIT compiler? (M) | — | Source compiled to bytecode, then hot methods compiled to machine code at run time [M] |
| cs.linking-and-loading | Linker, loader, static vs dynamic linking | I | cs.compilation-phases, cs.process-memory-layout | yes | Static vs dynamic linking? (F); What does a loader do? (M) | — | Object files merged by a linker into an executable; loader maps it and shared libraries into memory [M] |
| cs.git-mental-model | Git: commits, branches, HEAD, three areas | B | — | yes | Working dir vs staging vs repo? (F); git fetch vs pull? (F) | — | Working directory, staging area and repository as three boxes; add and commit move changes; branches as moving labels [M] |
| cs.git-merge-vs-rebase | Git merge vs rebase | I | cs.git-mental-model | yes | Merge vs rebase? (F); When never rebase? (M) | — | Two diverged branches combined by a merge commit vs replayed linearly by rebase [M] |
| cs.git-fetch-pull-and-stash | git fetch, pull, stash and cherry-pick | B | cs.git-mental-model | yes | git fetch vs pull? (F); What is git stash? (F) | — | Remote and local branches diverge; fetch updates the remote ref, pull also merges; stash shelves work [M] |
| cs.git-undoing-changes | reset vs revert vs restore | I | cs.git-mental-model | yes | git reset vs revert? (F); Undo a pushed commit? (M) | — | Same bad commit undone via reset (history rewritten) vs revert (new inverse commit) [M] |
| cs.linux-permissions | Linux file permissions and users | B | cs.files-inodes-links | yes | Explain chmod 755. (F); What is root / sudo? (F) | — | rwx bits for owner, group, others toggled to form chmod 755 [S] |
| cs.shell-pipes-and-redirection | Shell: pipes, redirection, exit codes | B | cs.file-descriptors | yes | What do `\|`, `>` and `>>` do? (F); grep/awk/sed basics? (F) | — | Command output flows through a pipe into the next command, > into a file; exit code shown [S] |
| cs.linux-process-commands | Linux process commands: ps, top, kill | B | cs.process-states, cs.signals | yes | How do you find and kill a process on Linux? (F) | — | A process list sorted by CPU; kill sends SIGTERM then SIGKILL to a stuck process [S] |
| cs.virtual-machines-vs-containers | VMs vs containers (OS view) | I | cs.process-vs-thread, cs.kernel-vs-user-mode | yes | VM vs container? (F) | — | Hypervisor running two guest kernels vs one kernel isolating processes with namespaces [M] |

### M15 Capstones
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| cs.what-happens-when-you-run-a-program | What happens when you run a program | I | cs.fork-and-exec, cs.linking-and-loading, cs.demand-paging-and-page-faults | yes | What happens when you run `./a.out`? (M); What happens when you run a program? (F) | — | Shell forks, execs, loader maps, first page fault, main runs: whole chain animated [L] |
| cs.what-happens-when-url | What happens when you type a URL | I | cs.dns-resolution, cs.tcp-three-way-handshake, cs.tls-handshake, cs.http-semantics-caching | yes | What happens when you type google.com and press enter? (F) | — | URL typed, then DNS, TCP, TLS, HTTP, render: each hop lit on a timeline [L] |
| cs.life-of-a-network-packet | Life of a packet: ARP, switch, router, NAT | A | cs.arp, cs.nat, cs.routing-basics | yes | Trace a packet from your laptop to a server. (M) | — | A packet crosses laptop, switch, router and NAT with header rewrites at each hop [L] |


## Id mapping
Cross-domain ids referenced by other drafts, all present under the exact ids: `cs.dns-resolution`, `cs.tcp-vs-udp`, `cs.tls-handshake`, `cs.http-semantics-caching`, `cs.http-1-2-3`, `cs.what-happens-when-url`, `cs.race-conditions-critical-sections`, `cs.b-tree-vs-lsm-tree`. Exceptions:
- `cs.buffer-pool` (referenced by sql.pages-and-buffer-pool) is NOT created: the topic is SQL-owned as `sql.pages-and-buffer-pool`; SQL should drop the back-link or point to `cs.memory-hierarchy`.
- Draft ids renamed or merged in this final list: `cs.race-condition` + `cs.critical-section` -> `cs.race-conditions-critical-sections`; `cs.http-caching` -> `cs.http-semantics-caching` (header basics folded into `cs.http-basics`); `cs.http-versions` -> `cs.http-1-2-3`; `cs.what-happens-when-you-type-a-url` -> `cs.what-happens-when-url`; `cs.fork` + `cs.exec-and-copy-on-write` -> `cs.fork-and-exec`; `cs.cpu-memory-storage` -> `cs.memory-hierarchy`; `cs.mac-vs-ip` -> `cs.ip-address`; `cs.logical-vs-physical-address` -> `cs.paging-basics`; `cs.thrashing` -> `cs.demand-paging-and-page-faults`; `cs.stack-overflow` -> `cs.stack-vs-heap`; `cs.coffman-conditions` -> `cs.deadlock`; `cs.deadlock-avoidance` + `cs.deadlock-detection-recovery` -> `cs.deadlock-avoidance-and-detection`; `cs.cpu-bound-vs-io-bound` -> `cs.thread-pools`; `cs.file-system-basics` + `cs.inodes-and-links` -> `cs.files-inodes-links`; `cs.encapsulation-oop` + `cs.abstraction` -> `cs.encapsulation-and-abstraction`; `cs.tcp-connection-teardown` -> `cs.tcp-three-way-handshake`; `cs.dns-records-and-caching` -> `cs.dns-basics` (records) and `cs.dns-resolution` (TTL/caching); `cs.http-headers` -> `cs.http-basics`; `cs.serializability-theory` + `cs.two-phase-locking` -> `cs.serializability-and-2pl`; `cs.what-is-a-network` -> `cs.network-layers`.
- Dropped as SQL-owned: `cs.keys` (-> `sql.primary-key`, `sql.foreign-key`, `sql.unique-constraint`, `sql.candidate-super-keys`), `cs.er-model` / `cs.relationship-cardinality` (-> `sql.er-diagrams`), `cs.write-ahead-log-and-recovery` (-> `sql.wal-and-durability`), `cs.dbms-storage-pages` (-> `sql.pages-and-buffer-pool`), `cs.query-processing-overview` (-> `sql.explain-analyze`).
## Cut list (after override)
- Still excluded: Peterson/Bakery/Dekker internals, IPv6 header details, classful addressing, BGP/OSPF internals, wireless/802.11, CRC/Hamming, LL/LR parse tables and register allocation, assembly, UML drawing and the full GoF catalogue (only the five most-asked patterns plus decorator), LLD problems (System Design), keys/ER/ACID/MVCC/normalization/indexes (SQL), CAP/load balancers/CDN/consensus/sharding (System Design), auth flow deep dives, hypervisor internals.
- Priority drills (Gantt, Banker's, disk scheduling) are now concepts because they are taught as animated worked traces.

## Counts
- Total concepts: **171** (M1 9, M2 14, M3 6, M4 18, M5 14, M6 8, M7 7, M8 17, M9 6, M10 17, M11 5, M12 10, M13 25, M14 12, M15 3).
- By level: B 75, I 84, A 12.
- Anim yes: 171 (100%).

## Questions-only items
Each becomes `cs.q.<slug>`; no concept needed.
- `cs.q.os-types` - Types of OS (batch, time-sharing, real-time, distributed)?
- `cs.q.os-functions` - List the functions of an operating system.
- `cs.q.multiprogramming-multitasking-multiprocessing` - Multiprogramming vs multitasking vs multiprocessing vs multithreading?
- `cs.q.long-short-medium-term-scheduler` - Long-term vs short-term vs medium-term scheduler?
- `cs.q.dispatcher-vs-scheduler` - Dispatcher vs scheduler?
- `cs.q.preemptive-vs-non-preemptive` - Preemptive vs non-preemptive scheduling?
- `cs.q.cache-vs-register` - Cache vs register vs RAM: which is fastest and why?
- `cs.q.endianness` - Big-endian vs little-endian?
- `cs.q.thread-vs-coroutine` - Thread vs coroutine (green thread)?
- `cs.q.deadlock-vs-starvation` - Deadlock vs starvation?
- `cs.q.monitor-vs-semaphore` - Monitor vs semaphore?
- `cs.q.stack-overflow-vs-heap-exhaustion` - Stack overflow vs out-of-memory?
- `cs.q.tcp-ip-vs-osi-layer-map` - Map HTTP, TCP, IP, ARP, Ethernet to layers.
- `cs.q.ipv4-vs-ipv6` - IPv4 vs IPv6?
- `cs.q.unicast-multicast-broadcast` - Unicast vs multicast vs broadcast?
- `cs.q.http-vs-https` - HTTP vs HTTPS?
- `cs.q.get-vs-post` - GET vs POST (idempotency, caching, body)?
- `cs.q.put-vs-patch` - PUT vs PATCH?
- `cs.q.401-vs-403` - 401 vs 403; 301 vs 302; 502 vs 503?
- `cs.q.session-vs-token` - Session cookie vs token-based auth (brief; deep dive elsewhere).
- `cs.q.tcp-vs-http` - TCP vs HTTP: which layer, what does each do?
- `cs.q.first-request-is-slower` - Why is the first request to a site slower (DNS + handshake + TLS)?
- `cs.q.primary-vs-unique-key` - Primary vs unique vs foreign key (link to sql.primary-key etc.).
- `cs.q.oltp-vs-olap` - OLTP vs OLAP.
- `cs.q.delete-drop-truncate` - DELETE vs TRUNCATE vs DROP (link to sql.*).
- `cs.q.clustered-vs-non-clustered` - Clustered vs non-clustered index (link to sql.clustered-vs-nonclustered).
- `cs.q.encapsulation-vs-abstraction` - Encapsulation vs abstraction.
- `cs.q.class-vs-struct` - Class vs struct.
- `cs.q.composition-vs-aggregation` - Composition vs aggregation vs association.
- `cs.q.compiler-vs-assembler-vs-interpreter` - Compiler vs assembler vs interpreter.
- `cs.q.process-vs-program-vs-job` - Program vs process vs job.
- `cs.q.hard-vs-soft-real-time` - Hard vs soft real-time systems.

## Review notes
- Cap: 136 draft concepts -> 116 final (-26 by merge/drop/demote, +6 added).
- Merges (-17): race+critical-section; fork+exec/COW; cpu-memory-storage+memory-hierarchy; logical/physical into paging; thrashing into page faults; stack-overflow into stack-vs-heap; Coffman into deadlock; avoidance+detection; cpu-bound/io-bound into thread-pools; file basics+inodes; mac-vs-ip into ip-address; TCP teardown into handshake; DNS records+resolution regrouped; HTTP headers into http-basics; encapsulation+abstraction (OOP); serializability+2PL; what-is-a-network into network-layers.
- Dropped as SQL-owned (-5): keys, ER model, cardinality, WAL/recovery, storage pages (the last also replaces `cs.buffer-pool`; see Id mapping). Query-processing demoted to SQL's EXPLAIN.
- Demoted to question-only (-4): DBMS vs file system, DRY/KISS/YAGNI, starvation-livelock, what-is-a-network.
- Added (+6): `cs.bits-bytes-and-binary` (prereq for subnets, memory), `cs.signals`, `cs.readers-writers` (classic OS question), `cs.dhcp`, `cs.firewalls-and-vpn`, `cs.b-tree-vs-lsm-tree` (id required by system-design).
- Fixes: dining-philosophers moved after deadlock (draft had it before its prerequisite); fcfs/round-robin now depend on scheduling-goals; scheduling prereq chain and all `cs.` prefixes made explicit; verified every prereq id exists and appears earlier (DAG).
- anim cut from 67/136 (49%, but draft included many weak ones) to 65/116 (56%): removed animations on pure comparison/definition items (CORS, WebSockets vs polling, cookies, subnets, thread-pool sizing, ARP, routing, NAT-adjacent, readers-writers, open-closed, Liskov, compiler phases, priority scheduling).
- Fresher check of 30 staples, all covered: process vs thread, program vs process, process states, context switch, mutex vs semaphore, race condition, deadlock + conditions, prevention, scheduling algorithms, starvation/aging, stack vs heap, memory leak, paging, virtual memory, page fault/thrashing, page replacement, fragmentation (question), TCP vs UDP, 3-way handshake, OSI vs TCP/IP, hub/switch/router, IP/MAC/subnet, DNS, HTTP methods/status codes, cookies vs sessions, REST, HTTP vs HTTPS, what happens when you type a URL, OOP pillars, abstract class vs interface, overloading vs overriding, SOLID, singleton, compiler vs interpreter, git merge vs rebase, hard vs soft link. Keys/normalization/ACID covered by SQL.


## Override revision
Owner overrides (no cap, 100% animated, size tags) applied.
- Split back out where the merge was only for the cap: `cs.encapsulation-and-abstraction` into `cs.encapsulation-oop` + `cs.abstraction`; `cs.deadlock-avoidance-and-detection` into `cs.deadlock-avoidance` + `cs.deadlock-detection-recovery`; `cs.serializability-and-2pl` into `cs.serializability-theory` + `cs.two-phase-locking`. `cs.race-conditions-critical-sections` is kept merged (its id is referenced by other domains).
- Restored from the draft or trimmed list: pcb, bootstrapping, monolithic-vs-microkernel, cpu-bound-vs-io-bound, user-vs-kernel-threads, multilevel-feedback-queue, logical-vs-physical-address, fragmentation, segmentation, multi-level-page-tables, thrashing, swapping-and-mmap, stack-overflow, spinlock-vs-mutex, priority-inversion, volatile-and-visibility, false-sharing, lock-free-structures, coffman-conditions, livelock-and-starvation, io-buffering-and-dma, hdd-vs-ssd-and-raid, what-is-a-network, client-server-vs-p2p, mac-vs-ip, ping-and-traceroute, udp-use-cases, head-of-line-blocking, http-headers, smtp-and-ftp, web-storage-and-tokens, network-attacks, dbms-vs-file-system, dbms-vs-rdbms, relational-algebra, hash-vs-tree-index, query-processing-overview, static-members, overloading-vs-overriding, decorator-pattern, dry-kiss-yagni, jit-compilation, linux-process-commands.
- Added (campus/OS-exam and 2-8 yr probes): scheduling-worked-examples, bankers-algorithm, disk-scheduling, memory-allocation, circuit-vs-packet-switching, url-anatomy, shallow-vs-deep-copy, git-fetch-pull-and-stash, virtual-machines-vs-containers.
- Question items that became concepts were removed from Questions-only; genuine X-vs-Y Q&A remain.
- Final counts: total 171, B 75, I 84, A 12; anim yes = 171.
