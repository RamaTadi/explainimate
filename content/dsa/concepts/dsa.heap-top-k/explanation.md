To find the **K largest** values, keep a **min-heap that never holds more than K items**. Its root is always the weakest member of the current top K, the value a newcomer must beat.

Why care: "Kth largest element", "top K frequent elements" and "K closest points" are all this pattern, and "why a min-heap for the largest?" is a favourite follow-up.

```python
import heapq

def k_largest(nums, k):
    heap = []
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)   # pop the root, push x
    return heap                          # heap[0] is the kth largest

print(sorted(k_largest([5, 1, 9, 3, 7, 8, 2], 3)))   # [7, 8, 9]
```

**How it runs.** The first K values go straight in: 5, 1, 9, with root 1. Then 3 arrives. 3 > 1, so 1 can no longer be in the top 3: `heapreplace` removes the root and adds 3. Then 7 evicts 3 and 8 evicts 5, leaving 7, 8, 9. Finally 2 < 7, so it is skipped without touching the heap.

**Why a min-heap for the largest?** At every step you must answer one question: "which of my K best is the weakest, so I can throw it out?" A min-heap keeps exactly that value on top, readable in O(1) and replaceable in O(log k). A max-heap would put the strongest on top, which you never need to remove.

**The answer falls out.** At the end the heap holds the K largest values, in heap order, not sorted. The root is the smallest of them, so `heap[0]` is the **Kth largest**.

**Cost.** Each of the n values costs at most one O(log k) heap operation: **O(n log k)** time and **O(k)** space. Sorting everything is O(n log n) and needs all the data at once. The heap also works on a stream that never ends.

**Variations.** For **top K frequent**, count first with a dict, then run the same heap on `(count, item)` pairs. For the K **smallest**, flip it: a max-heap of size K (in Python, push negated values).

> "Keep a min-heap of size K. After it fills, a value bigger than the root replaces it; smaller ones are skipped. The heap ends with the K largest, root = Kth largest. O(n log k) time, O(k) space."
