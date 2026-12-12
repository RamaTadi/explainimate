**Bubble sort** sorts an array by repeatedly comparing **neighbours** and swapping them when they are in the wrong order. Each full walk over the array is called a **pass**.

Why care: "how does bubble sort work, and what is its complexity?" is a classic first sorting question. It is also the simplest example of an O(n²) sort.

```python
def bubble_sort(a):
    n = len(a)
    for end in range(n - 1, 0, -1):
        swapped = False
        for i in range(end):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        if not swapped:
            break

a = [5, 2, 4, 1, 3]
bubble_sort(a)
print(a)    # [1, 2, 3, 4, 5]
```

**Why the largest bubbles up.** In pass 1, the 5 meets the 2 and swaps. Then it meets the 4, the 1 and the 3 and wins every comparison. So it is carried to the last slot, where it stays. After pass 1 the array is `[2, 4, 1, 3, 5]`.

Each pass does the same for the largest value that is not yet placed. So after pass k, the last k slots hold their final values. The next pass can stop one slot earlier. That is what `end` does.

**Cost.** For 5 items the passes make 4 + 3 + 2 + 1 = 10 comparisons. In general that is n(n - 1)/2, so the worst case is **O(n²)** time. Only `i` and the swap's temporary value are extra, so space is **O(1)**: it sorts in place.

**Early exit.** If a whole pass makes no swaps, every neighbour pair is already in order, so the array is sorted. The `swapped` flag stops the loop then. On input that is already sorted, that is one pass of n - 1 comparisons: **O(n)** best case.

Equal values are never swapped, because the test is `>` not `>=`. So equal items keep their original order. A sort with that property is called **stable**.

In practice bubble sort is a teaching tool. It makes many swaps, and insertion sort does the same job faster.

> "Bubble sort compares neighbours and swaps them if out of order, so each pass carries the largest remaining value to the end. Worst case n(n-1)/2 comparisons, O(n²) time, O(1) space. A no-swap pass means sorted, which gives O(n) on sorted input."
