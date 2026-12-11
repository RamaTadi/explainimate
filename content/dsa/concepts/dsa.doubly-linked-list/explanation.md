A **doubly linked list** is a linked list where every node has two pointers: `next` to the node after it, and **`prev`** to the node before it. You can walk it in both directions.

Why care: "singly vs doubly linked list?" is a common fresher question, and the doubly linked list is the reason an LRU cache can be fast.

**The problem it solves.** In a singly linked list, deleting a node means changing the node *before* it. If you hold only the node itself, the only way to find its predecessor is to walk from the head: O(n).

**The fix.** In a doubly linked list, the node already knows both neighbours. To unlink `node`, point them at each other:

```python
class DNode:
    def __init__(self, value):
        self.value = value
        self.prev = None
        self.next = None

# 10 ⇄ 20 ⇄ 30 ⇄ 40, node is the 30
node.prev.next = node.next   # 20 now points forward to 40
node.next.prev = node.prev   # 40 now points back to 20
# 10 ⇄ 20 ⇄ 40
```

Two assignments, no walk: **O(1)**. The list also keeps a `tail` pointer, so adding or removing at either end is O(1) too.

**Watch the ends.** If `node` is the first or last node, `node.prev` or `node.next` is `None`, so the code needs checks. Many implementations avoid them with a dummy node at each end (fake nodes that hold no data).

**The price.**
- One extra pointer per node, so more memory.
- Every insert and delete updates twice as many pointers. Forget one and walking backwards gives a different list from walking forwards.

**When to use it.** When you must remove nodes from the middle quickly, or work at both ends. An **LRU (least recently used) cache** keeps items in a doubly linked list ordered by use: a hash map finds the node, and the list unlinks it and moves it to the front in O(1). A double-ended queue can be built the same way.

> "A doubly linked list gives each node `prev` as well as `next`. Holding a node, you can unlink it in O(1) by connecting its two neighbours, with no walk from the head. The cost is an extra pointer per node and twice the updates, which is why LRU caches use it."
