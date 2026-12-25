**3Sum** asks for every group of three numbers, a **triplet**, that adds up to 0, with no triplet listed twice. The pattern: sort, **fix** one number, then run the two-pointer pair search on the numbers to its right.

Why care: it is one of the most asked medium problems, and "fix one, reduce to a problem you know" works for 4Sum and similar questions too.

**The idea.** If the first number of the triplet is `nums[i]`, the other two must add up to `-nums[i]`. That is the sorted pair-sum problem, which two pointers solve in O(n).

```python
def three_sum(nums):
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue                    # same fixed value: skip
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s == 0:
                res.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1              # skip a repeated second value
            elif s < 0:
                l += 1
            else:
                r -= 1
    return res

print(three_sum([-1, 0, 1, 2, -1, -4]))   # [[-1, -1, 2], [-1, 0, 1]]
```

**Trace.** Sorted: `[-4, -1, -1, 0, 1, 2]`. Fixing -4 needs a pair summing to 4; every sum is too small, so nothing. Fixing -1 needs 1: `-1 + 2` works, then `0 + 1` works. The next -1 is the **same fixed value**, so it is skipped; it would only find the same triplets again. Fixing 0 needs 0: `1 + 2` is too big, and the pointers meet.

**Avoiding duplicates.** Sorting puts equal values side by side, so a repeat is easy to spot: skip a fixed value equal to the one before it, and after a match, move `l` past repeats of the value just used.

**Cost.** n fixed values, each with an O(n) two-pointer scan: **O(n²)**. The O(n log n) sort is smaller. Checking every triplet would be O(n³). Extra space is O(1) besides the output.

> "Sort, then fix each nums[i] and two-pointer the rest for the sum -nums[i]. Skip a fixed value equal to the previous one, and skip repeats after a match, to avoid duplicates. O(n²) time, O(1) extra space."
