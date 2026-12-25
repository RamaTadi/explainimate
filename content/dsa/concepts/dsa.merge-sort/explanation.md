**Merge sort** sorts by splitting the array in half until every piece has one item, then **merging** the pieces back together in order. It is the classic example of divide and conquer.

Why care: "how does merge sort work, and what is its complexity?" is a top sorting question. So is "why does it need O(n) extra space?".

```python
def merge_sort(a):
    if len(a) <= 1:
        return a                      # one item is already sorted
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])
    return merge(left, right)

def merge(left, right):
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])              # copy whatever is left over
    out.extend(right[j:])
    return out

print(merge_sort([6, 3, 8, 1, 5, 2, 7, 4]))   # [1, 2, 3, 4, 5, 6, 7, 8]
```

**Split.** `[6, 3, 8, 1, 5, 2, 7, 4]` becomes two halves of 4, then four pieces of 2, then eight single items. A piece with one item is sorted by definition, so the splitting stops there.

**Merge.** Now pieces are joined in pairs. Merging uses **two pointers**, one at the front of each sorted half. Compare the two front values, copy the smaller into the output, and move that pointer on. When one half runs out, the rest of the other half is copied as it is, because it is already sorted.

Merging `[1, 3, 6, 8]` and `[2, 4, 5, 7]` takes 1, 2, 3, 4, 5, 6, 7 by comparing fronts. Then the right half is empty, so the 8 is copied: `[1, 2, 3, 4, 5, 6, 7, 8]`.

**Cost.** Halving 8 items takes 3 levels (8, 4, 2, 1), and in general about log₂ n levels. On every level the merges together touch all n items once. So the total is n work times log n levels: **O(n log n)**. The splits never depend on the values, so this holds in the best, average and worst case.

**Space.** A merge writes into a separate output list of up to n items, so merge sort needs **O(n) extra space**. That is its main cost compared with in-place sorts.

Using `<=` takes from the left half on ties, so equal values keep their original order: merge sort is **stable**.

> "Merge sort splits the array in halves down to single items, then merges sorted halves with two pointers, taking the smaller front each time. log n levels of O(n) merging gives O(n log n) in all cases; the merge buffer costs O(n) extra space. It is stable."
