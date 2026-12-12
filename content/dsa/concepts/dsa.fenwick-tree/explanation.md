A **Fenwick tree**, also called a **binary indexed tree**, keeps prefix sums fast while the array changes. It is just one extra array, where each slot stores the sum of a block whose size comes from the slot's binary index.

Why care: it is the short-code alternative to a segment tree when an interviewer asks for range sums with updates.

**The rule.** Number positions from 1. Slot `t[i]` stores the sum of the block that **ends at i**, and the block's length is the **lowest set bit** of i: the value of the rightmost 1 in its binary form. In code that is `i & -i`.

```
i:      1     2     3     4     5     6     7     8
binary: 0001  0010  0011  0100  0101  0110  0111  1000
block:  1     1-2   3     1-4   5     5-6   7     1-8
```

**Prefix sum: subtract the lowest bit.** Add `t[i]`, then jump to the block that ends just before it:

```python
def prefix(i):            # sum of a[1..i]
    s = 0
    while i > 0:
        s += t[i]
        i -= i & -i
    return s
```

For `prefix(7)`: 7 (block 7), then 6 (block 5-6), then 4 (block 1-4), then 0. Three blocks tile 1..7 exactly. Each jump clears one bit of i, so there are at most **log n** jumps. A range sum is `prefix(r) - prefix(l - 1)`.

**Update: add the lowest bit.** To add `delta` to `a[i]`, climb to every block that contains position i:

```python
def add(i, delta):
    while i <= n:
        t[i] += delta
        i += i & -i
```

For position 3 that is slots 3, 4 and 8. Also **O(log n)**.

**Fenwick vs segment tree.** Both give O(log n) updates and range sums. The Fenwick tree uses one array of n + 1 numbers and about ten lines of code. A segment tree uses about 2n nodes and more code, but it is more flexible: it can also answer, for example, the minimum of any range, which a prefix-based Fenwick tree cannot.

> "A Fenwick tree stores, at each index i, the sum of a block whose length is i's lowest set bit. A prefix query subtracts that bit to jump down, an update adds it to jump up, so both are O(log n) with one array."
