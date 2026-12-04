Two tools for jobs a plain list does badly: a **deque** for taking items off the front, and **heapq** for always getting the smallest item next.

Why care: "what is a deque and how is it different from a list?" and "what is a heap?" are common questions, and choosing the wrong one makes a program slow on big inputs.

**The list problem.** A list keeps its items side by side from position 0. `queue.pop(0)` removes the first item, so **every other item shifts one place left**. With a million items, that is a million moves for one removal. `insert(0, x)` has the same cost.

**deque**, short for "double-ended queue", is built to grow and shrink at **both ends**. Adding or removing at either end touches only that end, so it takes the same short time however long the deque is.

```python
from collections import deque

q = deque(["a", "b"])
q.append("c")        # add on the right
q.appendleft("z")    # add on the left
print(q.popleft())   # z   (first in line)
print(q.pop())       # c
```

Use a deque for queues, where items arrive at the back and leave from the front. Reading from the middle is slower than with a list, so keep lists for that.

**heapq** answers a different question: "give me the **smallest** item next", again and again, while new items keep arriving. Sorting after every insert is wasteful. A **heap** is a list kept in a special order: picture it as a tree where every parent is **smaller than or equal to** its children. That guarantees the smallest item is always at `heap[0]`.

```python
import heapq

h = [1, 3, 2, 7, 4]           # already a heap
heapq.heappush(h, 0)          # 0 bubbles up to the top
print(h[0])                   # 0
print(heapq.heappop(h))       # 0, and the heap repairs itself
```

**Why it is fast.** A pushed item goes to the end, then swaps upward with any larger parent; a pop moves the last item to the top and lets it sink. Each only walks one path of the tree, a few steps even for huge heaps. The list is **not** fully sorted, only the top is guaranteed. `heapq.heapify(lst)` turns any list into a heap, and pushing `(priority, task)` tuples makes a priority queue.

> "Use `deque` when you add or remove at both ends: those operations are fast, while `list.pop(0)` shifts every item. Use `heapq` when you repeatedly need the smallest item: it keeps a list as a min-heap with the smallest at index 0."
