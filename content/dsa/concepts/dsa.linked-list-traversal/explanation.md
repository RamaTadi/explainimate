Almost every linked-list task starts the same way: put a pointer on the first node and **walk**, one `next` at a time, until you fall off the end.

Why care: "find the length of a linked list" and "get the nth node" are warm-up questions, and the same loop is inside every harder list problem.

**The walk.** A list is only a `head` reference to its first node. Each node has a `value` and a `next` pointer, and the last node's `next` is `None`. A variable `cur` (short for current) starts at `head` and moves with `cur = cur.next`.

**Length: count while you walk.**

```python
def length(head):
    count = 0
    cur = head
    while cur is not None:
        count += 1           # stand on a node, count it
        cur = cur.next       # move to the next node
    return count

# list 4 -> 9 -> 2 -> 7 -> None
print(length(head))          # 4
```

The loop stops when `cur` becomes `None`, which happens right after the last node. An empty list (`head` is `None`) returns 0 without entering the loop.

**The nth node: stop after n hops.** Positions count from 0, like array indexes.

```python
def get_nth(head, n):
    cur = head
    for _ in range(n):
        if cur is None:      # list ran out: n is past the end
            return None
        cur = cur.next
    return cur

print(get_nth(head, 2).value)   # 2
print(get_nth(head, 6))         # None
```

**Why it costs O(n).** An array finds item `i` with one calculation, because its items sit side by side. List nodes can be anywhere in memory, and the only way to reach one is through the node before it. So position n costs n hops, and the length costs one hop per node: **O(n) time**.

**Why it costs O(1) space.** The walk keeps only one pointer and one counter, however long the list is. It never copies the list.

**The common bug.** Always check for `None` before you use `.next`. Calling `.next` on `None` crashes with an `AttributeError`, so a missing check breaks on empty lists and positions past the end.

> "I walk with a `cur` pointer from the head, `cur = cur.next`, until it is `None`. Counting gives the length; stopping after n hops gives the nth node. That is O(n) time and O(1) space, because a list cannot jump to an index."
