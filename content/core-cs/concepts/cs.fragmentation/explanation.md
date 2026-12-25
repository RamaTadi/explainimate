**Fragmentation** is memory that is free but cannot be used. It comes in two kinds: gaps **between** blocks (external) and waste **inside** blocks (internal).

Why care: "Internal vs external fragmentation?" is a standard OS question, and it explains why operating systems use paging.

**External fragmentation: gaps between blocks**

Suppose memory is handed out in blocks of exactly the size each program asks for. Programs come and go. When a block is freed, it leaves a gap between blocks still in use.

```text
(sizes illustrative, in KB)
| A 20 | free 15 | B 20 | free 15 | C 15 | free 15 |
free in total: 45 KB
new request:   30 KB  -> fails: no single gap is 30 KB
```

There is enough free memory in total, but it is scattered in pieces, and each piece is too small. That is **external fragmentation**: the waste lies outside the allocated blocks.

Two ways out:

- **Compaction**: slide the used blocks together so the free space becomes one big gap. It works, but copying memory is slow, and everything that pointed into the moved blocks must be updated.
- **Fixed-size blocks**: if every block is the same size, as with pages and frames, any free block fits any piece. A gap can never be "too small". Paging removes external fragmentation this way.

**Internal fragmentation: waste inside blocks**

Fixed-size blocks have their own cost. Memory is given out in whole blocks, so every request is rounded up.

```text
block size 10 KB, request 34 KB
-> gets 4 blocks = 40 KB
-> 6 KB unused inside the last block
```

That unused space belongs to the program, so nobody else can use it, yet the program does not need it. That is **internal fragmentation**: the waste lies inside an allocated block. It is always less than one block per request, so smaller blocks waste less, but then there are more blocks to keep track of.

**Side by side**

- External: variable-size blocks, waste **between** them, can grow until big requests fail.
- Internal: fixed-size blocks, waste **inside** the last block, small and bounded.

> External fragmentation is free memory split into gaps between blocks, so a request fails though enough is free in total; compaction or paging fixes it. Internal fragmentation is unused space inside fixed-size blocks, the cost of rounding requests up.
