**False sharing** is a slowdown that happens when threads on different CPU cores write to **different** variables that happen to sit next to each other in memory.

Why care: it makes a "perfectly parallel" program, with no shared data and no locks, run slower than one thread. "What is false sharing?" is a common senior question about performance.

An example in C-style code:

```c
struct Counters {
    long a;   // only thread 1 adds to a
    long b;   // only thread 2 adds to b
};
```

Each thread updates only its own counter, millions of times. Nothing is shared, so it should scale. It doesn't.

Why: caches never move single variables. They move memory in fixed-size blocks called **cache lines**, commonly 64 bytes. `a` and `b` are neighbours, so they live in the **same line**, and each core keeps its own copy of that line.

The hardware keeps those copies consistent with one rule: to **write** to a line, a core must hold the only valid copy.

1. Core 1 writes `a`. Core 2's copy of the line is marked invalid.
2. Core 2 writes `b`. Its copy is invalid, so the whole line travels over from core 1, and core 1's copy becomes invalid.
3. Core 1 writes `a` again, and the line travels back.

The line **ping-pongs** between the cores on almost every write. Each trip is much slower than using the core's own cache, so the threads keep stalling each other. It is called *false* sharing because the threads share no data, only a cache line.

Where it shows up: arrays of per-thread counters or flags, and small structs updated by several threads. A profiler that reports cache misses helps confirm it.

The fixes:

- **Pad or align** each hot variable so it sits on a cache line of its own. Many languages offer a way to do this, such as an alignment attribute.
- **Accumulate locally:** let each thread count in its own local variable and combine the results once at the end.

> False sharing is when threads on different cores write different variables that share a cache line. A core must own a line to write it, so the line bounces between cores and performance drops. Fix it by padding hot variables onto separate lines or accumulating per thread.
