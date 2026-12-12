A **subset** of a list is any selection of its items, from none to all of them. To generate every subset, go through the items one at a time and make one decision for each: **include it or exclude it**.

Why care: "how many subsets does a set of n items have?" is a fresher favourite, and "generate all subsets" and "combination sum" are standard backtracking problems.

**Example.** The subsets of `[1, 2, 3]`.

```python
def subsets(nums):
    out, path = [], []
    def go(i):
        if i == len(nums):         # decided every item
            out.append(path[:])    # save a copy
            return
        path.append(nums[i])       # include nums[i]
        go(i + 1)
        path.pop()                 # exclude it
        go(i + 1)
    go(0)
    return out

print(subsets([1, 2, 3]))
# [[1, 2, 3], [1, 2], [1, 3], [1], [2, 3], [2], [3], []]
```

**The decision tree.** The root has decided nothing. Level 1 decides item 1: the left branch includes it, the right branch skips it. Level 2 decides item 2, level 3 decides item 3. Each path from the root down to a leaf is one full set of decisions, so each **leaf is one subset**.

**Counting.** Every item doubles the number of branches: 2 × 2 × 2 = 8 leaves for 3 items. A set of n items has **2^n subsets**, counting the empty set and the full set. Copying each subset into the output costs up to n steps, so generating them all is **O(n · 2^n)** time.

**Why `path[:]`.** `path` is one list shared by every call and changed by append and pop. Saving `path` itself would save a reference that later changes; saving `path[:]` saves a copy of its current contents.

**Combinations.** A **combination** of size k is a subset with exactly k items, order not mattering. Choosing 2 from `[1, 2, 3]` gives `[1, 2]`, `[1, 3]`, `[2, 3]`: the size-2 leaves of the same tree. In code, record the path as soon as it holds k items, and stop a branch once too few items remain to reach k. There are "n choose k" of them, written C(n, k).

> "Each element is either in or out, so the decisions form a binary tree with 2^n leaves, one per subset. Backtracking builds them with one shared path in O(n · 2^n). Combinations of size k are the subsets with exactly k items."
