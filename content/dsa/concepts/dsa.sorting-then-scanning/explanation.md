**Sort first, then scan** is a technique: sort the data, then walk through it once comparing each item with its neighbour. Sorting puts equal or related values side by side, so questions about pairs become questions about neighbours.

Why care: many interview problems look like "compare everything with everything", which is O(n²). Sorting first often turns them into O(n log n).

**Example: find the duplicates.** Without sorting, each item must be compared with every other item: n(n-1)/2 pairs, O(n²). After sorting, a duplicate of a value can only sit **right next to it**, so one pass is enough:

```python
def find_duplicates(a):
    a = sorted(a)                 # equal values become neighbours
    dups = []
    for i in range(1, len(a)):
        if a[i] == a[i - 1]:
            if not dups or dups[-1] != a[i]:   # skip a value already recorded
                dups.append(a[i])
    return dups

print(find_duplicates([5, 3, 8, 3, 1, 5]))   # [3, 5]
```

Sorted, the list is `[1, 3, 3, 5, 5, 8]`. The scan makes only n - 1 neighbour comparisons and finds the two pairs.

**Cost.** Sorting is **O(n log n)**, the scan is O(n), so the total is O(n log n). It needs no extra hash set.

**Compare with a hash set.** A hash set finds duplicates in O(n) average time, but it stores every value: O(n) extra memory. Sorting is slower for large n but needs no set. It also **reorders the data**, so sort a copy (`sorted(a)`) if the caller needs the original order.

**The same trick elsewhere.** "Do two arrays hold the same elements?" Sort both and compare position by position: `sorted([3, 1, 2]) == sorted([2, 3, 1])` is `True`. Later patterns build on it too: merging overlapping intervals and the two-pointer pair search both start by sorting.

> "Sorting puts equal or related values next to each other, so a single neighbour scan replaces comparing every pair: O(n log n) total instead of O(n²). A hash set is O(n) but costs O(n) memory; sorting changes the order."
