The O(n²) method for the longest increasing subsequence (LIS) compares every item with every earlier one. A cleverer table does it in **O(n log n)**: for each possible length, remember only the **smallest value** an increasing subsequence of that length can end with.

Why care: "can you do better than O(n²)?" is the standard follow-up to LIS, and the answer combines DP with binary search.

**The tails array.** `tails[k]` = the smallest last value of any increasing subsequence of length `k + 1` found so far. Why the smallest? A subsequence ending in 3 is more useful than one of the same length ending in 6: more future values can extend it.

**`tails` is always sorted.** A longer increasing subsequence has to end higher than the best shorter one. Sorted means we can **binary search** it.

**One rule per new value `x`.** Find the first tail that is `>= x`.
- None? `x` is bigger than every tail, so it extends the longest subsequence: **append** it.
- Found one? **Replace** it with `x`: there is now a subsequence of that length ending lower.

```python
from bisect import bisect_left   # first index with tails[k] >= x

def lis(nums):
    tails = []
    for x in nums:
        k = bisect_left(tails, x)
        if k == len(tails):
            tails.append(x)
        else:
            tails[k] = x
    return len(tails)

print(lis([2, 6, 8, 3, 4, 5, 1]))   # 4
```

Trace: `[2]`, `[2, 6]`, `[2, 6, 8]`, then 3 replaces 6: `[2, 3, 8]`; 4 replaces 8: `[2, 3, 4]`; 5 is appended: `[2, 3, 4, 5]`; 1 replaces 2: `[1, 3, 4, 5]`. Length **4**.

**Careful: `tails` is not the subsequence.** `[1, 3, 4, 5]` is not in order in the input (1 comes last). Each slot is a separate record. Only the **length** is the answer; one real LIS is 2, 3, 4, 5. Rebuilding it needs extra bookkeeping.

**Cost.** Each of the n values costs one binary search over `tails`: O(log n). Total **O(n log n)** time, O(n) space.

> "Keep tails[k], the smallest ending value of an increasing subsequence of length k + 1. It stays sorted, so binary search where each new value goes: replace or append. len(tails) is the answer, O(n log n)."
