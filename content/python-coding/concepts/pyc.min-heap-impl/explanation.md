**Problem.** Write a class that always hands out its smallest value, without using `heapq`.

| call | expected |
|---|---|
| `push` 9, 3, 12, 5, 8 | |
| `pop()` five times | 3, 5, 8, 9, 12 |

```python
class MinHeap:
    def __init__(self):
        self.a = []

    def push(self, x):
        a = self.a
        a.append(x)
        i = len(a) - 1
        while i > 0 and a[i] < a[(i - 1) // 2]:
            p = (i - 1) // 2
            a[i], a[p] = a[p], a[i]
            i = p

    def smaller_child(self, i):
        kids = [k for k in (2*i + 1, 2*i + 2) if k < len(self.a)]
        return min(kids, key=lambda k: self.a[k], default=None)

    def pop(self):
        a = self.a
        a[0], a[-1] = a[-1], a[0]
        smallest = a.pop()
        i, c = 0, self.smaller_child(0)
        while c is not None and a[c] < a[i]:
            a[i], a[c] = a[c], a[i]
            i, c = c, self.smaller_child(c)
        return smallest

h = MinHeap()
for x in [9, 3, 12, 5, 8]:
    h.push(x)
print([h.pop() for _ in range(5)])   # [3, 5, 8, 9, 12]
```

**The idea.** A min-heap is a tree in which every parent is at most as big as its children, so the smallest value is at the top. The tree is stored in a plain list, level by level. The links are arithmetic: the parent of index `i` is `(i - 1) // 2`, its children are `2*i + 1` and `2*i + 2`.

- **push:** add at the end, then swap with the parent while the new value is smaller.
- **pop:** swap the top with the last value and remove it. The value now on top is probably too big, so swap it with its **smaller child** until it fits.

**Trap: swapping with the wrong child.** Move up the bigger child, and it becomes the parent of a smaller one. The heap is broken.

**Edge cases.** With one value left, `pop` works: there are no children. On an empty heap it raises an `IndexError`. Ask what the interviewer wants.

Each swap moves one level, and a tree of n values has about log₂ n levels. Both calls are **O(log n)**.

> "I store the tree in a list. Push appends and swaps upwards; pop swaps the root with the last value, removes it, and swaps downwards with the smaller child. Both follow one path, so O(log n)."
