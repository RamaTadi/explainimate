**Problem.** Remove repeated values from an unsorted list. Keep the first copy of each value, in the original order.

| input | expected output |
|---|---|
| `[3, 1, 3, 2, 1, 5]` | `[3, 1, 2, 5]` |

```python
def unique(items):
    seen = set()
    result = []
    for x in items:
        if x not in seen:
            seen.add(x)
            result.append(x)
    return result

print(unique([3, 1, 3, 2, 1, 5]))   # [3, 1, 2, 5]
```

**The idea.** Two collections share the work. `seen` is a **set**, a collection without repeats that can tell very quickly whether a value is inside. `result` is a **list**, which remembers the order. Each new value goes into both. A value that is already in `seen` is skipped.

Why not only the list? `x not in result` would work, but it searches the list item by item. For n different values that adds up to O(n²) time. With the set, the whole job is one O(n) pass.

**Trap: `list(set(items))`.** It removes the duplicates but does not promise any order. For this input it can return `[1, 2, 3, 5]`, and the 3 is no longer first.

**Alternative in one line.**

```python
print(list(dict.fromkeys([3, 1, 3, 2, 1, 5])))   # [3, 1, 2, 5]
```

`dict.fromkeys` makes a dictionary with the items as keys. Keys cannot repeat, and a dictionary keeps them in the order they were first added.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/?p=25981), [medium.com](https://medium.com/@krthiak/pyspark-sql-and-python-hands-on-interview-questions-day-92-of-100-days-of-data-engineering-ai-ef14419c98a6).

> "I walk the list once with a set for fast checks and a list for the order, and append a value only the first time I see it. It is O(n), and list(dict.fromkeys(items)) is the one-line version."
