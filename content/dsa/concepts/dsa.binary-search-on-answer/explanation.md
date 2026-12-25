**Binary search on the answer** uses binary search to find the best value of something, such as a speed, a capacity or a size, when there is no array to search. You search the range of **possible answers** instead.

Why care: a whole family of medium interview problems ("Koko eating bananas", "ship packages within D days", "integer square root") are this one idea. Spotting it is most of the work.

**The problem.** Koko has piles of bananas, `[3, 6, 7, 11]`, and 8 hours. Each hour she picks one pile and eats up to `k` bananas from it. What is the slowest speed `k` that finishes everything in time?

**Step 1: a yes/no check.** For a given `k`, a pile of `p` bananas takes p ÷ k hours, rounded up. Add them up and compare with 8:

```python
def feasible(piles, k, h):
    hours = sum((p + k - 1) // k for p in piles)   # rounded-up division
    return hours <= h
```

**Step 2: notice the order.** Eating faster never takes longer. So if speed 5 works, 6, 7 and every faster speed work too. Across the speeds 1 to 11, the answers to `feasible` look like ✗ ✗ ✗ ✓ ✓ ✓ …. The property is called **monotone**: once it becomes true, it stays true. We want the **first ✓**, exactly the boundary search from finding a first occurrence.

**Step 3: binary search the range.** The answer is at least 1 and at most 11, the biggest pile, since at that speed every pile takes one hour.

```python
def min_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if feasible(piles, mid, h):
            hi = mid          # mid works: the answer is mid or smaller
        else:
            lo = mid + 1      # too slow: the answer is bigger
    return lo

print(min_speed([3, 6, 7, 11], 8))   # 4
```

Trace: speed 6 takes 6 hours ✓, so hi = 6. Speed 3 takes 10 hours ✗, so lo = 4. Speed 5 takes 8 hours ✓, hi = 5. Speed 4 takes 8 hours ✓, hi = 4. Now lo = hi = **4**.

**Cost.** Four checks instead of trying all 11 speeds. In general: about log₂(range) checks, each O(n) for n piles, so **O(n log range)**.

**How to spot it.** The question asks for a minimum or maximum value; you can check any one guess quickly; and the check is monotone. Then pick safe bounds and binary search them.

> "When the answer lies in a range and 'does k work?' is monotone, I binary search the range: test the middle with an O(n) feasibility check and keep the half that can still hold the answer. For Koko that's O(n log max pile)."
