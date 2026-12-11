A **deque** (double-ended queue, said "deck") is a row of items you can add to and remove from at **both ends**, each in constant time, O(1).

Why care: it is the right tool whenever you need a queue in Python, and "what is a deque and when do you use it?" is a common fresher question.

**Example.** Python's `collections.deque` has four end operations:

```python
from collections import deque
d = deque([3, 5])
d.append(7)      # [3, 5, 7]     add on the right
d.appendleft(1)  # [1, 3, 5, 7]  add on the left
d.pop()          # returns 7     remove from the right
d.popleft()      # returns 1     remove from the left
print(d)         # deque([3, 5])
```

**Why not a plain list?** A Python list keeps its items in consecutive slots starting at index 0. Adding or removing at the right end is fast. But `lst.pop(0)` empties the front slot, so every other item shifts one slot left: n − 1 moves, O(n). `lst.insert(0, x)` shifts everything the other way.

**How a deque avoids that.** A deque keeps a direct handle on each end, built like a chain of linked blocks. Removing from the left just moves the left handle. Nothing shifts, so both ends cost O(1). The trade-off: reaching an item in the **middle** is slower than in a list, so a deque is not a replacement for indexing.

**One structure, two roles.**
- Use one end only (`append` + `pop`): it behaves as a **stack** (last in, first out).
- Add on one end, remove from the other (`append` + `popleft`): it behaves as a **queue** (first in, first out).

Typical uses: the queue in breadth-first search (exploring a graph level by level), a sliding window that drops old items from the front, and a "recent history" that keeps only the last few items.

> "A deque supports O(1) add and remove at both ends, so it works as a stack or a queue. In Python I use `collections.deque` for queues, because `list.pop(0)` shifts every item and costs O(n)."
