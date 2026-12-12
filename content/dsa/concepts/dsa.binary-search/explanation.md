**Binary search** finds a value in a **sorted** array by looking at the middle item and throwing away the half that cannot contain the target. It repeats on the half that is left until it finds the target or nothing is left.

Why care: it turns a search through a million items into about 20 checks, and "how does binary search work, and why must the array be sorted?" is one of the most asked fresher questions.

**Example.**

```python
def binary_search(a, target):
    lo, hi = 0, len(a) - 1      # the target can only be in a[lo..hi]
    while lo <= hi:
        mid = (lo + hi) // 2    # middle index (// rounds down)
        if a[mid] == target:
            return mid
        elif a[mid] < target:
            lo = mid + 1        # drop the left half
        else:
            hi = mid - 1        # drop the right half
    return -1                   # range empty: not found

a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
print(binary_search(a, 23))     # 5
```

**How it runs.** `lo` and `hi` mark the range where 23 could still be: at first, the whole array.
1. mid = 4, a[4] = 16. 16 < 23, and the array is sorted, so everything left of it is smaller too. Drop the left half: lo = 5.
2. mid = 7, a[7] = 56. 56 > 23, so drop the right half: hi = 6.
3. mid = 5, a[5] = 23. Found after **3 checks**; linear search would have needed 6.

**Why it is fast.** Every check halves the range: 10 items, then 5, then 2, then 1. Halving n until one item is left takes about log₂ n steps, so binary search is **O(log n)**. A million items need at most 20 checks; a billion need 30. It only keeps `lo`, `hi` and `mid`, so the extra space is O(1).

**Why the array must be sorted.** Dropping a half is only safe because every item on that side is known to be too small, or too large. On an unsorted array the target can sit in the half you threw away, and the search wrongly answers "not found". So binary search needs sorted data and fast access to any index, like an array.

**When it ends.** If the target is missing, the range shrinks until lo passes hi, and the function returns -1.

> "Binary search keeps a range [lo, hi], compares the target with the middle, and discards the half that cannot contain it. Each step halves the range, so it's O(log n). It needs sorted data, because discarding a half is only safe when order tells you the target isn't there."
