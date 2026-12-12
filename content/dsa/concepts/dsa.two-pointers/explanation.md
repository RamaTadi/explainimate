**Two pointers from both ends** means keeping one index `l` at the start of an array and one index `r` at the end, and moving them toward each other. Each step looks at the two items they point to and decides which pointer to move.

Why care: it turns many "check every pair" problems from O(n²) into O(n). Classic questions: two numbers in a **sorted** array that add up to a target, and "is this string a palindrome?".

**Example: pair with a target sum.** Find two numbers in `[1, 3, 4, 6, 8, 11]` that add up to 10. A sorted array means the values only go up from left to right.

```python
def pair_sum(a, target):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return l, r
        if s < target:
            l += 1          # need a bigger sum
        else:
            r -= 1          # need a smaller sum
    return None

print(pair_sum([1, 3, 4, 6, 8, 11], 10))   # (2, 3): 4 + 6
```

The trace: 1 + 11 = 12, too big, so `r` moves left. 1 + 8 = 9, too small, so `l` moves right. 3 + 8 = 11, too big. 3 + 6 = 9, too small. 4 + 6 = 10: found.

**Why moving a pointer is safe.** If the sum is too big, `a[l]` is already the smallest value left, so `a[r]` plus any other remaining value is too big as well. `a[r]` can't be in any answer, so drop it. If the sum is too small, `a[r]` is the largest value left, so `a[l]` can't be in any answer either. **Each step rules out one item for good.**

**Cost.** At most n - 1 steps: **O(n) time** and **O(1) extra space**, just `l` and `r`. This only works because the array is sorted. On unsorted input, sort first or use a hash set.

**Palindromes.** The same squeeze checks a palindrome, a string that reads the same both ways: compare `s[l]` and `s[r]`, and move both inward while they match.

> "Put l at the start and r at the end of the sorted array. Too big a sum: move r left; too small: move l right. Each move rules out one item that can't be in any pair, so it's O(n) time, O(1) space."
