**Demand paging** means a page of a program is loaded into RAM only when the program first touches it. A **page fault** is the hardware's signal that a touched page is not in RAM yet. When faults happen nonstop, the system **thrashes**.

Why care: "What happens on a page fault?" and "What is thrashing and how do you fix it?" are both standard OS questions.

**Demand paging**

When a program starts, the OS (operating system) loads little or nothing. Each page-table entry has a **valid bit**: 1 if the page is in RAM, 0 if not. Untouched pages are never loaded, so programs start fast.

**What happens on a page fault**

The program touches page 3, whose entry says valid = 0:

1. The MMU (memory management unit) cannot translate the address, so it raises a **page fault**: a trap, a forced jump into the OS.
2. The OS checks the address is legal for this process. If not, it ends the program (a segmentation fault).
3. It finds a free frame. If RAM is full, it evicts a page that has not been used lately, writing it to disk first if it was changed.
4. It reads page 3 from disk into the frame. This is slow, so the CPU runs other processes meanwhile.
5. It updates the entry: frame number, valid = 1.
6. It **restarts the instruction** that faulted. This time it succeeds.

A page fault is not an error. It is the normal way pages arrive.

**Thrashing**

Each process needs a certain set of pages to make progress right now, its **working set**. If the working sets of all running processes don't fit in RAM together, each page loaded pushes out a page that is needed again moments later. The system spends its time moving pages between disk and RAM. The fault rate soars and CPU use collapses, because every process is waiting for the disk.

Adding processes makes it worse. The fixes:

- run fewer processes at once (suspend some);
- add RAM;
- make programs touch fewer pages at a time, through better locality.

> A page fault occurs when a program touches a page not in RAM. The OS traps in, finds a frame (evicting if needed), reads the page from disk, updates the page table and re-runs the instruction. Thrashing is nonstop faulting when working sets exceed RAM.
