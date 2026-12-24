**Problem.** A list holds numbers and other lists, and those may hold lists again, to any depth. Return all numbers in one flat list, in the same order.

| input | expected |
|---|---|
| `[1, [2, [3, 4]], 5]` | `[1, 2, 3, 4, 5]` |

```python
def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out

print(flatten([1, [2, [3, 4]], 5]))   # [1, 2, 3, 4, 5]
print(flatten([[], [[7]]]))           # [7]
```

**The idea.** Look at each item. `isinstance(x, list)` asks "is x a list?". A number goes straight into `out`. A list is the same problem again, only smaller, so the function calls **itself** on it. This is called **recursion**. The inner call returns a flat list, and `extend` adds its items to `out` one by one.

It always ends, because every call works on a list one level deeper, and at some depth there are only numbers (or nothing).

**Trap: `append` instead of `extend`.** `append` adds the whole returned list as **one** item. The result would be `[1, [2, [3, 4]], 5]`, exactly as nested as before.

**One level only?** Then no recursion is needed: `[x for part in items for x in part]`. It fails on our input, because the number 1 is not a list and cannot be looped over. Ask how deep the nesting can be.

**Cost.** Every number is copied once per level it comes up. For n numbers nested d levels deep that is at most O(n × d). Python also limits how many calls may wait for each other, about a thousand. For deeper lists, use a loop with your own stack.

> "I go through the items. If an item is a list I call the function on it and extend the result, otherwise I append the item. For very deep nesting I would replace the recursion with a stack."
