Recursion works on any data that contains a **smaller copy of itself**. Each call handles one small piece and lets a recursive call handle the rest.

Why care: "sum a list recursively" and "compute x to the power n quickly" are common warm-up questions, and they train the habit every tree and backtracking problem needs.

**Lists: head plus rest.** A list is its first item (the **head**) followed by a shorter list (the **rest**). So its sum is the head plus the sum of the rest. The empty list is the base case: its sum is 0.

```python
def total(nums):
    if not nums:                     # base case: empty list
        return 0
    return nums[0] + total(nums[1:]) # head + sum of the rest

print(total([3, 1, 4]))   # 8
```

The calls shrink the list by one each time: `[3, 1, 4]`, `[1, 4]`, `[4]`, `[]`. Then answers come back: 0, 4, 5, 8. The same shape counts items, finds a maximum, or checks whether a string is a palindrome (compare the two ends, recurse on the middle). That is n calls, so O(n) time.

One practical caution: `nums[1:]` copies the list on every call. Real code passes an index instead, `total(nums, i + 1)`, so nothing is copied.

**Numbers: halve instead of shrinking by one.** Computing x^n by multiplying n times takes n steps. But x^10 = (x^5)², so one call on n // 2 does most of the work:

```python
def power(x, n):
    if n == 0:                    # base case
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return half * half * x        # odd n needs one more x

print(power(2, 10))   # 1024
```

The calls go n = 10, 5, 2, 1, 0: five calls instead of ten. Because n halves each time, it reaches 0 after about log₂ n calls, so this is O(log n).

**The general recipe.** Pick the smaller piece (the rest of the list, half the exponent), make sure every call moves toward a base case, and combine on the way back.

> "Recursion on a structure shrinks the input each call until a trivial base case: sum is head plus sum of the rest, O(n). Fast power computes the half once and squares it, so it needs only O(log n) calls."
