A **subsequence** is what is left after deleting some items from a list while keeping the rest **in their original order**. The **longest increasing subsequence** (LIS) is the longest one in which every item is bigger than the one before it.

Why care: "longest increasing subsequence" is a standard DP interview question, and its state, "the best answer **ending here**", is a pattern you will reuse.

For `[10, 9, 2, 5, 3, 7, 101, 18]`, one LIS is `2, 5, 7, 101`, length 4. The items need not be next to each other.

**State.** `dp[i]` = the length of the longest increasing subsequence that **ends at index `i`**. Pinning down the last item is the trick: it tells us exactly what may come before it. Every item alone counts, so every `dp[i]` starts at 1.

**Transition.** A subsequence ending at `i` must continue one ending at some earlier `j` with a **smaller** value. Pick the best such `j`:

`dp[i] = 1 + max(dp[j])` for every `j < i` with `nums[j] < nums[i]`.

```python
def lis(nums):
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)

print(lis([10, 9, 2, 5, 3, 7, 101, 18]))   # 4
# dp = [1, 1, 1, 2, 2, 3, 4, 4]
```

Walk through it: 5 can follow 2, so `dp = 2`. 7 can follow 2, 5 or 3; the best of those is 2, so `dp = 3`. 101 and 18 can both follow 7, so both reach 4.

**The answer is the maximum, not the last cell.** The best subsequence can end anywhere. In `[1, 2, 3, 0]` the last cell is 1, but the answer is 3.

**Getting the sequence back.** Also store, for each `i`, which `j` gave the best value. Following those links back from the largest `dp[i]` rebuilds one LIS, for example 18 ← 7 ← 5 ← 2.

**Cost.** For each `i` the inner loop scans every earlier item: **O(n²)** time, O(n) space. A faster O(n log n) method exists, using binary search.

> "dp[i] is the LIS length ending at i: 1 plus the best dp[j] over earlier smaller items. The answer is max(dp), O(n²)."
