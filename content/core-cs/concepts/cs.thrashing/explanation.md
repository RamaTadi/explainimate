**Thrashing** is when a computer spends most of its time moving pages between RAM and disk instead of running programs. The disk is busy all the time, yet the CPU (central processing unit, the chip that runs instructions) sits nearly idle.

Why care: "What is thrashing and how do you fix it?" is a standard OS question, and the same pattern explains servers that slow to a crawl when you start one more worker.

Each process has a **working set**: the pages it is actively using right now. A loop over an array needs the loop's code pages and the array's pages, over and over.

Picture RAM with 12 frames (an illustrative size) and processes that each need 4 pages:

- 2 processes: 8 frames used, faults are rare, the CPU is busy.
- 3 processes: all 12 frames used, still fine. The CPU is busiest here.
- 4 processes: 16 pages wanted, only 12 frames. Each gets 3.

With 4, process A runs and touches a page that is not in RAM: a page fault. Loading it evicts a page that B needs. B runs, faults, and evicts a page of C. Each fault waits for the disk, which is far slower than RAM. Soon every process is waiting on the disk and none is computing.

The trap: an operating system that sees an idle CPU may admit *more* processes to keep it busy. That shrinks everyone's share of RAM further, raises the fault rate, and CPU use falls even more. Useful work collapses off a cliff.

The fix is to lower the **degree of multiprogramming**: the number of processes sharing memory at once. Suspend one or two, moving them entirely to disk, so the remaining working sets fit. Faults drop, the CPU gets busy again, and the suspended processes return later. Longer-term fixes are adding RAM or making programs use less memory. Some systems watch each process's fault rate and give it more frames, or suspend it, when the rate gets too high.

> Thrashing is when processes have fewer frames than their working sets need, so they fault constantly and the system spends its time paging instead of computing. Fix it by running fewer processes at once, adding RAM, or reducing memory use.
