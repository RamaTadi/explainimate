A heap changes through two operations, **push** (insert) and **pop** (remove the top). Each one makes a single local change and then repairs the heap rule along one path, which is why both cost **O(log n)**.

This is the answer to "what is the complexity of heap insert and extract, and why?"

```python
import heapq
h = [2, 5, 3, 9, 6, 8, 4]   # already a min-heap
heapq.heappush(h, 1)
print(h)                     # [1, 2, 3, 5, 6, 8, 4, 9]
print(heapq.heappop(h))      # 1
print(h)                     # [2, 5, 3, 9, 6, 8, 4]
```

**Push: add at the end, then sift up.** The only free spot that keeps the tree complete is the end of the array. The new value may be smaller than its parent, breaking the rule. **Sift up**: while the value is smaller than its parent, swap the two. Stop at the root or when the parent is ≤ the value. Above, 1 lands at index 7 under 9, then swaps with 9, 5 and 2 and becomes the root.

**Pop: take the root, then sift down.** The root is the minimum, so that is what you return. The hole at the top must be filled without leaving a gap, so move the **last** value to the root. It is probably too big for the top. **Sift down**: compare it with its children and swap with the **smaller** child. Stop when both children are larger, or at a leaf.

**Why the smaller child?** The child that moves up becomes the parent of the other child. Only the smaller one is ≤ its sibling, so only that swap keeps the rule. Above, 9 moves to the root, swaps with 2 (not 3), then with 5, and reaches a leaf.

**Why O(log n).** Each swap moves the value one level up or down a single path. A complete tree with n nodes has about **log₂ n** levels, so at most that many swaps. A tree of a million items needs about 20.

Peeking at the minimum, `h[0]`, does no work: **O(1)**.

> "Push appends at the end and sifts up, swapping with the parent while smaller. Pop returns the root, moves the last item to the top and sifts down, swapping with the smaller child. Both walk one path of a tree about log n tall, so O(log n); peek is O(1)."
