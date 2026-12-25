A **stack** is a pile of items where you only add and remove at the **top**. The last item you put on is the first one you take off: **LIFO**, last in, first out. Think of a pile of plates.

Why care: "what is a stack?" and "stack vs queue?" open many fresher interviews, and stacks power undo, bracket matching and function calls.

**The three operations.**
- **push**: put an item on top.
- **pop**: remove the top item and return it.
- **peek** (or top): look at the top item without removing it.

**A Python list is a stack** if you treat its **end** as the top:

```python
stack = []
stack.append(5)    # push   [5]
stack.append(8)    # push   [5, 8]
stack.append(2)    # push   [5, 8, 2]
print(stack[-1])   # peek   2
print(stack.pop()) # pop    2, stack is [5, 8]
print(stack.pop()) # pop    8, stack is [5]
```

**Why the end, and why it is fast.** A Python list is a dynamic array: items sit side by side in one block. Adding or removing the **last** item touches one slot and shifts nothing, so push, pop and peek are all **O(1)**. (Append occasionally grows the array, but on average it is still O(1).) Using the front instead, with `insert(0, x)` or `pop(0)`, would shift every item: O(n).

**Watch the empty case.** `pop()` or `stack[-1]` on an empty list raises `IndexError`. Check `if stack:` before popping when the stack might be empty.

**Where stacks appear.**
- **Undo**: the most recent change is undone first.
- **Browser back button**: the last page visited is the first one you return to.
- **Matching brackets**: the most recent open bracket must close first.
- **Function calls**: each call waits on a stack until the calls it made return.

**Stack vs queue.** A queue is the opposite order: FIFO, first in, first out, like a line at a shop.

> "A stack is LIFO: push and pop happen at the top, so the last item in is the first out. With a Python list, the top is the end: `append`, `pop()` and `[-1]` are O(1). Uses: undo, back button, bracket matching, the call stack."
