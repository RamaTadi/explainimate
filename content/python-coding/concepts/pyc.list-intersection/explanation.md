**Problem.** Return the values that appear in both lists. List each one once, in the order of the first list.

| a | b | expected output |
|---|---|---|
| `[3, 8, 5, 8, 1, 3]` | `[8, 3, 9, 3]` | `[3, 8]` |

```python
def common_items(a, b):
    left = set(b)
    result = []
    for x in a:
        if x in left:
            result.append(x)
            left.remove(x)
    return result

print(common_items([3, 8, 5, 8, 1, 3], [8, 3, 9, 3]))   # [3, 8]
```

**The idea.** A **set** is a collection that holds each value at most once and can answer "is x in here?" in about the same short time however big it gets. Turn `b` into a set called `left`: the values still waiting for a match.

Then walk through `a`. If a value is in `left`, it is common to both lists, so add it to the result and **remove** it from `left`. When the same value comes up again, it is no longer in `left`, so it is not added twice.

Building the set reads `b` once and the loop reads `a` once. For lists of n and m items that is O(n + m) time.

**Trap: the one-liner that forgets duplicates.** This looks right, but it keeps every repeat from `a`:

```python
a, b = [3, 8, 5, 8, 1, 3], [8, 3, 9, 3]
print([x for x in a if x in b])   # [3, 8, 8, 3]
```

It is also slow. `b` is still a list, so every `in` may read all of `b`, which makes O(n × m) steps.

**Alternative.** `set(a) & set(b)` gives the common values in one line. `&` means "in both sets", which is called the **intersection**. A set has no order you can rely on, so use it when the order does not matter, or wrap it in `sorted(...)`.

> "I turn the second list into a set, walk through the first list, and take each match once by removing it from the set. That keeps the order and runs in O(n + m). If order doesn't matter, set(a) & set(b) is enough."
