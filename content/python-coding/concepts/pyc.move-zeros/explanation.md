**Problem.** Move all zeros to the end and keep the order of the other numbers. Do it **in place**: change the given list itself, do not build a second one.

| before | after |
|---|---|
| `[4, 0, 0, 7, 3, 0]` | `[4, 7, 3, 0, 0, 0]` |

```python
def move_zeros(nums):
    w = 0
    for r in range(len(nums)):
        if nums[r] != 0:
            nums[w], nums[r] = nums[r], nums[w]
            w += 1

scores = [4, 0, 0, 7, 3, 0]
move_zeros(scores)
print(scores)   # [4, 7, 3, 0, 0, 0]
```

**The idea.** Use two positions. `r` (read) visits every item. `w` (write) marks where the next number that is not zero belongs. When `r` finds such a number, swap it with the item at `w` and move `w` on. When `r` finds a zero, do nothing: `w` stays behind.

Everything before `w` is finished, and everything between `w` and `r` is a zero. So a swap always sends a zero backwards and a number forwards, and the numbers keep their order. While no zero has been met yet, `w` equals `r` and an item is swapped with itself, which changes nothing.

**Trap: giving the name a new list.** This looks right but fails:

```python
def move_zeros_wrong(nums):
    nums = [x for x in nums if x != 0] + [0] * nums.count(0)

scores = [4, 0, 0, 7, 3, 0]
move_zeros_wrong(scores)
print(scores)   # [4, 0, 0, 7, 3, 0]
```

`nums = ...` makes the function's own name point to a new list. The caller's list never changes. Writing `nums[:] = ...` would replace its contents, but still needs a second list for a moment.

**Cost.** One pass over n items: O(n) time and O(1) extra memory.

> "A read position scans the list and a write position marks where the next non-zero number goes. I swap them whenever I find one. The order is kept, in O(n) time and O(1) extra memory."
