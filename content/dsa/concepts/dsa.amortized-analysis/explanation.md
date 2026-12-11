**Amortized cost** means: add up the cost of a long run of operations, then divide by how many there were. It answers "what does each operation cost *on average over the run*?" when a few operations are expensive and most are cheap.

The classic case is `append` on a dynamic array. Most appends write one slot. But when the array is full, an append copies every item into a block twice as big. So why do interviewers expect you to say append is O(1)?

**Count the whole run.** Start with capacity 1 and append 17 items:

```text
append #:  1  2  3  4  5  6  7  8  9  10..16  17
cost:      1  2  3  1  5  1  1  1  9  1 each  17
total = 48 steps for 17 appends, about 2.8 each
```

Each cost is 1 write plus the items copied, if a resize happened. The expensive appends are #2, #3, #5, #9 and #17, and the gaps between them **double**.

**Why the total stays small.** n appends do n writes. The copies are 1 + 2 + 4 + 8 + ..., and that sum is always less than 2n. So the total is less than n + 2n = **3n**. Divide by n: fewer than 3 steps per append. That is **O(1) amortized**.

**The banker's view.** Charge every append 3 coins. It spends 1 on its own write and saves 2. When the array next fills, the appends since the last resize have saved exactly enough coins to pay for copying everything. The bank never goes negative, so 3 per append always covers the bill.

**Amortized is not average case.** Average case assumes random inputs and can be unlucky. Amortized is a **guarantee** for every possible sequence: the total can never exceed the bound. It does *not* promise every single operation is fast: one append can still take O(n), which matters if each request has a strict time limit.

**Doubling is what makes it work.** If the array grew by a fixed 10 slots instead, it would resize every 10 appends, each time copying everything. The copies would add up to O(n²), and append would no longer be O(1).

> "A single append can cost O(n) when the array resizes. But capacity doubles, so the copies sum to under 2n and n appends cost under 3n steps: O(1) amortized. Amortized is a guarantee over any sequence, not an average over random inputs."
