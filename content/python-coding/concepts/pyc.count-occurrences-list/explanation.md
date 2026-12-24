**Problem.** Given a list, return how many times each different value appears.

| input | expected output |
|---|---|
| `["tea", "milk", "tea", "juice", "milk", "tea"]` | `{"tea": 3, "milk": 2, "juice": 1}` |

```python
def count_values(items):
    counts = {}
    for x in items:
        counts[x] = counts.get(x, 0) + 1
    return counts

print(count_values(["tea", "milk", "tea", "juice", "milk", "tea"]))
# {'tea': 3, 'milk': 2, 'juice': 1}
```

**The idea.** Use a **dictionary**, which stores a value for each key. Here the key is the item and the value is its count so far.

`counts.get(x, 0)` returns the current count, or 0 if `x` is not in the dictionary yet. Add 1 and store it back. The same line therefore works for the first tea and for the third.

**Trap: `counts[x] += 1`.** This reads `counts[x]` before adding. The first time a value appears there is nothing to read, and Python raises a `KeyError` (the key is missing). `get` with a default of 0 avoids that.

**Alternative.** `Counter` from the `collections` module does the whole job:

```python
from collections import Counter
print(Counter(["tea", "milk", "tea"]))
# Counter({'tea': 2, 'milk': 1})
```

Interviewers often ask for the loop first, to see that you know what `Counter` does.

**Cost.** One pass is O(n) time for n items. Calling `items.count(x)` for every item rereads the whole list each time, which can grow to O(n²). The dictionary holds one entry per different value.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [medium.com](https://medium.com/@krthiak/pyspark-sql-and-python-hands-on-interview-questions-day-92-of-100-days-of-data-engineering-ai-ef14419c98a6), [medium.com](https://medium.com/@gankur277/15-python-coding-interview-questions-for-data-engineers-with-solutions-e33c3026eb83).

> "I walk the list once and keep a dictionary from value to count, using get with a default of 0 for new values. It is O(n) time, and in real code I would use Counter."
