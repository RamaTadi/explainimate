A **sweep line** is an imaginary vertical line that moves along a timeline from left to right, stopping only at the moments where something changes. For intervals, those moments are starts and ends.

Why care: "minimum number of meeting rooms" and "maximum number of overlapping intervals" are classic interview problems, and both have the same answer: the **largest number of intervals active at one moment**.

**Turn intervals into events.** Each interval becomes two **events**: `+1` at its start (one more is active) and `-1` at its end (one fewer). Sort all events by time, then walk through them with a running counter. The counter is exactly how many intervals are active right now, so its maximum is the answer.

```python
def min_rooms(meetings):
    events = []
    for s, e in meetings:
        events.append((s, 1))     # a meeting starts
        events.append((e, -1))    # a meeting ends
    events.sort()                 # by time; at a tie, -1 comes before +1
    active = best = 0
    for _, change in events:
        active += change
        best = max(best, active)
    return best

print(min_rooms([[1, 5], [2, 6], [4, 8], [6, 9], [8, 10]]))   # 3
```

Trace: the counter goes 1, 2, 3, 2, 1, 2, 1, 2, 1, 0. It peaks at 3 between times 4 and 5, when `[1,5]`, `[2,6]` and `[4,8]` all run, so 3 rooms are needed.

**Ties: ends before starts.** At time 6 one meeting ends and another starts. The ending meeting frees its room, and the new one can use it. Processing the `-1` first makes that happen. Sorting the pairs `(time, change)` does it automatically, because -1 sorts before +1. If the problem says touching intervals do clash, process starts first instead.

**Why it works.** Between two events nothing changes, so checking the counter only at events sees every possible overlap.

**Cost.** 2n events: sorting is O(n log n) and the sweep is O(n). The events take O(n) space.

> "I turn each interval into a +1 event at its start and a −1 at its end, sort them with ends first on ties, and sweep with a counter. The counter's maximum is the most overlapping intervals, the rooms needed. O(n log n)."
