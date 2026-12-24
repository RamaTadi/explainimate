**Problem.** Given a list of numbers and a size `k`, find the largest sum of `k` items that stand next to each other. Such a run of neighbours is called a **subarray**. Numbers can be negative.

| nums | k | expected output |
|---|---|---|
| `[3, -1, 4, -2, 6, 1]` | 3 | `8` (4 - 2 + 6) |

```python
def max_sum_k(nums, k):
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i]
        window -= nums[i - k]
        best = max(best, window)
    return best

print(max_sum_k([3, -1, 4, -2, 6, 1], 3))   # 8
```

**The idea.** Think of a window that shows k numbers. When it moves one place to the right, only two things change: one number enters and one leaves. So keep the sum in `window`, **add the number that enters and subtract the one that leaves**. All the numbers in between stay in the sum.

At position `i` the entering number is `nums[i]`. The leaving one is k places earlier, `nums[i - k]`. The window sums here are 6, 1, 8 and 5, so the best is 8.

**Trap: starting with `best = 0`.** For `[-3, -1, -4]` with k = 2 the window sums are -4 and -5. The right answer is -4, but a `best` that starts at 0 is never beaten, and the function returns 0. Start from the first real window.

**Cost.** Adding up each window from scratch takes about n × k steps for n numbers. Sliding takes one addition and one subtraction per move, so it is O(n), however large k is.

**Ask first:** what should happen when k is larger than the list? This code assumes that k is between 1 and the length of the list.

**Listed in public interview-prep sources:** Infosys; data engineer, data scientist roles. Sources: [educative.io](https://www.educative.io/blog/infosys-coding-interview-questions).

> "I sum the first k numbers, then slide: add the number that enters, subtract the one that leaves, and keep the best sum. That is O(n) instead of O(n × k)."
