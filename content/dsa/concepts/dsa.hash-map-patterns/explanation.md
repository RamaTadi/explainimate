**Complement lookup** is the trick behind Two Sum: instead of searching the rest of the list for a partner, remember what you have already seen in a hash map and ask it one question.

Why care: Two Sum is the most asked warm-up in interviews, and the same move (replace an inner loop with a map lookup) solves many harder problems.

**The problem.** Given `nums = [3, 8, 4, 6, 1]` and `target = 10`, return the indexes of two numbers that add up to 10.

**The slow way.** Two nested loops try every pair: (3, 8), (3, 4), (3, 6), … With n numbers that is about n²/2 pairs: **O(n²)** time.

**The fast way.**

```python
def two_sum(nums, target):
    seen = {}                       # value -> index
    for i, x in enumerate(nums):
        need = target - x           # the complement
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return None

print(two_sum([3, 8, 4, 6, 1], 10))   # [2, 3]
```

**How it works.** For each number x, its **complement** is `target - x`: the one value that would complete a pair. The map `seen` holds every number already passed, with its index.

- 3 needs 7: not seen. Store 3.
- 8 needs 2: not seen. Store 8.
- 4 needs 6: not seen. Store 4.
- 6 needs 4: **seen at index 2**. Return `[2, 3]`.

Each check is one O(1) lookup, so the whole scan is **O(n) time**. The cost is **O(n) extra space** for the map. This is the classic trade: spend memory to avoid repeated searching.

**Check first, then store.** If you stored x before checking, then with target 12 the number 6 would find itself and pair with its own index. Checking first means `seen` only holds *earlier* numbers. It still handles real duplicates: in `[3, 3]` with target 6, the first 3 is stored before the second one asks.

**Where else it appears.** Any time a brute force asks "is there an earlier element that…?", a map of earlier elements answers in O(1). Counting pairs with a given difference and finding a subarray with a given sum use the same idea.

> "I scan once with a map from value to index. For each x, I check whether target minus x is already in the map; if so I return both indexes, otherwise I store x. That is O(n) time and O(n) space instead of O(n²) nested loops."
