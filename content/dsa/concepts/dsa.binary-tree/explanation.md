A **binary tree** is a tree in which every node has **at most two children**, called the **left** child and the **right** child.

Why care: most tree interview questions use binary trees, and "full vs complete vs perfect" is a common warm-up question.

**The node.** Each node stores a value and two links. A missing child is `None`.

```python
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None     # left child, or None
        self.right = None    # right child, or None

root = TreeNode(1)
root.left = TreeNode(2)
root.right = TreeNode(3)
root.left.left = TreeNode(4)
print(root.left.left.val)    # 4
print(root.right.left)       # None
```

The whole tree is reached through one variable, `root`, just as a linked list is reached through `head`. A node whose `left` and `right` are both `None` is a leaf.

**Left and right matter.** A root with only a left child and a root with only a right child are **different** binary trees, even with the same values. The side is part of the structure.

**Three shapes with names.**
- **Full**: every node has **0 or 2** children, never exactly one.
- **Complete**: every level is completely filled except possibly the last, and the last level is filled **from the left** with no gaps.
- **Perfect**: every level is completely filled. All leaves sit at the same depth.

A perfect tree is both full and complete. A full tree need not be complete (it can have gaps on the left), and a complete tree need not be full (the last parent may have only a left child).

**Why the shapes matter.** Level d holds at most 2^d nodes: 1, 2, 4, 8... So a perfect tree of height h has 2^(h+1) - 1 nodes, and a complete tree with n nodes has height about log₂ n. That short height is why balanced trees give fast O(log n) operations. A tree where each node has one child is just a chain, with height n - 1, and behaves like a linked list.

> "A binary tree is a tree where each node has at most two children, left and right, with None for a missing child. Full: every node has 0 or 2 children. Complete: all levels filled except the last, which fills from the left. Perfect: all levels filled."
