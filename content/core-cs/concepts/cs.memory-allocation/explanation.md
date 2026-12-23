`malloc(n)` asks for `n` bytes on the **heap**, the memory area for data whose size or lifetime is decided while the program runs. `free(p)` gives them back. In between, an **allocator** decides where each block goes.

Why care: "How does malloc work?" and "What is heap fragmentation?" are common, and the same idea explains why long-running programs slowly need more memory.

```c
a = malloc(4);   b = malloc(6);   c = malloc(4);
free(b);
d = malloc(3);
e = malloc(8);   // no hole fits, though 9 units are free
```

The allocator sees the heap as a row of blocks, each either in use or free. It keeps the free ones on a **free list**. Sizes here are illustrative units.

**malloc** walks the free list for a block that is big enough. **First fit** takes the first one that fits; **best fit** takes the smallest that fits. If the block is bigger than needed, the allocator **splits** it: it hands out the front part and keeps the rest on the list. A small header before each block records its size. That header is how `free(p)` knows how much to give back.

**free** marks the block free and puts it back on the list. If a neighbour is also free, the two are **coalesced**, merged into one bigger block.

Now the failure. After `free(b)` and `d = malloc(3)`, the free space is a hole of 3 units and another of 6. That is 9 free units, yet `malloc(8)` fails, because a block must be **contiguous**: one unbroken run of addresses. This is **external fragmentation**: enough free memory in total, split into holes too small to use. Blocks in use cannot be moved, because the program holds their addresses.

Only when `c` is freed does coalescing merge the holes into one 13-unit block, and `malloc(8)` succeeds. When nothing fits, a real allocator first asks the operating system for more heap. If that also fails, `malloc` returns `NULL`, a pointer to nothing.

> malloc searches a free list for a block big enough, splits it and returns its address; free returns the block and merges it with free neighbours. Fragmentation is when free memory is split into holes too small for a request even though the total is enough.
