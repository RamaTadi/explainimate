**Problem.** Both lists are already sorted. Return one sorted list with all values, reading each value only once.

| a | b | expected |
|---|---|---|
| `[2, 5, 9]` | `[1, 5, 7, 12]` | `[1, 2, 5, 5, 7, 9, 12]` |

```python
def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]

print(merge([2, 5, 9], [1, 5, 7, 12]))
# [1, 2, 5, 5, 7, 9, 12]
```

**The idea.** Put one finger on the front of each list: position `i` in `a` and `j` in `b`. Because the lists are sorted, each finger points at the smallest value left in its list. So the smaller of the two is the smallest value left **anywhere**. Copy it to `out` and move that finger on.

The loop stops when one list is used up. The rest of the other list is already sorted and at least as big as everything in `out`, so it can be added as it is. `a[i:]` means "from position i to the end". One of the two slices is empty.

**Trap: forgetting the rest.** With `return out` the 12 would be missing. The loop ends as soon as **one** list is empty, so test with lists of different lengths, and with an empty list.

**Equal values.** `<=` takes the value from `a` first. Both 5s are kept.

**Cost.** Every value is copied once: O(n + m) time for lists of n and m values, and O(n + m) memory for the result. `sorted(a + b)` is shorter to write, but it ignores the main hint in the question. The interviewer wants to see the two positions.

> "I keep one position in each list, copy the smaller front value and move that position. When one list runs out I append the rest of the other. Every value is touched once, so O(n + m)."
