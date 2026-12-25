**Problem.** Given an unsorted list and a number `k`, return the kth largest element. Repeats count separately, so two 8s take two places.

| nums | k | from largest to smallest | expected output |
|---|---|---|---|
| `[5, 8, 2, 8, 1, 6]` | 3 | 8, 8, **6**, 5, 2, 1 | `6` |

```python
import heapq

def kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]

print(kth_largest([5, 8, 2, 8, 1, 6], 3))   # 6
```

**The idea.** Keep only the `k` largest values seen so far. A **min-heap** suits this job: it is a structure that always has its **smallest** value on top, ready to read or remove. Python's `heapq` module turns a plain list into one.

Push every number. As soon as the heap holds more than `k` values, `heappop` throws out the smallest. That value can't be the answer, because `k` larger or equal ones remain. At the end the heap holds the `k` largest numbers, and the smallest of those, `heap[0]`, is the kth largest.

**Start with the simple answer.** `sorted(nums, reverse=True)[k - 1]` is correct and easy to read. It costs O(n log n) for n numbers. The heap costs O(n log k) and stores only `k` values, which matters when the list is huge and `k` is small. `heapq.nlargest(k, nums)[-1]` does the same in one line.

**Trap: do repeats count?** If the interviewer means the 3rd largest **different** value, the order is 8, 6, 5 and the answer is 5. Then use `kth_largest(set(nums), k)`. Ask before you write code. Also ask what to return when the list has fewer than `k` numbers: this code would quietly return the smallest one.

> "I keep a min-heap of size k. I push each number, and when the heap grows past k I pop the smallest. The top of the heap is then the kth largest, in O(n log k) time and O(k) space."
