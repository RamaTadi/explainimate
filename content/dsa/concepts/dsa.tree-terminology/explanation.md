A **tree** is nodes joined by links: one node sits at the top and every other node hangs below exactly one other node. Think of a linked list where a node may point to several next nodes.

Why care: folders and org charts are trees, and every tree interview question uses these words.

**The smallest example.**

```python
class Node:
    def __init__(self, val):
        self.val = val
        self.children = []    # links to the nodes directly below

a, b, c, d, e, f = (Node(x) for x in "ABCDEF")
a.children = [b, c]           # A is the root
b.children = [d, e]
c.children = [f]
```

**The words.**
- **Node**: one item in the tree. **Edge**: the link between two nodes.
- **Root**: the top node, the only one with no parent. Here, A.
- **Parent and child**: A is the parent of B; B is a child of A. Children of the same parent are **siblings** (D and E).
- **Leaf**: a node with no children (D, E, F).
- **Subtree**: a node plus everything below it. B, D and E form a smaller tree on their own.
- **Depth** of a node: the number of edges from the root down to it. A has depth 0, B has depth 1, E has depth 2.
- **Level**: all the nodes at the same depth. B and C are one level.
- **Height** of a node: the number of edges on the longest path from it down to a leaf. Leaves have height 0. The **height of the tree** is the root's height: 2 here.

Depth looks **up** to the root; height looks **down** to the leaves. Some books count nodes instead of edges, so say which one you mean.

**Tree vs graph.** A **graph** is any set of nodes and edges. A tree is a graph that is connected and has **no cycles** (no path loops back to its start). So exactly one path joins any two nodes, and n nodes have n - 1 edges. Add one extra edge and a cycle appears: it is no longer a tree.

> "A tree is a connected graph with no cycles, rooted at one node. Every non-root node has one parent; leaves have no children. Depth counts edges from the root down to a node; height counts edges from a node down to its deepest leaf."
