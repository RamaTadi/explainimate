A queue (first in, first out) can be built from two stacks (last in, first out). Pouring one stack into another **reverses** its order, and reversing newest-first gives oldest-first.

Why care: "implement a queue using two stacks" is a classic fresher question, and the follow-up "what is the cost?" tests amortized analysis.

**The design.**
- **Enqueue:** push onto the `inbox` stack.
- **Dequeue:** pop from the `outbox` stack. If the outbox is empty, first **pour**: pop every item off the inbox and push it onto the outbox.

```python
class TwoStackQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []

    def enqueue(self, x):
        self.inbox.append(x)

    def dequeue(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())
        return self.outbox.pop()

q = TwoStackQueue()
for x in (1, 2, 3):
    q.enqueue(x)
print(q.dequeue())   # 1
q.enqueue(4)
print(q.dequeue(), q.dequeue(), q.dequeue())   # 2 3 4
```

**Why it works.** After 1, 2, 3 are pushed, 3 is on top of the inbox. Pouring moves 3 first and 1 last, so 1 ends on **top** of the outbox and leaves first. Pour **only** when the outbox is empty. Items already in it are older than anything in the inbox, so pouring early would bury them under newer ones.

**The cost.** One dequeue can pour n items, so a single call can be O(n). But each item is pushed onto the inbox once, poured once, and popped from the outbox once. Over any sequence of operations the total work is at most about three moves per item, so the average per operation is **amortized O(1)**.

**The reverse: a stack from a queue.** Enqueue the new item, then move every older item from the front to the back. The new item is now at the front, so the next dequeue returns the newest. That rotation makes every push O(n), with no amortized saving.

> "Push to an inbox stack; dequeue from an outbox stack, pouring the inbox into it only when it is empty. Pouring reverses the order. Each item moves at most three times, so operations are amortized O(1)."
