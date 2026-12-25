**Quickselect** finds the k-th smallest value in an array without sorting the whole array. It partitions like quick sort, but then keeps working on **only one side**.

Why care: "find the k-th largest element" is a very common interview problem. Quickselect is the O(n) average answer, and the usual follow-up is "heap or quickselect?".

```python
def quickselect(a, k):
    """Return the value that would be at index k after sorting."""
    lo, hi = 0, len(a) - 1
    while True:
        p = partition(a, lo, hi)    # pivot lands at its final index p
        if p == k:
            return a[p]
        if p < k:
            lo = p + 1              # answer is on the right
        else:
            hi = p - 1              # answer is on the left

def partition(a, lo, hi):           # same as in quick sort
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    return i

nums = [7, 2, 9, 4, 1, 8, 5]
print(quickselect(nums, len(nums) - 3))   # 3rd largest: 7
```

**One position is all we need.** The 3rd largest of 7 values is the one that would sit at index 7 - 3 = 4 after sorting. So the goal is: which value belongs at index 4?

**Partition, then pick a side.** Partitioning around the pivot 5 gives `[2, 4, 1, 5, 9, 8, 7]`. The pivot is now at its final index, 3. Index 4 is to its right, so the answer must be among `[9, 8, 7]`. The left side is never looked at again. Partitioning `[9, 8, 7]` around 7 puts 7 at index 4: that is the answer.

**Cost.** Quick sort recurses into both sides; quickselect into one. If each pivot roughly halves the range, the work is n + n/2 + n/4 + … which is less than 2n. So quickselect is **O(n) on average**. Always picking the smallest or largest value as pivot gives n + (n - 1) + … = **O(n²)**. A **random pivot** makes that very unlikely. It works in place, but it reorders the array.

**Heap or quickselect?** A **heap** is a structure that hands back its smallest item quickly. Keeping the k largest values seen so far in a heap takes O(n log k) time in every case and does not change the input. It also works on data that arrives as a stream. Quickselect is faster on average, but has an O(n²) worst case and needs the whole array in memory.

> "Quickselect partitions around a pivot, then continues only into the side that contains index k. Average O(n), since the work shrinks like n + n/2 + …; worst case O(n²), made unlikely by a random pivot. A heap gives O(n log k) guaranteed and handles streams."
