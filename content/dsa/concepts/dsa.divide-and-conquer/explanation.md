**Divide and conquer** is a way to design a recursive algorithm in three moves: **divide** the problem into smaller pieces of the same kind, **conquer** each piece by solving it recursively, and **combine** the pieces' answers into the answer for the whole.

Why care: merge sort, quick sort and binary search are all built this way, and "what is divide and conquer, and where else is it used?" is a common fresher question.

**Example: the largest number in an array.**

```python
def biggest(a, lo, hi):
    if lo == hi:                    # one item: it is the answer
        return a[lo]
    mid = (lo + hi) // 2
    left = biggest(a, lo, mid)      # conquer the left half
    right = biggest(a, mid + 1, hi) # conquer the right half
    return max(left, right)         # combine

a = [3, 8, 2, 7, 5, 1, 9, 4]
print(biggest(a, 0, len(a) - 1))    # 9
```

**How it runs.**
1. **Divide**: the 8 items split into two halves of 4, then four pairs, then single items.
2. **Conquer**: a single item is its own maximum. That is the base case, so the recursion stops there.
3. **Combine**: on the way back up, each call returns the larger of its two halves' answers: pairs give 8, 7, 5, 9; then 8 and 9; then **9**.

Drawn as a recursion tree, the work is split level by level and the answers flow back up the same tree.

**It is a design pattern, not a speed-up by itself.** Finding the max this way takes 7 comparisons for 8 items, exactly what a simple loop does. Divide and conquer wins when the combine step is cheap compared with the work it saves, or when some pieces can be skipped entirely:

- **Merge sort**: sort each half, then merge the two sorted halves in one pass.
- **Quick sort**: split around a chosen item, then sort each side.
- **Binary search**: compare with the middle, then solve **only one** half.
- **Fast power**: x^n = (x^(n/2))², so one half is computed and reused.

When designing one, ask three questions: how do I split, what is the trivially small case, and how do I combine two answers?

> "Divide and conquer splits a problem into smaller copies of itself, solves them recursively down to a trivial base case, and combines the answers. Merge sort, quick sort, binary search and fast exponentiation all use it; the win comes from a cheap combine or from skipping pieces."
