**Problem.** Sort a list of numbers from smallest to largest. Write bubble sort yourself, without `sort` or `sorted`.

| input | expected output |
|---|---|
| `[4, 1, 3, 2, 5]` | `[1, 2, 3, 4, 5]` |

```python
def bubble_sort(a):
    n = len(a)
    for done in range(n - 1):
        swapped = False
        for i in range(n - 1 - done):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        if not swapped:
            break
    return a

print(bubble_sort([4, 1, 3, 2, 5]))   # [1, 2, 3, 4, 5]
```

**The idea.** Compare two neighbours and swap them if the left one is larger. One walk over the list is a **pass**. During a pass the largest number that is not yet in place keeps winning its comparisons, so it ends up at the right end.

After each pass one more place at the end is finished. `done` counts these places, and the inner loop stops before them.

`swapped` saves work. If a whole pass makes no swap, all neighbours are in order, so the list is sorted and we can stop. Here that happens in pass 3.

**Trap: the inner loop goes one step too far.** The code reads `a[i + 1]`, so `i` must stop one before the end. With `range(n)`, the last step asks for an item after the end and Python raises an `IndexError`.

**Cost.** For n items the worst case is about n × n / 2 comparisons, O(n²). A list that is already sorted needs a single pass, O(n). The sorting happens inside the given list, so the extra space is O(1).

**Say this too:** the function changes the caller's list. If that is not wanted, start with `a = list(a)`. In real code, use `sorted`, which is much faster on long lists.

**Listed in public interview-prep sources:** data scientist, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/?p=25981), [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2021/05/popular-coding-questions-asked-in-data-science-interviews/).

> "Bubble sort swaps neighbours that are out of order, so each pass moves the largest remaining value to the end. I stop when a pass makes no swap. Worst case O(n²), and O(n) if the list is already sorted."
