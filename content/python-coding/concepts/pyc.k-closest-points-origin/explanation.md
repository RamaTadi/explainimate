**Problem.** Given points on a grid and a number `k`, return the `k` points closest to the **origin**, the point (0, 0).

Input, with k = 2: `[(3, 3), (1, 2), (5, 1), (-2, 0), (0, -1)]`. Expected: `(-2, 0)` and `(0, -1)`, in any order.

```python
import heapq

def k_closest(points, k):
    heap = []
    for x, y in points:
        d = x * x + y * y
        heapq.heappush(heap, (-d, x, y))
        if len(heap) > k:
            heapq.heappop(heap)
    return [(x, y) for _, x, y in heap]

pts = [(3, 3), (1, 2), (5, 1), (-2, 0), (0, -1)]
print(k_closest(pts, 2))   # [(-2, 0), (0, -1)]
```

**The idea.** The straight-line distance (**Euclidean distance**) to the origin is √(x² + y²). We only compare distances, and the square root never changes which one is larger, so `x² + y²` is enough.

Keep only the best `k` points seen so far. When one too many comes in, throw out the **farthest**. A **heap** is a structure that finds its smallest item quickly. We need the largest distance instead, so we store the distance with a minus sign: the farthest point then has the smallest number and `heappop` removes it.

For n points this costs O(n log k) time and O(k) memory.

**Trap: forgetting the minus sign.** With plain `d`, `heappop` removes the **closest** point each time. The function runs without an error and returns the farthest points.

**Alternative.** `sorted(points, key=lambda p: p[0]**2 + p[1]**2)[:k]` is one line and O(n log n). It is fine for a small list. The heap wins when n is huge and k is small, or when points keep arriving.

**Listed in public interview-prep sources:** Swiggy; data engineer, data scientist roles. Sources: [mano3-1.github.io](https://mano3-1.github.io/blog/Interview-Archives-Swiggy).

> "I compare squared distances and keep a heap of size k with negated distances, so the farthest of my k points is always the one that gets popped. That is O(n log k) time and O(k) memory."
