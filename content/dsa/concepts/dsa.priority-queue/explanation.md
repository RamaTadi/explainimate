A **priority queue** is a collection where every item has a **priority**, and removing always gives you the most urgent item next, no matter when it arrived.

Compare it with a normal **queue**, which is first in, first out (FIFO): items leave in the order they arrived. A hospital emergency room is a priority queue. A ticket line is a normal queue.

Why care: "what is a priority queue?" and "queue vs priority queue?" are common first questions, and many later algorithms (shortest paths, top-K, merging sorted lists) are built on one.

**The interface.** A priority queue is defined by what it does, not how it is stored:

- `push(item, priority)`: add an item.
- `pop()`: remove and return the most urgent item.
- `peek()`: look at the most urgent item without removing it.

In Python, the `heapq` module provides this on a plain list. It always pops the **smallest** value, so a smaller number means more urgent. Store `(priority, item)` tuples: tuples compare by their first value.

```python
import heapq
pq = []
heapq.heappush(pq, (3, "email"))
heapq.heappush(pq, (2, "report"))
heapq.heappush(pq, (1, "outage"))
print(heapq.heappop(pq))   # (1, 'outage')  arrived last, leaves first
heapq.heappush(pq, (4, "typo"))
print(heapq.heappop(pq))   # (2, 'report')
```

A normal queue would have served the email first and left the outage waiting behind everything.

**How it could be built.** The interface stays the same; only the speed changes:

- **Unsorted list**: push is O(1), but pop must scan every item to find the most urgent: O(n).
- **Sorted list**: pop is O(1), but push must shift items to keep the order: O(n).
- **Heap**: both push and pop are **O(log n)**, and peek is O(1). That is why priority queues are almost always heaps, covered next.

If two items have the same priority, the order between them is not guaranteed.

> "A queue serves items in arrival order; a priority queue always removes the item with the highest priority. Its operations are push, pop and peek, and it is usually built on a heap so push and pop are O(log n)."
