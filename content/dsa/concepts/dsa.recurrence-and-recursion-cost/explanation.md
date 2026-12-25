To find the cost of a recursive function, write its cost in terms of its own smaller calls (a **recurrence**), then draw the recursion tree and **add up the work level by level**.

Why care: "why is merge sort O(n log n)?" and "how slow is recursive Fibonacci?" are standard questions that loop-counting cannot answer.

**Recurrences in plain words.** Let T(n) be the time for an input of size n.

- **Merge sort**: sort the left half, sort the right half, then merge all n items in one pass. So T(n) = 2T(n/2) + n.
- **Naive Fibonacci**: two calls and one addition. So T(n) = T(n - 1) + T(n - 2) + 1.

**Merge sort's tree.** Take 8 items. Level 0 merges one piece of 8: 8 work. Level 1 merges two pieces of 4: 2 × 4 = 8. Level 2 merges four pieces of 2: 4 × 2 = 8. Level 3 is eight single items, the base cases.

Every merging level does n = 8 work, because the pieces always add up to all n items. The pieces halve each level, so there are log₂ 8 = **3** merging levels. Total: 3 × 8 = 24 = n × log₂ n. In general: **n work per level × log n levels = O(n log n)**.

**Fibonacci's tree.** Each call does one addition but makes two calls, so the number of calls roughly **doubles** at every level: 1, 2, 4, 8, … And because n only shrinks by 1 or 2 per call, the tree is about n levels deep. Adding the levels gives roughly 2ⁿ calls: **O(2ⁿ)**, exponential. The tree is a little lopsided, so the true count grows somewhat slower, but still exponentially.

**The recipe.**
1. Write the recurrence: how many calls, how much smaller, how much work outside them.
2. Ask how much work each level of the tree does in total.
3. Count the levels: halving gives log n, shrinking by 1 gives n.
4. Multiply.

Binary search: T(n) = T(n/2) + 1, constant work on log n levels, so O(log n).

> "I draw the recursion tree and sum the work per level. Merge sort, T(n) = 2T(n/2) + n, does n work on each of log n levels: O(n log n). Naive Fibonacci doubles its calls each level for about n levels: O(2ⁿ)."
