A **min stack** is a stack that can also tell you its smallest value instantly. The trick: every entry stores its value **and the minimum so far**, the smallest value from the bottom of the stack up to that entry.

Why care: "design a stack that returns the minimum in O(1)" is a very common design question, and the obvious shortcut is wrong in an instructive way.

**The goal.** `push`, `pop`, `top` and `get_min` must all be O(1). Scanning the stack for the minimum would be O(n).

```python
class MinStack:
    def __init__(self):
        self.items = []                  # (value, min so far)

    def push(self, x):
        low = min(x, self.items[-1][1]) if self.items else x
        self.items.append((x, low))

    def pop(self):
        return self.items.pop()[0]

    def get_min(self):
        return self.items[-1][1]

s = MinStack()
for x in (5, 3, 7, 2):
    s.push(x)
print(s.get_min())   # 2
s.pop()
print(s.get_min())   # 3
```

**How it works.** The pairs are (5, 5), (3, 3), (7, 3), (2, 2). Each push compares the new value with the minimum stored in the current top, which already summarises everything below. `get_min` just reads the top pair. When `pop` removes (2, 2), the new top (7, 3) already knows the minimum of what is left: 3.

**Why one variable is not enough.** A single `min = 2` is fine while pushing. But after 2 is popped it is stale, and finding the new minimum would mean scanning the whole stack, which is O(n). The minimum depends on **which items are still on the stack**, so each entry has to carry the answer for its own moment.

**Cost.** Every operation is O(1) time. The extra space is O(n), one minimum per entry. A common space saving keeps a second stack that only records a new minimum when one arrives, but the idea is the same.

> "On each push I store the value together with the minimum so far: the smaller of the value and the top's minimum. get_min reads the top, and pop restores the previous minimum automatically. All O(1), with O(n) extra space."
