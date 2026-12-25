**Level-order traversal** visits a tree one level at a time: the root, then all nodes at depth 1 from left to right, then depth 2, and so on. It is **breadth-first search (BFS)** on a tree: it goes **wide** before going deep.

Why care: "print a tree level by level" is a common fresher question, and the same queue idea later finds shortest paths in graphs.

**The tool is a queue.** A queue is first in, first out: items leave from the front in the order they joined at the back.

```python
from collections import deque

def level_order(root):
    if root is None:
        return []
    levels, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):       # exactly the nodes of this level
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        levels.append(level)
    return levels

# root 1; 2 and 3 below it; 4, 5 under 2 and 6, 7 under 3
# returns [[1], [2, 3], [4, 5, 6, 7]]
```

**Why it works.** You pop a node from the front and push its children on the back. Children always join **behind** every node already waiting, so all of level d leaves the queue before any of level d + 1.

**Grouping by level.** At the start of each round, the queue holds **exactly one whole level**. Read `len(q)` once, before the loop, and pop that many nodes: those are this level. Their children, pushed during the round, wait for the next one. For the tree above the queue goes [1], then [2, 3], then [4, 5, 6, 7], then empty.

**A common variation.** The **right side view** (the nodes you would see looking at the tree from the right) is the **last** node of each level: 1, 3, 7.

**Cost.** Every node is pushed once and popped once: **O(n)** time. The queue holds at most one level plus part of the next, so space is **O(w)** for the widest level w. The bottom level of a full tree holds about half the nodes, so that can be O(n).

Use `collections.deque`: `popleft()` is O(1), while `list.pop(0)` shifts every item.

> "Level-order is BFS with a queue: pop from the front, push children to the back, so each level leaves before the next. Read len(q) at the start of a round to group by level. O(n) time, O(width) space."
