**Problem.** Each event is a badge id and a time in minutes. Return the badges with at least `k` events that are at most `window` minutes apart. Here `k = 3` and `window = 10`.

| badge | times | busy? |
|---|---|---|
| A | 2, 9, 14, 17 | yes: 9, 14, 17 |
| B | 1, 12, 20 | no |

```python
from collections import defaultdict

def is_busy(ts, window, k):
    ts = sorted(ts)
    for i in range(len(ts) - k + 1):
        if ts[i + k - 1] - ts[i] <= window:
            return True
    return False

def busy_badges(events, window, k):
    times = defaultdict(list)
    for badge, t in events:
        times[badge].append(t)
    return [b for b, ts in times.items()
            if is_busy(ts, window, k)]

events = [("B", 1), ("A", 2), ("A", 9), ("B", 12),
          ("A", 14), ("A", 17), ("B", 20)]
print(busy_badges(events, 10, 3))   # ['A']
```

**The idea.** First give each badge its own list of times. Then look at one badge. Once the times are **sorted**, any `k` events that fit in a window can be `k` **neighbours** in the list. So slide a group of `k` neighbours along and compare only its ends: last time minus first time. If that is at most `window`, everything in between fits too.

A `defaultdict(list)` is a dictionary that starts every new key with an empty list.

**Trap: fixed time blocks.** It is tempting to count events per block: minutes 0 to 9, then 10 to 19. Badge A then has two events in each block and is missed, although 9, 14 and 17 lie within 8 minutes. The window must be able to start at **any** event.

**Cost.** Sorting dominates: O(n log n) for n events. The slide itself is one pass.

**Ask the interviewer:** does "within 10 minutes" include exactly 10? The code says yes, because it uses `<=`.

**Listed in public interview-prep sources:** Walmart; data engineer roles. Sources: [dev.to](https://dev.to/gowthampotureddi/walmart-data-engineering-interview-questions-mem).

> "I group the times by badge and sort each list. Then I slide over every k neighbouring times and check whether last minus first fits in the window. Sorting makes it O(n log n)."
