When a sorted array has **duplicates**, plain binary search stops at whichever copy it happens to hit. To find the **first** or **last** copy, don't stop at a match: remember it and keep searching toward the side you want.

Why care: "find the first and last position of a value" is a very common interview problem, and getting the boundaries right is where most binary search bugs live.

**Example: first occurrence.**

```python
def first(a, x):
    lo, hi, ans = 0, len(a) - 1, -1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            ans = mid          # a match: remember it...
            hi = mid - 1       # ...and keep looking LEFT
        elif a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return ans

a = [1, 3, 3, 3, 5, 8, 9]
print(first(a, 3))   # 1
```

**How it runs.** mid = 3 is a 3: remember 3, go left. mid = 1 is a 3: remember 1, go left. mid = 0 is a 1, too small: go right. Now lo > hi, so the search stops and returns **1**, the leftmost 3. An earlier match never gets lost, because `ans` keeps the best one so far.

**Last occurrence.** Change one line: on a match, keep looking **right** with `lo = mid + 1`. For the same array this returns 3. Each search halves the range as usual, so both are still **O(log n)**. The number of copies is last - first + 1 = 3.

**Lower and upper bound.** Two named versions of the same idea:
- **Lower bound**: the first index where a[i] >= x. Here, 1. It is also where x would be inserted to keep the array sorted.
- **Upper bound**: the first index where a[i] > x. Here, 4.

Think of a row of answers to "is a[i] >= x?": false, false, …, then true, true, … The lower bound is the first true. Binary search finds that switch point because everything before it is false and everything after it is true. Upper minus lower, 4 - 1 = 3, also counts the copies.

**A note on mid.** In languages with fixed-size integers, such as Java or C++, `lo + hi` can grow past the largest integer on huge arrays and wrap to a negative number. Write `mid = lo + (hi - lo) // 2`: the same middle, no overflow. Python integers never overflow, but the safe form is a good habit.

> "To find the first occurrence, I record a match and continue left with hi = mid - 1; for the last, I continue right with lo = mid + 1. Both stay O(log n). Lower bound is the first index with a[i] >= x, upper bound the first with a[i] > x."
