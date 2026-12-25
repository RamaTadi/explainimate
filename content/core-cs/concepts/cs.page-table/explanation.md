A **page table** is the lookup array the hardware uses to turn each virtual address into a physical one: split the address, look up the page, swap in the frame, keep the offset.

Why care: "How is a virtual address translated?" is a core paging question, and "what is in a page-table entry?" is the usual follow-up.

**Step 1: split the address**

A virtual address (what the program uses) has two parts:

- the **page number**: which page it falls in;
- the **offset**: how far into that page it is.

With pages of 1000 (an illustrative size, decimal so the math is easy to see), address 3725 is page 3, offset 725.

**Step 2: look up the page**

Each process has its own page table, kept in RAM. Entry *i* describes page *i*. The MMU (memory management unit, the translating hardware) uses the page number as the index:

```text
page  frame  valid  rights
...
3     6      1      read, write
4     -      0      -
```

**Step 3: recombine**

The frame number replaces the page number; the offset stays the same. Page 3 is in frame 6, so the physical address is **6725**. Pages and frames are the same size, so byte 725 of the page is byte 725 of the frame.

**What a page-table entry holds**

- **frame number**: where the page is in RAM;
- **valid bit**: is the page in RAM right now?
- **permission bits**: may it be read, written or run, and by ordinary programs or only the OS (operating system)?
- **dirty bit**: has the page been written since it was loaded?
- **accessed bit**: has it been used recently?

If the valid bit is 0, or the access breaks the permissions, the MMU produces no address. It traps into the OS, which either loads the missing page or ends the program.

**Real page sizes are powers of two**

Real pages are commonly 4 KB (4096 bytes), a power of two, so the split needs no division: the low 12 bits are the offset and the bits above are the page number.

> The MMU splits a virtual address into page number and offset, uses the page number to index the process's page table, and joins the entry's frame number with the unchanged offset. Entries also hold valid, permission, dirty and accessed bits; an invalid entry traps into the OS.
