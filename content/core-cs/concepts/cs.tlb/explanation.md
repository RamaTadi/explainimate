The **TLB** (translation lookaside buffer) is a tiny, very fast cache inside the MMU (memory management unit) that remembers recent translations from page number to frame number.

Why care: "What is a TLB?" is the standard follow-up to any paging question, and "is a TLB miss a page fault?" comes right after.

**The problem it solves**

The page table lives in RAM. Without help, every memory access would cost two trips to RAM: one to read the page-table entry, one to reach the data.

**Hit and miss**

On each access, the MMU checks the TLB first:

- **Hit**: the page is in the TLB. The frame comes back at once, and the MMU goes straight to the data. No page-table read.
- **Miss**: the page is not in the TLB. The MMU walks the page table in RAM, uses the frame, and stores the translation in the TLB (pushing out an older entry if it is full). The next access to that page will hit.

```text
access page 2 -> miss: read page table, frame 0, save 2->0 in TLB
access page 2 -> hit:  frame 0 straight from the TLB
access page 5 -> miss: read page table, frame 3, save 5->3
access page 2 -> hit
```

**Why a tiny cache is enough**

Programs show **locality**: they touch the same few pages again and again (a loop's code, the stack). So even a small TLB answers almost every lookup.

**TLB miss is not a page fault**

On a TLB miss, the page is still in RAM. Only the shortcut was missing, so the page table is read and work goes on. A **page fault** means the page-table entry itself says the page is not in RAM. Then the OS (operating system) must load it from disk, which is far slower.

**Context switches**

Each process has its own page table, so TLB entries for process A are wrong for process B. When the CPU switches processes, the TLB is either emptied (flushed), or each entry is tagged with which process it belongs to so entries can stay. After a flush, the new process starts with misses.

> The TLB is a small, fast cache of page-to-frame translations in the MMU. A hit skips the page table; a miss walks it and fills the TLB. Locality makes hits the norm. A TLB miss is not a page fault.
