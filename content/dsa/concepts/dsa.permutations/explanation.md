A **permutation** is one ordering of all the items. `[1, 2, 3]` has six: 123, 132, 213, 231, 312 and 321.

Why care: "generate all permutations" is a classic backtracking question, and "how many are there?" is the usual warm-up.

**How many.** The first position can hold any of the n items. The second can hold any of the n - 1 left, and so on. So there are n x (n - 1) x ... x 1 = **n!** ("n factorial") orderings. For 3 items that is 3 x 2 x 1 = 6.

**Example.**

```python
nums = [1, 2, 3]
res = []
used = [False] * len(nums)

def build(path):
    if len(path) == len(nums):
        res.append(path[:])          # a full ordering
        return
    for i in range(len(nums)):
        if used[i]:
            continue                 # already in this ordering
        used[i] = True               # choose
        path.append(nums[i])
        build(path)                  # explore
        path.pop()                   # un-choose
        used[i] = False

build([])
print(res)
# [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
```

**How it works.** Each level of the decision tree fills one position. The loop offers every element, but skips any whose **used** flag is already `True`, because each item appears once per ordering. After the recursive call returns, both the path and the flag are undone, so the next option starts from a clean state.

**Used flags, not a start index.** In subsets, each call only looks at the elements after the last one chosen, because `{1, 2}` and `{2, 1}` are the same subset. In permutations order matters: `[2, 1]` and `[1, 2]` are different answers. So every level scans the whole list from the start, and the used flags are what stop an item being picked twice.

**Cost.** The tree has n choices at the first level, n - 1 below each of those, and so on: n! leaves. Copying each finished path costs n, so the total is **O(n · n!)** time. Apart from the output, the extra space is O(n) for the path, the flags and the recursion. n! grows very fast: 10 items already give 3,628,800 orderings.

> "Permutations: backtrack one position at a time. Each level tries every element not yet used, marks it, recurses, then unmarks it. There are n! orderings, so it is O(n · n!) time and O(n) extra space."
