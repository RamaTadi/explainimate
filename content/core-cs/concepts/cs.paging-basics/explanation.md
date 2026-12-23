**Paging** is how the operating system (OS) fits a process into RAM without needing one big unbroken block. It cuts memory into small, equal-size pieces and lets each piece go anywhere.

Why care: "What is paging? Page vs frame?" is among the most asked OS questions, and paging is the base of virtual memory.

**The problem it solves**

Imagine RAM with plenty of free space in total, but scattered in small holes between other programs. A new process needs one continuous block, and none of the holes is big enough. The memory is free, yet unusable.

**Pages and frames**

Paging fixes this with two cuts of the same size:

- The process's memory is cut into **pages**: page 0, page 1, page 2, and so on.
- Physical RAM is cut into **frames**, exactly one page in size.

Any page can be loaded into any free frame. Page 0 might land in frame 5 and page 1 in frame 2. The process no longer needs neighbouring frames.

**The page table**

To remember where each page went, the OS keeps a **page table** for every process: entry 0 says which frame holds page 0, entry 1 which frame holds page 1, and so on.

| page | frame |
|---|---|
| 0 | 5 |
| 1 | 2 |
| 2 | 7 |

**Logical vs physical addresses**

The program never sees frames. It uses **logical addresses** (also called virtual addresses): numbers that pretend its memory starts at 0 and runs in one continuous line. The real location in RAM is the **physical address**. On every memory access, a piece of CPU hardware called the **MMU** (memory management unit) looks the page up in the page table and swaps in the frame. The program runs as if its memory were one tidy block.

**Why it helps**

Because every frame is the same size, any free frame fits any page. There is never free memory that is "too small" or "in the wrong place", so the scattered-holes problem (called external fragmentation) disappears. The only waste is the unused end of a process's last page.

> Paging splits a process into fixed-size pages and RAM into same-size frames, so any page can go in any free frame. A per-process page table maps pages to frames, and the MMU uses it to turn logical addresses into physical ones.
