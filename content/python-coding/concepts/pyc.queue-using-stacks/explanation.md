**Problem.** A **queue** gives back the oldest item first. A **stack** gives back the newest item first. Build a queue class that stores its items only in two stacks.

| call | expected |
|---|---|
| `push` A, B, C | |
| `peek()` | A (stays in the queue) |
| `pop()` | A (removed) |
| `push` D | |
| `pop()` | B |

```python
class Queue:
    def __init__(self):
        self.inbox = []
        self.outbox = []

    def push(self, x):
        self.inbox.append(x)

    def peek(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())
        return self.outbox[-1]

    def pop(self):
        self.peek()
        return self.outbox.pop()

q = Queue()
for x in "ABC":
    q.push(x)
print(q.peek(), q.pop())   # A A
q.push("D")
print(q.pop(), q.pop(), q.pop())   # B C D
```

**The idea.** A Python list works as a stack: `append` adds on top, `pop` takes from the top. New items go onto `inbox`. When an item is needed and `outbox` is empty, **pour**: move everything from `inbox` to `outbox`, one by one. Pouring reverses the order, so the oldest item ends up on top.

`peek` does the pouring and looks at the top item, `outbox[-1]`. `pop` calls `peek` first, so the pouring code is written only once.

**Trap: pouring when `outbox` still has items.** After A leaves, `outbox` holds C and B. If you poured D now, it would land on top and leave before B and C, although it arrived last. That is why line `if not self.outbox` matters.

**Ask about the empty queue.** Here `peek` on an empty queue raises an `IndexError`. Agree with the interviewer whether that is fine or whether `None` is wanted.

**Cost.** One call may move many items, but each item is pushed, poured and popped **once**. So the average cost per call is O(1).

> "New items go on an inbox stack. When I need the oldest one, I pour the inbox into an outbox, but only if the outbox is empty. Each item moves a fixed number of times, so each call is O(1) on average."
