An **interval** is a pair `[start, end]`, like a meeting from 2 to 6. Two intervals **overlap** when one starts before the other has ended. Merging overlapping intervals means replacing every group that overlaps with one interval that covers it.

Why care: "merge intervals" and "can a person attend all meetings?" are among the most asked interview problems, and the same idea shows up in calendars and booking systems.

**Step 1: sort by start.** In random order, an interval could overlap one far away in the list. After sorting by start, anything that overlaps must touch the interval you merged **last**. So one pass is enough.

**Step 2: scan and either stretch or start new.** Keep the last merged interval. For the next interval `[s, e]`:
- If `s` is **at or before** the last end, they overlap: **stretch** the end to `max(end, e)`.
- Otherwise there is a gap: **start** a new merged interval.

```python
def merge(intervals):
    intervals.sort(key=lambda iv: iv[0])     # by start
    merged = []
    for s, e in intervals:
        if merged and s <= merged[-1][1]:     # overlaps the last one
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return merged

print(merge([[2, 6], [8, 10], [1, 3], [3, 5], [15, 18], [9, 12]]))
# [[1, 6], [8, 12], [15, 18]]
```

Trace: sorted, the list is `[1,3] [2,6] [3,5] [8,10] [9,12] [15,18]`. `[2,6]` overlaps `[1,3]`, giving `[1,6]`. `[3,5]` sits inside it. `8` is after `6`, so `[8,10]` starts a new interval, which `[9,12]` stretches to `[8,12]`. `[15,18]` stands alone.

**Why `max`?** An interval can sit completely inside the current one. `[3,5]` inside `[1,6]` must leave the end at 6. Writing `end = e` would shrink it to 5 and break later merges.

**Touching ends.** Here `s <= end` treats `[1,3]` and `[3,5]` as overlapping. Whether touching counts depends on the problem, so ask.

**Cost.** Sorting is O(n log n), the scan is O(n), so O(n log n) overall.

**Same idea, other questions.** "Can one person attend all meetings?" Sort by start and check that every start is at or after the previous end.

> "Sort by start, then scan. If the next start is within the last merged end, extend the end to the max of both ends; otherwise start a new interval. O(n log n)."
