To **merge K sorted lists** into one sorted list, keep a **min-heap that holds the front value of each list**. The smallest front is always the next value of the answer.

Why care: "merge K sorted lists" is one of the most asked heap questions.

**The key fact.** Each list is sorted, so its front is the smallest value left in it. So the smallest value left anywhere is the **smallest of the K fronts**. A heap finds the smallest of K fronts quickly.

```python
import heapq

def merge_k(lists):
    heap = []
    for i, lst in enumerate(lists):
        if lst:                                   # skip empty lists
            heapq.heappush(heap, (lst[0], i, 0))  # (value, which list, position)
    out = []
    while heap:
        val, i, j = heapq.heappop(heap)           # smallest front overall
        out.append(val)
        if j + 1 < len(lists[i]):                 # that list's next value
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out

print(merge_k([[1, 4, 7], [2, 3, 9], [5, 6]]))   # [1, 2, 3, 4, 5, 6, 7, 9]
```

**How it runs.** The heap starts with the fronts 1, 2 and 5. Pop 1; it came from the first list, so push that list's next value, 4. Pop 2 and push 3 from the second list. Now the heap holds 3, 4 and 5: pop 3, push 9. The heap always holds one candidate per unfinished list.

**Why the tuple.** Each heap entry is `(value, list index, position)`. The index says which list to refill from. It also breaks ties: if two values are equal, Python compares the indexes next. For linked lists, store `(node.val, i, node)`; the unique `i` means Python never has to compare two nodes, which it cannot do.

**Cost.** Let N be the total number of values. Each value is pushed once and popped once, and the heap never holds more than K items, so each operation is O(log K). Total: **O(N log K)** time and **O(K)** extra space besides the output. Pouring everything into one list and sorting it costs O(N log N) and ignores that the lists were already sorted.

> "Put each list's front into a min-heap of size K. Pop the smallest, append it, and push the next value from the same list. Each of N values costs O(log K): O(N log K) time, O(K) space."
