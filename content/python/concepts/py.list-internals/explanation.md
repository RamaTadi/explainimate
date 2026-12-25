A Python list is a **row of slots**, one per item, in order. Each slot holds a reference, an arrow to an object stored elsewhere. That is why one list can mix ints, strings and anything else.

Knowing how the row works tells you which list operations are fast and which are slow. Interviews ask this constantly.

```python
xs = [7, 3, 9]
xs[2]          # instant: jump straight to slot 2
9 in xs        # checks slots one by one
xs.append(4)   # usually instant
xs.insert(0, 1)  # slow on big lists: everything shifts right
```

**How it works.** The slots sit side by side in memory, so Python finds slot `i` by arithmetic: start of the row plus `i`. That takes the same time for any size. We call this **O(1)**, or constant time. Searching has no shortcut, so `x in xs` may check every item. That is **O(n)**, or linear time.

A list keeps **spare slots** at the end. `append` just fills the next spare slot. When the row is full, Python makes a bigger row and copies the references across. That one append is slow, but the new row has plenty of spare room, so it rarely happens. On average, `append` stays constant time.

There is no spare room at the front. `insert(0, x)` and `pop(0)` must shift every item by one slot, which is O(n).

**Rule of thumb:** use a list for index access and adding at the end. For a queue, use `collections.deque`, which is fast at both ends. `xs.sort()` sorts in place, and `sorted(xs)` returns a new list. Both are **stable**: items that compare equal keep their original order.

> "A list is a growable row of references. Indexing is O(1) and append is O(1) on average thanks to spare room, but searching and changes at the front are O(n), so use deque for queues."
