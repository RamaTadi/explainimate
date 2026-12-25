A **multi-level page table** stores the page table as a small tree instead of one huge array, so the parts of memory a process never uses cost almost nothing.

Why care: "Why is a single page table too big, and why use multi-level tables?" is a common paging follow-up.

**The problem: flat tables are mostly empty**

A flat page table has one entry for every page in the process's whole address space (the full range of virtual addresses it could use), because the page number is used directly as the index. Real address spaces have billions of pages, so one flat table per process would be far bigger than RAM.

Yet a typical process uses only a few small regions: code and data near the bottom, the stack near the top. Almost every entry in between would say "not used".

**The fix: split the page number**

Take a toy address space of 100 pages, numbered 00 to 99 (illustrative). Split each page number into two digits:

- the **first digit** picks an entry in a small **top-level table** (10 entries);
- that entry points to a **second-level table**, and the **second digit** picks the entry there, which holds the frame.

```text
page 98 -> top-level entry 9 -> second-level table 9, entry 8 -> frame 4
```

A second-level table is only created for a region the process uses. An empty top-level entry stands for 10 unused pages at the cost of one entry.

**How much it saves**

If the process uses pages 00 to 02 and 97 to 99:

```text
flat table:  100 entries
two-level:   10 (top) + 10 (table 0) + 10 (table 9) = 30 entries
```

The emptier the address space, the bigger the saving. Real 64-bit systems use four levels for exactly this reason.

**The cost: more lookups**

Each level is one more read from RAM. With two levels, translating a page needs two table reads instead of one; with four, four. This only happens on a TLB miss, though. The TLB (translation lookaside buffer, the MMU's cache of recent translations) answers almost every lookup, so the walk is rare.

> A flat page table needs an entry for every page of the address space, mostly unused, which is too big. Multi-level tables split the page number and only build lower tables for regions in use, trading memory for extra lookups on a TLB miss.
