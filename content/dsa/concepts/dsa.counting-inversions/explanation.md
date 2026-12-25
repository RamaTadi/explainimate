An **inversion** is a pair of items that are out of order: positions `i < j` with `a[i] > a[j]`. Merge sort can count all of them in **O(n log n)**, while it sorts.

Why care: it measures how unsorted an array is, and it is a classic merge sort follow-up.

**The slow way.** In `[4, 2, 7, 5, 1, 3]`, 4 comes before 2 but is bigger: one inversion. Checking every pair finds 9, but it costs O(n²).

**Split the count.** Merge sort splits the array into a left and a right half. Every inversion is inside the left half, inside the right half, or a **cross pair** with one item in each half. The recursive calls count the inside ones: 1 in `[4, 2, 7]` and 2 in `[5, 1, 3]`. Sorting a half does not change the cross pairs, because a cross pair depends only on which side each value is on.

**Count during the merge.** Merge the sorted halves `[2, 4, 7]` and `[1, 3, 5]` with pointers `i` and `j`. When `right[j]` is smaller than `left[i]`, it is also smaller than everything after `left[i]`, because the left half is sorted. So taking it adds **`len(left) - i`** inversions at once:

- 1 jumps ahead of 2, 4, 7: +3
- 3 jumps ahead of 4, 7: +2
- 5 jumps ahead of 7: +1

Cross total 6, so 1 + 2 + 6 = 9.

```python
def sort_count(a):
    if len(a) <= 1:
        return a, 0
    mid = len(a) // 2
    left, x = sort_count(a[:mid])
    right, y = sort_count(a[mid:])
    out, i, j, cross = [], 0, 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
            cross += len(left) - i
    out += left[i:] + right[j:]
    return out, x + y + cross

print(sort_count([4, 2, 7, 5, 1, 3])[1])   # 9
```

**Cost.** One extra line per merge step keeps it at O(n log n) time and O(n) extra space, like merge sort. The `<=` matters: equal values are not an inversion, so take the left one first.

> "An inversion is a pair i < j with a[i] > a[j]. During merge sort's merge, whenever an element from the right half is taken first, it is smaller than all remaining left elements, so add len(left) - i. O(n log n) total."
