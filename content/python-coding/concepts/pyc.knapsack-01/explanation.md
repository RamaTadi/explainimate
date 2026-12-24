**Problem.** You have 6 hours. Each project takes some hours and brings some value, and can be done **once**. What is the highest total value?

| project | hours | value |
|---|---|---|
| A | 2 | 4 |
| B | 3 | 5 |
| C | 4 | 6 |

Expected output: `10` (A and C)

```python
def best_value(projects, hours):
    best = [0] * (hours + 1)
    for w, v in projects:
        for c in range(hours, w - 1, -1):
            take = best[c-w] + v
            best[c] = max(best[c], take)
    return best[hours]

print(best_value([(2, 4), (3, 5), (4, 6)], 6))   # 10
```

**The idea.** This is the **0/1 knapsack** problem: each item is taken zero times or once. `best[c]` is the highest value possible with `c` hours, using only the projects seen so far.

For each project there are two choices. **Skip** it, and `best[c]` stays. **Take** it, and we get its value `v` plus the best we could do with the hours that are left, `best[c-w]`. Keep the larger. This is **dynamic programming**: small answers are stored and reused.

The lesson on the 0/1 knapsack uses a table with one row per item. Each row reads only the row above, so one list that we overwrite is enough.

**Trap: the inner loop must run backwards.** `best[c-w]` has to be the value from **before** this project. Going from high to low, the smaller positions are still untouched. Going from low to high, they already include the project, so it is taken again and again: with these numbers, A three times gives 12.

**Cost.** O(n × H) time for n projects and H hours, and O(H) memory.

> "best[c] is the best value with c hours. For each project I take the maximum of skipping it and taking it. I loop over the hours backwards so each project counts once. O(n × H) time, O(H) space."
