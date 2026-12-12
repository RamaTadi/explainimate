A **rotated sorted array** is a sorted array that was cut at one point and had its two pieces swapped. [0, 1, 2, 4, 5, 6, 7] rotated becomes [4, 5, 6, 7, 0, 1, 2]. You can still search it in O(log n) with one extra question per step: **which half is sorted?**

Why care: "search in a rotated sorted array" is one of the most common binary search interview problems, and it tests whether you understand why binary search works rather than a memorised template.

**Why plain binary search breaks.** Binary search drops a half because order tells it the target cannot be there. Here, small values like 0 sit on the right, so "smaller than the middle, go left" can throw the target away.

**The key fact.** Split the current range at the middle. The single cut can only be on one side, so **at least one half is fully sorted**. Compare its ends: if `a[lo] <= a[mid]`, the left half is sorted; otherwise the right half is. A sorted half tells you its smallest and largest values, so you can check whether the target is inside it.

```python
def search(a, t):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == t:
            return mid
        if a[lo] <= a[mid]:                # left half is sorted
            if a[lo] <= t < a[mid]:
                hi = mid - 1               # t is inside it
            else:
                lo = mid + 1
        else:                              # right half is sorted
            if a[mid] < t <= a[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1

print(search([4, 5, 6, 7, 0, 1, 2], 0))   # 4
```

**How it runs, target 0.**
1. mid = 3 holds 7. a[0] = 4 <= 7, so the left half 4..7 is sorted. 0 is not between 4 and 7: go right, lo = 4.
2. mid = 5 holds 1. a[4] = 0 <= 1, so the left half 0..1 is sorted, and 0 is inside it: go left, hi = 4.
3. mid = 4 holds 0: found after **3 checks**.

**Cost.** Every step still discards half the range, so it is **O(log n)** time and O(1) space.

**One caveat.** This assumes distinct values. With duplicates, a[lo] can equal a[mid] without telling you which side is sorted, and the worst case becomes O(n).

> "In a rotated sorted array, one half around mid is always sorted; a[lo] <= a[mid] tells me which. If the target lies within that sorted half's range I search it, otherwise the other half. Each step halves the range, so it stays O(log n)."
