A **circular queue** (also called a **ring buffer**) is a queue stored in a fixed-size array whose ends are joined into a ring. When the back of the queue reaches the end of the array, it **wraps around** to the start and reuses slots that have been freed.

Why care: "how does a circular queue avoid wasted space?" is a common fresher question, and ring buffers are used wherever data streams through a fixed amount of memory, like keyboard input, audio and logs.

**The problem.** Picture a queue in an array of 5 slots. You add 10, 20, 30, 40 and then remove two. The front has moved to slot 2, and slots 0 and 1 are empty. Add 50 and the back reaches the last slot. A plain array queue now says "full", even though two slots are free. Shifting everything left would fix it, but that is O(n).

**The fix: wrap with `%`.** `%` gives the remainder after division, so `5 % 5` is 0 and an index that runs off the end comes back to the start. Keep two numbers: `head`, the index of the front item, and `size`, how many items there are.

```python
class CircularQueue:
    def __init__(self, cap):
        self.buf = [None] * cap
        self.head = 0
        self.size = 0

    def enqueue(self, x):
        if self.size == len(self.buf):
            raise IndexError("full")
        tail = (self.head + self.size) % len(self.buf)
        self.buf[tail] = x
        self.size += 1

    def dequeue(self):
        if self.size == 0:
            raise IndexError("empty")
        x = self.buf[self.head]
        self.head = (self.head + 1) % len(self.buf)
        self.size -= 1
        return x
```

In the example, the next item goes to `(2 + 3) % 5 = 0`: slot 0, which was freed earlier.

**Full or empty?** Keep `size`. Empty is `size == 0`; full is `size == capacity`.

**Cost.** Nothing ever shifts, so enqueue and dequeue are both **O(1)**, and the memory never grows. When full, you must reject the item, overwrite the oldest, or copy into a bigger array.

> "A circular queue keeps a fixed array and lets the front and back indices wrap around with `% capacity`, so freed slots at the front are reused. Enqueue writes at `(head + size) % cap`; dequeue advances `head`. Both O(1), with no shifting."
