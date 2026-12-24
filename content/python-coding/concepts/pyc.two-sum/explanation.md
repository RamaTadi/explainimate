**Problem.** Given a list and a target, return the **indexes** (positions, counted from 0) of two different items that add up to the target.

| nums | target | expected output |
|---|---|---|
| `[5, 3, 8, 1, 7]` | 9 | `[2, 3]` (8 + 1) |

```python
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []

print(two_sum([5, 3, 8, 1, 7], 9))   # [2, 3]
```

**The idea.** For each number `x`, only one partner works: `need = target - x`. Don't search the list for it. Keep a **dictionary** (`dict`: it stores key → value pairs and finds a key almost at once) from each number already read to its index. If `need` is in the dictionary, we have both indexes. If not, store `x` and move on.

**Trap: check first, store second.** With `[5, 3, 7]` and target 10, the number 5 needs another 5. If 5 were stored before the check, it would find itself and return `[0, 0]`. Checking first means `seen` holds only earlier items. It also handles real repeats: `[3, 3]` with target 6 gives `[0, 1]`.

**Cost.** Two nested loops try every pair: O(n²) for n numbers. This is one pass with quick lookups: O(n) time, paid for with O(n) space for the dictionary.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [Internshala](https://internshala.com/blog/?p=25981), [Educative](https://www.educative.io/blog/infosys-coding-interview-questions), [Interview Query](https://www.interviewquery.com/blog-data-engineer-python-questions).

> "I scan once, keeping a dictionary from each number to its index. For each x I check whether target minus x is already there; if so I return both indexes, otherwise I store x. O(n) time and space."
