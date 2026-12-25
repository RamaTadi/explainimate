**Problem.** Each train stands at a platform from its arrival until its departure. How many platforms does the station need so that no train waits? A platform still counts as taken at the minute its train departs.

| train | arrives | departs |
|---|---|---|
| A | 09:00 | 09:20 |
| B | 09:10 | 09:50 |
| C | 09:20 | 09:45 |
| D | 09:55 | 10:20 |
| E | 10:00 | 10:15 |

Expected output: `3`

```python
def min_platforms(arr, dep):
    arr, dep = sorted(arr), sorted(dep)
    here = best = j = 0
    for a in arr:
        while dep[j] < a:
            here -= 1
            j += 1
        here += 1
        best = max(best, here)
    return best

arr = ["09:00", "09:10", "09:20", "09:55", "10:00"]
dep = ["09:20", "09:50", "09:45", "10:20", "10:15"]
print(min_platforms(arr, dep))   # 3
```

**The idea.** The answer is the largest number of trains in the station at one moment. That number can only grow when a train arrives, so checking at each arrival is enough.

Sort the arrivals and the departures **separately**. We never need to know which train leaves, only how many have left. For each arrival, first remove every train whose departure is already past, then add the new one. `here` counts the trains in the station, and `best` remembers its highest value.

Times written as two-digit hours and minutes, such as `"09:05"`, sort correctly as text. `"9:05"` would not.

**Trap: the same minute.** A departs at 09:20 and C arrives at 09:20. With `dep[j] < a`, A is still there, so C needs a third platform. If the platform can be reused in the same minute, write `<=`, and the answer becomes 2. Ask which rule applies.

**Cost.** Sorting n trains takes O(n log n). The loop is O(n), because `j` only moves forward.

> "I sort arrivals and departures separately. At each arrival I first remove the trains that have left, then add one, and keep the highest count. I'd ask whether a platform can be reused in the same minute."
