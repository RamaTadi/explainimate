**Heapify** turns an unordered array into a heap in place, in **O(n)** time. **Heap sort** then uses that heap to sort the same array, also in place.

Both "how does heap sort work?" and "why is building a heap O(n)?" are common questions.

```python
import heapq
nums = [4, 10, 3, 5, 1, 8, 2]
heapq.heapify(nums)        # O(n), in place, min-heap
print(nums[0])             # 1
```

**Building bottom-up.** A leaf (a node with no children) is already a heap of one, so skip the leaves. Start at the **last parent**, index `n // 2 - 1`, and **sift down** each node, moving backwards to the root. When you reach a node, both of its subtrees are already heaps, so one sift down fixes it.

For heap sort we build a **max-heap** (every parent ≥ its children). From `[4, 10, 3, 5, 1, 8, 2]`: 3 swaps with its larger child 8; 10 stays; 4 swaps with 10, then with 5. The result is `[10, 5, 8, 4, 1, 3, 2]`.

**Why O(n), not O(n log n)?** A node can only sink as far as the levels below it. Half the nodes are leaves and do nothing. A quarter can sink at most one level, an eighth at most two. Only the few nodes near the top can sink far. Adding it up, the total number of swaps stays below n. Pushing items one at a time is slower, O(n log n), because the many bottom items may each climb the full height.

**Heap sort.** With a max-heap built:

1. Swap the root (the max) with the last item of the heap. It is now in its final sorted place.
2. Shrink the heap by one, so that slot belongs to the **sorted tail**.
3. Sift the new root down. Repeat until the heap is empty.

The array becomes `[1, 2, 3, 4, 5, 8, 10]`. Each round is one O(log n) sift, so heap sort is **O(n log n)** in every case, with **O(1)** extra space. It is **not stable**: equal values can change order.

> "Heapify sifts down every parent, last parent first; most nodes are near the bottom and move little, so it is O(n). Heap sort swaps the max to the end and sifts down n times: O(n log n), in place, not stable."
