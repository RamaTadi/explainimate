**Quick sort** picks one value, the **pivot**, and moves every smaller value to its left and every bigger value to its right. The pivot is then in its final place. Quick sort repeats this on each side.

Why care: "how does quick sort work, and what is its worst case?" is asked in almost every sorting round.

```python
def quick_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:                 # 0 or 1 items: nothing to do
        return
    p = partition(a, lo, hi)
    quick_sort(a, lo, p - 1)     # sort the smaller side
    quick_sort(a, p + 1, hi)     # sort the bigger side

def partition(a, lo, hi):
    pivot = a[hi]
    i = lo                       # next slot for a smaller value
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]    # pivot into its final place
    return i

a = [7, 2, 9, 4, 1, 8, 5]
quick_sort(a)
print(a)    # [1, 2, 4, 5, 7, 8, 9]
```

**Partition.** Rearranging the range around the pivot is called **partitioning**. Here the pivot is the last value, 5. `j` scans the other values. Each value smaller than 5 is swapped into slot `i`, and `i` moves right. So 2, 4 and 1 collect at the front. Finally the pivot swaps into slot `i`: `[2, 4, 1, 5, 9, 8, 7]`. Everything left of 5 is smaller and everything right is bigger, so 5 never moves again.

**Recurse.** The two sides are sorted the same way, independently. A side with 0 or 1 items is already sorted.

**Cost.** One partition touches every value in its range once. If the pivot splits the range roughly in half, there are about log₂ n levels, each doing O(n) work in total: **O(n log n)** on average. It works inside the array, so extra space is only the recursion, about O(log n).

**Worst case.** If the pivot is always the smallest or largest value, each partition removes only the pivot. On already-sorted input, the last value is always the largest. That gives n levels and n + (n - 1) + ... + 1 work: **O(n²)**.

**The fix** is a better pivot choice: a **random pivot**, or the median of the first, middle and last values. Then very lopsided splits every time become extremely unlikely, and the expected time is O(n log n).

Partition swaps can jump a value past an equal one, so quick sort is not stable.

> "Quick sort partitions around a pivot so smaller values go left and bigger go right, then recurses on both sides. Average O(n log n), in place. A consistently bad pivot, like the last item of sorted input, gives O(n²); a random pivot avoids that."
