When a page fault happens and every frame of RAM is already full, the operating system must **evict** a page: move one resident page out to make room. The **page replacement** algorithm decides which one. A bad choice evicts a page that is needed again a moment later, causing another fault.

Why care: "Explain LRU" is a standard OS question, and the same idea runs every cache you will ever build.

Take 3 frames and this **reference string**, the order in which a program touches pages:

```
1 2 3 2 5 1 5 2 1 4 5 1
```

The three classic rules, run on that string:

| Rule | Evicts the page… | Faults here |
|---|---|---|
| **FIFO** (first in, first out) | loaded longest ago | 9 |
| **LRU** (least recently used) | used longest ago | 7 |
| **Optimal** | needed furthest in the future | 5 |

Why they differ: when page 1 comes back, memory holds 5, 2 and 3. FIFO evicts 2, because 2 arrived earliest, even though the program just used it. LRU evicts 3, which has not been used for a while. LRU bets that pages used recently will be used again soon, which is usually true because programs work on the same data for a stretch of time. That habit is called **locality**.

Optimal looks ahead and evicts the page whose next use is furthest away, so it gives the fewest possible faults. But the OS cannot see the future. Optimal is only a yardstick for judging other rules.

Exact LRU is also costly: the OS would have to record a time on every memory access. Real systems approximate it with one "recently used" bit per page that the hardware sets; the **clock** algorithm sweeps those bits and evicts a page whose bit is clear.

FIFO has a famous oddity, **Belady's anomaly**: giving it more frames can cause *more* faults. The string `1 2 3 4 1 2 5 1 2 3 4 5` gets 9 faults with 3 frames and 10 with 4. LRU and optimal never get worse with more frames.

> On a fault with full memory the OS evicts a page. FIFO evicts the oldest-loaded page, LRU the least recently used, optimal the one needed furthest ahead. Optimal needs the future, so real systems approximate LRU, often with the clock algorithm.
