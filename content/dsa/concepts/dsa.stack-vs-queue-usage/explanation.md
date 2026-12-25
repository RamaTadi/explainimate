Stacks and queues both hold items that are waiting. The only difference is **which waiting item comes out next**: a stack gives the newest, a queue gives the oldest.

Why care: "which structure would you use for undo? for BFS? for DFS?" is a standard fresher question, and the answer always comes from that one difference.

**The deciding question.** When it is time to take the next item, should it be the **newest** one or the **oldest** one?
- Newest next means a **stack** (LIFO: last in, first out).
- Oldest next means a **queue** (FIFO: first in, first out).

**Stacks: going back to the most recent thing.**
- **Undo.** An editor pushes every edit. Undo pops the top, so the last edit is reversed first.
- **Browser back button.** Each page you open is pushed; back pops to the page you were on just before.
- **The call stack.** When a function calls another, the computer pushes a note of where to return. When the inner call finishes, it pops that note, so the newest call always returns first.
- **Depth-first search (DFS).** Exploring a maze or graph by following one path as deep as possible, then backing up to the most recent branch point.

**Queues: serving in arrival order.**
- **Print jobs and task queues.** Work is done in the order it arrived, so nobody waits forever.
- **Breadth-first search (BFS).** Exploring the nearest places first, then the next ring out. Places are visited in the order they were found, so they wait in a queue.
- **Requests waiting for a server**, customers in a line, messages between programs.

**Example in Python.**

```python
from collections import deque
history = []                  # stack
history.append("type H")
history.append("bold")
print(history.pop())          # bold   (newest)

jobs = deque(["A", "B"])      # queue
jobs.append("C")
print(jobs.popleft())         # A      (oldest)
```

A plain list is a good stack. For a queue use `collections.deque`, because removing from the front of a list shifts every other item.

> "I pick by which item must come out next. Newest first is a stack: undo, back button, the call stack, DFS. Oldest first is a queue: job scheduling and BFS, which explores nearest-first."
