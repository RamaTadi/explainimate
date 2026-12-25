A **fixed-size sliding window** is a run of `k` neighbouring items that moves across an array one step at a time. Instead of recomputing the whole window at each position, you update it: **add the item that enters, subtract the item that leaves**.

Why care: "maximum sum of k consecutive elements" is a classic warm-up, and the follow-up is always "why is it O(n) and not O(n·k)?". The same idea is the base of the harder variable-size windows.

**Example.** Find the largest sum of 3 neighbouring items in `[2, 1, 5, 1, 3, 2]`.

The direct way sums every window from scratch: 2+1+5, then 1+5+1, then 5+1+3, then 1+3+2. Each sum costs k additions, and there are about n windows: **O(n·k)**.

**Slide instead.** Neighbouring windows share k - 1 items. Moving one step right, only two things change: one item enters on the right and one leaves on the left.

```python
def max_window_sum(a, k):
    window = sum(a[:k])            # first window: 2 + 1 + 5 = 8
    best = window
    for i in range(k, len(a)):
        window += a[i] - a[i - k]  # add the entering item, drop the leaving one
        best = max(best, window)
    return best

print(max_window_sum([2, 1, 5, 1, 3, 2], 3))   # 9
```

The trace:

- First window `[2, 1, 5]`: 8.
- Slide: 1 enters, 2 leaves: 8 + 1 - 2 = **7**.
- Slide: 3 enters, 1 leaves: 7 + 3 - 1 = **9**, the new best.
- Slide: 2 enters, 5 leaves: 9 + 2 - 5 = **6**.

The answer is 9, from `[5, 1, 3]`.

**Why it is O(n).** Each slide does one addition and one subtraction, O(1), no matter how big k is. Every item enters the window once and leaves at most once, so the total work is **O(n) time**. The only extra memory is `window` and `best`: **O(1) extra space**.

**When it applies.** The question is about **contiguous** runs (neighbouring items, no gaps) of a fixed length k, and the value you track can be updated when one item enters and one leaves: a sum, a count, or a count of each letter.

> "Keep a running value for the current window of size k. Sliding one step adds the entering item and subtracts the leaving one in O(1), so each item is touched twice at most: O(n) time, O(1) space, instead of O(n·k)."
