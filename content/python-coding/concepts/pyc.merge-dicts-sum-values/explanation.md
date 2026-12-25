**Problem.** Two dictionaries hold stock changes for two weeks. Return one dictionary with every product. If a product is in both, add its two numbers.

| product | week 1 | week 2 | expected |
|---|---|---|---|
| tea | 6 | | 6 |
| milk | 3 | 4 | 7 |
| jam | 2 | −2 | 0 |
| egg | | 5 | 5 |

```python
def merge_sum(a, b):
    result = dict(a)
    for k, n in b.items():
        result[k] = result.get(k, 0) + n
    return result

week1 = {"tea": 6, "milk": 3, "jam": 2}
week2 = {"milk": 4, "jam": -2, "egg": 5}
print(merge_sum(week1, week2))
# {'tea': 6, 'milk': 7, 'jam': 0, 'egg': 5}
```

**The idea.** Start with a **copy** of the first dictionary, then add the second one to it, entry by entry.

`result.get(k, 0)` means "the number stored so far, or 0 if this key is new". So one line handles both cases: a shared key adds to its old number, and a new key starts from 0. Keys that exist only in the first dictionary are already in the copy.

`dict(a)` matters. With `result = a` both names would mean the same dictionary, and the function would change the caller's data.

The shortcut `a | b` also merges two dictionaries, but it does not add: for a shared key it keeps only the value from `b`.

**Trap: adding two Counters.** A `Counter` is a dictionary made for counting, and `+` adds two of them key by key. But the result keeps only counts **above zero**:

```python
from collections import Counter
print(dict(Counter(week1) + Counter(week2)))
# {'tea': 6, 'milk': 7, 'egg': 5}
```

Jam is gone, because its total is 0. For plain counts that is often fine. For stock changes, refunds or balances it silently loses data.

**Cost.** Copying reads `a` once and the loop reads `b` once: O(n + m) time for n and m entries.

> "I copy the first dictionary and add the second one to it with get(k, 0), so new and shared keys use the same line. Counter addition is shorter, but it drops totals of zero or less."
