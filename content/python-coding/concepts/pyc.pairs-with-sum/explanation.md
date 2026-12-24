**Problem.** Given a list of numbers and a target, return every different pair of values that adds up to the target. List each pair once, even if its numbers repeat.

| nums | target | expected output |
|---|---|---|
| `[2, 4, 3, 1, 2, 3]` | 6 | `[(2, 4), (3, 3)]` |

```python
def pairs_with_sum(nums, target):
    seen = set()
    pairs = set()
    for x in nums:
        need = target - x
        if need in seen:
            low, high = sorted([x, need])
            pairs.add((low, high))
        seen.add(x)
    return sorted(pairs)

print(pairs_with_sum([2, 4, 3, 1, 2, 3], 6))   # [(2, 4), (3, 3)]
```

**The idea.** For each number `x` only one partner fits: `need = target - x`. A **set** is a collection without repeats that finds a value almost at once, so `seen` can tell us right away whether the partner came earlier.

Unlike Two Sum, we don't stop at the first match. We collect every pair in a second set. The number is stored in `seen` after the check, so a single 3 never pairs with itself. `(3, 3)` appears only when a second 3 arrives.

**Trap: the same pair twice.** Here 4 finds 2, and later the second 2 finds 4. That gives `(4, 2)` and `(2, 4)`, which Python treats as two different tuples. Putting the smaller number first makes them equal, and the set keeps one.

**Cost.** Checking every pair with two nested loops takes O(n²) time for n numbers. This is one pass, O(n), plus sorting the pairs that were found.

**Ask first:** should the answer hold values or positions, and does a repeated pair count once or several times?

**Listed in public interview-prep sources:** Infosys; data engineer, data analyst roles. Sources: [educative.io](https://www.educative.io/blog/infosys-coding-interview-questions).

> "For each number I look up target minus that number in a set of values already seen. I store each pair smaller number first in another set, so repeats disappear. One pass instead of comparing every pair."
