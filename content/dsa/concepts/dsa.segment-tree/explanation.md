A **segment tree** is a binary tree built over an array, where each node stores the sum of one **block** of neighbouring items. It answers "sum of `a[l..r]`" and "change `a[i]`" in **O(log n)** each.

Why care: prefix sums handle range sums only while the array never changes. When updates and queries are mixed, interviewers expect a segment tree (or a Fenwick tree) as the answer.

**The shape.** The leaves are the array items. Each parent stores the sum of its two children, so it covers their two blocks joined together. For `a = [5, 2, 6, 1, 3, 4, 7, 2]`:

```
            0-7: 30
     0-3: 14         4-7: 16
  0-1: 7  2-3: 7   4-5: 7  6-7: 9
  5  2    6  1     3  4    7  2
```

Each level halves the block size, so n items give about **log n** levels ("log n" means how many times you can halve n). The whole tree has about 2n nodes and is built bottom-up in O(n).

**Range query.** Start at the root and apply three rules to each block:
- fully **inside** the range: use its sum whole and stop there;
- fully **outside**: skip it;
- **partly** inside: ask both children.

For `a[1..5]`, only `a[1] = 2`, block `2-3 = 7` and block `4-5 = 7` are used: **16**. Only a few nodes per level are visited, so a query is **O(log n)**.

**Point update.** If `a[3]` changes from 1 to 6, only the blocks that **contain index 3** are wrong: the leaf, `2-3`, `0-3` and the root. That is one path from the leaf to the root, so each gets +5 in **O(log n)**.

| | update | range sum |
|---|---|---|
| plain array | O(1) | O(n) |
| prefix sums | O(n) | O(1) |
| segment tree | O(log n) | O(log n) |

A segment tree can store a minimum or maximum per block instead of a sum, which prefix sums cannot do. If the array never changes, prefix sums stay the simpler choice.

> "A segment tree stores block sums in a binary tree. A range query combines the few blocks that fit inside the range, and an update fixes one leaf-to-root path, so both are O(log n). I use it when updates and range queries are mixed."
