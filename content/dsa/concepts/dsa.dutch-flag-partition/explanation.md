The **Dutch national flag** method sorts an array that holds only three kinds of value, such as 0s, 1s and 2s, in **one pass** and in place. Three pointers send each value to the front, the middle or the end. The name comes from the flag's three colour bands.

Why care: "sort colors" (an array of 0s, 1s and 2s) is a common interview question. The same trick splits any array into three groups, such as "less than, equal to, greater than" a chosen value.

**The regions.** Three indices split the array into four parts, and these stay true the whole time:

- `a[:lo]` holds only 0s
- `a[lo:mid]` holds only 1s
- `a[mid:hi + 1]` is still **unchecked**
- `a[hi + 1:]` holds only 2s

At the start everything is unchecked: `lo = mid = 0`, `hi = n - 1`.

```python
def sort_colors(a):
    lo, mid, hi = 0, 0, len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:                       # a 2
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1

a = [2, 0, 2, 1, 1, 0]
sort_colors(a)
print(a)                            # [0, 0, 1, 1, 2, 2]
```

**One step.** Look at `a[mid]`, the first unchecked item:

- A **0** is swapped with `a[lo]`, joining the 0s. Both `lo` and `mid` move forward.
- A **1** is already in the right region, so only `mid` moves.
- A **2** is swapped with `a[hi]`, joining the 2s, and `hi` moves back. `mid` **stays**, because the value that just arrived from the end hasn't been checked yet.

**Cost.** Every step either moves `mid` forward or `hi` back, so the unchecked part shrinks by one each time. The loop runs at most n times: **O(n) time, O(1) extra space**, one pass. Counting sort is also O(n), but needs two passes: count, then rewrite.

> "Three pointers keep four regions: 0s before lo, 1s from lo to mid, unchecked from mid to hi, 2s after hi. A 0 swaps to lo, a 1 stays, a 2 swaps to hi without moving mid. One pass, O(n) time, O(1) space."
