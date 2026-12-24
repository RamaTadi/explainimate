**Problem.** A log lists server outages as (start hour, end hour), in no useful order. Some overlap, meaning they share time. Merge them so that every stretch of downtime appears once.

| input | expected output |
|---|---|
| `(9, 11), (2, 7), (10, 13), (3, 4), (5, 6)` | `[[2, 7], [9, 13]]` |

```python
def merge(outages):
    merged = []
    for start, end in sorted(outages):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged

log = [(9, 11), (2, 7), (10, 13), (3, 4), (5, 6)]
print(merge(log))   # [[2, 7], [9, 13]]
```

**The idea.** Sort by start hour. `sorted` compares tuples by their first value, so no extra key is needed. Now read the outages in order and look only at the **last merged stretch**, `merged[-1]`:

- The next outage starts before or when that stretch ends: they belong together. Keep the **later** of the two ends.
- It starts after the end: there is a gap, so start a new stretch.

`max` matters because an outage can lie completely inside the stretch. `(3, 4)` lies inside `[2, 7]`, and the end must stay 7.

**Trap: comparing with the row above.** After sorting, the row above `(5, 6)` is `(3, 4)`. Since 5 is after 4, it looks like a gap. But the first outage runs until 7, so the server was still down. Compare with the end of the merged stretch, not with the previous row.

**Ask the interviewer.** If one outage ends at 7 and another starts at 7, is that one stretch? With `<=` it is. With `<` they stay separate.

**Cost.** Sorting n outages takes O(n log n), and the pass after it is O(n).

> "I sort by start, then compare each interval with the last merged one. If it starts before that one ends, I extend the end to the maximum of both. Otherwise I start a new one. Sorting makes it O(n log n)."
