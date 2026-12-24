**Problem.** Find the index of a target in a **sorted** list, or return -1 if it is missing. Do not check every item.

| list | target | expected output |
|---|---|---|
| `[3, 8, 15, 21, 34, 47, 52]` | `34` | `4` |
| same list | `40` | `-1` |

```python
def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

a = [3, 8, 15, 21, 34, 47, 52]
print(binary_search(a, 34), binary_search(a, 40))   # 4 -1
```

**The idea.** `lo` and `hi` are the first and last index where the target could still be. Look at the middle item. If it is too small, everything to its left is too small as well, because the list is sorted, so move `lo` just past it. If it is too big, move `hi` just before it. Each look throws away half of what is left.

If the target is missing, the range shrinks until `lo` passes `hi`. Nothing is left to check, so return -1.

Halving is fast: a million items need at most 20 looks. The time is **O(log n)**, where log n is roughly how many times you can halve n before reaching 1.

**Trap: `while lo < hi`.** When the range has shrunk to one item, `lo` equals `hi`, and that item has not been checked yet. With `<` the loop stops too early: the search for 34 above would wrongly return -1. You need `<=`.

**In real code** Python's `bisect` module does this search for you, but interviewers want to see the loop.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/?p=25981), [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2021/05/popular-coding-questions-asked-in-data-science-interviews/).

> "I keep the range where the target can be, compare with the middle, and drop the half that cannot hold it. The list must be sorted. It is O(log n) time and O(1) space, and the loop runs while lo is less than or equal to hi."
