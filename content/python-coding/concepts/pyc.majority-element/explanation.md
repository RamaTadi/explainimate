**Problem.** Return the value that makes up **more than half** of the list. If there is none, return `None`.

| input | expected output |
|---|---|
| `[3, 5, 3, 3, 8, 3, 5]` | `3` |
| `[3, 5, 3, 8]` | `None` |

```python
def majority(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
        if counts[x] > len(nums) // 2:
            return x
    return None

print(majority([3, 5, 3, 3, 8, 3, 5]))   # 3
print(majority([3, 5, 3, 8]))            # None
```

**The idea.** Keep one counter per value in a dictionary. `counts.get(x, 0)` reads the count so far, or 0 the first time a value appears.

After each addition, check whether that counter has passed half of the list length. `//` divides and rounds down, so for 7 items the line is 3, and a value needs at least 4. As soon as one counter crosses the line, the answer is certain: two values can't both fill more than half. So we stop early.

**Trap: "most common" is not "majority".** In `[3, 5, 3, 8]` the value 3 is the most common, but it fills exactly half, not more. `Counter(nums).most_common(1)` would happily return 3. You must still compare its count with half the length. `>` and not `>=` matters for the same reason.

**Cost.** One pass is O(n) time. The dictionary may hold many different values, so it needs O(n) extra memory. The lesson on Boyer-Moore voting shows how to do it with two variables.

> "I count values in a dictionary and return as soon as one count exceeds half the length. If none does, I return None. O(n) time and memory, and voting brings the memory down to O(1)."
