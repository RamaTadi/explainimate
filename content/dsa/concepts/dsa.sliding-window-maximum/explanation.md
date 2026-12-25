**Sliding window maximum** asks: for every window of k neighbouring items, what is the largest one? A **deque** of indices answers it in one O(n) pass. A deque (double-ended queue) lets you add and remove at both the front and the back in O(1).

Why care: rescanning each window costs O(n·k); interviewers want O(n).

**The idea: keep only candidates.** When a bigger value arrives, every smaller value before it is useless: the bigger one is larger *and* stays in the window longer, so the smaller ones can never be a maximum again. Throw them away. What remains in the deque has values that **decrease from front to back**, so the **front is always the maximum**.

**Per new index `i`, three moves:**
1. If the front index has slid out of the window (it is `i - k` or older), pop it from the front.
2. While the value at the back is smaller than the new value, pop the back.
3. Push `i` on the back. Once the first window is full, record the value at the front.

```python
from collections import deque

def window_max(nums, k):
    dq, out = deque(), []          # dq holds indices
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()           # front left the window
        while dq and nums[dq[-1]] < x:
            dq.pop()               # smaller: never a max again
        dq.append(i)
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out

print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))
# [3, 3, 5, 5, 6, 7]
```

Trace: the deque holds 3, -1, -3 (indices 1, 2, 3) when 5 arrives at index 4. Index 1 has left the window, so it leaves from the front; -3 and -1 are smaller than 5, so they leave from the back. The deque is just `[5]`.

**Why indices, not values?** A value cannot tell you when it has left the window. An index can: compare it with `i - k`.

**Why O(n)?** Each index is pushed once and popped at most once, from one end or the other. So the total work over the whole array is O(n), with at most k indices stored.

> "I keep a deque of indices with decreasing values. New values pop smaller ones off the back, expired indices leave from the front, and the front is each window's maximum. Every index is pushed and popped once: O(n)."
