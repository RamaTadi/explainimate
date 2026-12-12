**Selection sort** builds the sorted result at the front of the array. On each pass it **selects the smallest** value left in the unsorted part and swaps it into the next slot.

Why care: "selection sort vs bubble sort?" is a common fresher question. The answer is about how many comparisons and swaps each one makes.

```python
def selection_sort(a):
    n = len(a)
    for i in range(n - 1):
        m = i                      # index of the smallest so far
        for j in range(i + 1, n):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]    # one swap per pass

a = [4, 2, 5, 1, 3]
selection_sort(a)
print(a)    # [1, 2, 3, 4, 5]
```

**How a pass works.** `i` marks the first slot of the unsorted part. The inner loop walks `j` over every later slot and remembers in `m` where the smallest value is. Then a single swap puts that value at `i`. In pass 1 the scan finds the 1 and swaps it with the 4: `[1, 2, 5, 4, 3]`. Everything left of `i` is now sorted and never touched again.

After n - 1 passes the last value has nothing left to compete with, so it is already in place.

**Cost.** Each scan looks at every unsorted value: 4 + 3 + 2 + 1 = 10 comparisons for 5 items, n(n - 1)/2 in general. That is **O(n²) every time**, even if the input is already sorted, because the scan cannot know the rest is in order without looking. Extra space is O(1).

The swaps are the strong point: at most **one swap per pass**, so at most n - 1 in total. That helps when moving data is expensive.

**Compared with bubble sort.** Both make about n²/2 comparisons. Bubble sort swaps neighbours every time they are out of order, which can mean about n²/2 swaps. But bubble sort can stop early on sorted input; selection sort cannot.

The long-distance swap can also jump a value over an equal one. So selection sort is not **stable**: equal values may change their original order.

> "Selection sort finds the minimum of the unsorted part and swaps it to the front each pass. Always n(n-1)/2 comparisons, so O(n²) even when sorted, but at most n-1 swaps and O(1) space. Bubble sort swaps far more but can exit early."
