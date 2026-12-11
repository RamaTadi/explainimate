A **queue** is a line, like people waiting at a shop. New items join at the **back**, and items leave from the **front**. The first item in is the first item out: **FIFO**, first in, first out.

Why care: "what is a queue?" and "implement a queue" are standard fresher questions, and queues drive breadth-first search, task queues and print queues.

**The two operations.**
- **enqueue**: add an item at the back.
- **dequeue**: remove the item at the front and return it.

**The easy mistake.** A Python list can act as a queue with `append` and `pop(0)`, but `pop(0)` removes the **first** slot of an array, so every other item shifts one slot left. That is **O(n)** for every dequeue.

**O(1) with a linked list.** Keep two pointers: `head` (the front) and `tail` (the back).
- Enqueue: `tail.next = node`, then `tail = node`. No walking.
- Dequeue: take `head`, then `head = head.next`. Nothing shifts.

Both are **O(1)**, because each touches only one end and nothing else moves. A **circular array** is another O(1) design: the front and back positions wrap around a fixed-size array, reusing freed slots.

**In Python, use `collections.deque`** (a double-ended queue), which is built for fast work at both ends:

```python
from collections import deque

q = deque()
q.append("A")       # enqueue   front [A] back
q.append("B")       # enqueue   [A, B]
q.append("C")       # enqueue   [A, B, C]
print(q.popleft())  # dequeue   A  (first in, first out)
print(q[0])         # peek      B
```

`append` and `popleft` are both O(1). Dequeuing an empty deque raises `IndexError`, so check `if q:` first.

**Queue vs stack.** A stack is LIFO: the most recent item leaves first. A queue is FIFO: the oldest item leaves first.

> "A queue is FIFO: enqueue at the back, dequeue from the front, so items leave in arrival order. A Python list's `pop(0)` is O(n) because everything shifts; a linked list with head and tail pointers, a circular array, or `collections.deque` gives O(1) for both."
