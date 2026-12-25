An array and a linked list can hold the same items, but they make **opposite operations cheap**. An array is fast to read by position. A linked list is fast to insert at a spot you already hold.

Why care: "when would you use a linked list instead of an array?" is one of the most common fresher questions, and the answer is a trade-off, not a winner.

**The same five numbers, two layouts.**

```text
array:        [10, 20, 30, 40, 50]        one block, side by side
linked list:  10 -> 20 -> 30 -> 40 -> 50 -> None   separate nodes joined by pointers
```

**Reading index 3.**
- Array: the address of item i is *start + i × item size*. One calculation, one jump: **O(1)**.
- Linked list: no address math is possible, so you walk from the head: 10, 20, 30, 40. That is 3 hops, and n hops in the worst case: **O(n)**.

**Inserting 99 at position 1.**
- Array: 20, 30, 40 and 50 must each shift one slot right to make room. Every later item moves: **O(n)**.
- Linked list: if you already hold node 10, make the new node point at 20, then point 10 at the new node. Two pointer changes, nothing moves: **O(1)**.

The catch: "insert at position i" in a list first needs a walk to position i, which is O(n). The O(1) win is real only at the head, or at a node you already hold (for example, one a hash map points to).

**Two practical points.**
- **Memory.** Every list node stores an extra `next` pointer next to its value. An array stores only the values.
- **Cache.** The **cache** is a small, very fast memory inside the processor. When it loads one array item, the neighbours come along for free, so scanning an array is fast. List nodes are scattered in memory, so each hop can mean a slow trip to main memory.

**Rule of thumb.** Default to an array (in Python, a `list`, which is a dynamic array: appending at the end is O(1) on average). Choose a linked list when you insert and remove at the ends or at known nodes far more often than you read by index, as in queues and caches.

> "An array gives O(1) access by index but O(n) inserts in the middle because items shift. A linked list inserts in O(1) at a node you hold but needs O(n) to reach an index. Arrays also win on memory and cache, so they are the default."
