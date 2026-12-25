**Problem.** The **median** is the middle value in sorted order. With an even count it is the average of the two middle values. Find it for two sorted lists together.

| a | b | expected |
|---|---|---|
| `[6, 12, 15, 18]` | `[1, 4, 8, 11, 20]` | `11` |
| `[1, 3]` | `[2, 4]` | `2.5` |

Merging both lists (n and m values) and taking the middle is O(n + m). The follow-up asks for something faster.

```python
from math import inf

def edges(nums, k):
    left = nums[k - 1] if k > 0 else -inf
    right = nums[k] if k < len(nums) else inf
    return left, right

def median(a, b):
    if len(a) > len(b):
        a, b = b, a
    half = (len(a) + len(b)) // 2
    lo, hi = 0, len(a)
    while True:
        i = (lo + hi) // 2
        j = half - i
        a1, a2 = edges(a, i)
        b1, b2 = edges(b, j)
        if a1 > b2:
            hi = i - 1
        elif b1 > a2:
            lo = i + 1
        else:
            break
    if (len(a) + len(b)) % 2 == 1:
        return min(a2, b2)
    return (max(a1, b1) + min(a2, b2)) / 2

print(median([6, 12, 15, 18], [1, 4, 8, 11, 20]))   # 11
print(median([1, 3], [2, 4]))                       # 2.5
```

**The idea.** Cut both lists so that the left parts together hold half of the values. Take `i` values from `a`; then `b` must give `j = half - i`. The cut is right when nothing on the left is bigger than anything on the right. Each list is sorted, so only the values next to the cut matter: `a1 <= b2` and `b1 <= a2`.

If `a1 > b2`, too many came from `a`. If `b1 > a2`, too few did. That lets us **binary search** for `i`, halving the choices each time. The median then sits right at the cut.

**Trap: a cut at the very edge.** With `i = 0` there is no `a1`. `edges` returns minus infinity there (and plus infinity past the end), so the comparison still works.

Search the **shorter** list: fewer steps, and `j` stays inside `b`. The cost is O(log(min(n, m))).

> "I binary search how many values the shorter list gives to the left half. The cut is right when both left edges are at most the opposite right edges, and the median is at the cut."
