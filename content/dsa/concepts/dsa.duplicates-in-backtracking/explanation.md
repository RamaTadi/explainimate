If the input has **repeated values**, a backtracking search makes the same answer more than once. The fix is two small steps: **sort**, then **skip a value that equals the one just before it in the same loop**.

Why care: "Subsets II" and "Combination Sum II" are the standard interview versions, and "how do you avoid duplicate combinations?" is a common follow-up.

**The loop form of subsets.** Here each call records the current path as a subset, then loops over the items that come after the last one chosen, adding each in turn. With all-different items, every subset appears once.

**The problem.** With `[1, 2, 2]`, the two 2s are different items with the same value. Choosing "the first 2" or "the second 2" leads to identical subsets, so `[2]` and `[1, 2]` each appear twice: 8 subsets, only 6 different.

```python
def subsets_with_dup(nums):
    nums.sort()                        # equal values side by side
    out = []
    def go(start, path):
        out.append(path[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue               # same value, same level: skip
            path.append(nums[i])
            go(i + 1, path)
            path.pop()
    go(0, [])
    return out

print(subsets_with_dup([2, 1, 2]))
# [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]
```

**Why sort.** After sorting, equal values are neighbours, so "have I already tried this value here?" becomes a check against `nums[i - 1]`.

**Why `i > start`.** One loop picks the **next** item of the subset. Trying the first 2 there already covers everything that starts with "a 2", so the second 2 in the same loop would only repeat it. But `i == start` is the first option of a new, deeper loop: using the second 2 **after** the first one is allowed, and that is how `[2, 2]` is built. The rule skips repeats **across siblings**, never down a branch.

**Why not a set?** You could put every result in a set to remove repeats, but the search would still build all the duplicate branches first. Skipping cuts them before they grow, and sorting costs only O(n log n).

> "Sort so duplicates are adjacent, then in each loop skip nums[i] when i > start and it equals nums[i - 1]. The same value can still be used deeper in a branch, but never twice as a sibling, so each subset is built once."
