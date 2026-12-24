**Problem.** Given a list of numbers, return a list where each position holds the product of all the **other** numbers. You may not use division.

| nums | expected output |
|---|---|
| `[2, 3, 4, 5]` | `[60, 40, 30, 24]` |

The first value is 3 × 4 × 5 = 60: everything except the 2.

```python
def product_except_self(nums):
    out, left = [], 1
    for x in nums:
        out.append(left)
        left *= x
    right = 1
    for i in range(len(nums) - 1, -1, -1):
        out[i] *= right
        right *= nums[i]
    return out

print(product_except_self([2, 3, 4, 5]))   # [60, 40, 30, 24]
```

**The idea.** "Everything except me" is **everything before me times everything after me**. For the 4 that is (2 × 3) × 5 = 30.

The first loop goes left to right. `left` holds the product of the numbers already passed, and we write it down before multiplying the current number in. After this loop `out` is `[1, 2, 6, 24]`.

The second loop goes from the last position back to the first; that is what `range(len(nums) - 1, -1, -1)` does. `right` holds the product of the numbers after the current one, and we multiply it into `out`. Both start at 1, because multiplying by 1 changes nothing.

**Trap: dividing the total product.** 120 // 2 = 60 looks easier. But with `[2, 0, 4]` the total is 0, and at the zero you would compute 0 // 0, which raises a `ZeroDivisionError`. The two-pass version returns the correct `[0, 8, 0]` without a special case.

**Cost.** Two passes over n numbers: O(n) time. Apart from the answer itself we keep only `left` and `right`, so the extra space is O(1). Multiplying all the others again for each position would take O(n²).

**Listed in public interview-prep sources:** Accenture; data engineer, data scientist roles. Sources: [geeksforgeeks.org](https://www.geeksforgeeks.org/?p=593889).

> "Each answer is the product of everything on the left times everything on the right. I build the left products in one pass and multiply in the right products in a second pass, so it is O(n) without division."
