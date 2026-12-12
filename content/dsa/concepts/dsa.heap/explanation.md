A **heap** is a binary tree with two rules, built so the smallest (or largest) item is always on top. It is the usual way to build a priority queue.

**Rule 1: the shape is a complete binary tree.** Every level is full except possibly the last, which fills from the left. There are no gaps.

**Rule 2: the heap rule.** In a **min-heap**, every parent is smaller than or equal to its children. In a **max-heap**, every parent is greater than or equal to them. So the root holds the minimum (or maximum), and reading it is **O(1)**.

**A heap is not sorted.** The rule only compares a parent with its own children. Siblings can be in any order, and a big value can sit higher than a small one in another branch.

**Stored in an array.** Because the tree has no gaps, number the nodes level by level, left to right, and keep them in a plain list. The tree is just a way to draw that list.

```text
        2              index:  0  1  2  3  4  5  6
      /   \            value: [2, 5, 3, 9, 6, 8, 4]
     5     3
    / \   / \
   9   6 8   4
```

Arithmetic replaces pointers. For the node at index `i`:

- left child: `2*i + 1`
- right child: `2*i + 2`
- parent: `(i - 1) // 2` (whole-number division)

Index 1 holds 5; its children are at 3 and 4 (9 and 6). Value 4 sits at index 6; its parent is at (6 - 1) // 2 = 2, which holds 3.

**In Python**, the `heapq` module keeps a min-heap inside an ordinary list:

```python
import heapq
h = [5, 9, 2, 6]
heapq.heapify(h)    # rearranges into a min-heap
print(h)            # [2, 6, 5, 9]
print(h[0])         # 2, the smallest
```

`heapq` has no max-heap mode: push `-x` and negate values when you take them out.

**Why this shape.** A complete tree with n nodes is only about **log₂ n** levels tall, which is what makes inserting and removing cheap (next lesson). The array needs no pointers at all.

> "A heap is a complete binary tree where each parent is ≤ its children (min-heap) or ≥ them (max-heap), so the top is O(1). It lives in an array: children at 2i+1 and 2i+2, parent at (i-1)//2. It is not sorted."
