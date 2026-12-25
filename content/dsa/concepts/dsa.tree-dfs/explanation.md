**Depth-first search (DFS)** on a tree goes as deep as it can down one branch before backing up to try the next. On a binary tree it is three lines of recursion: handle the left subtree, handle the right subtree, and visit the node itself somewhere around them.

Why care: "name the three traversals" is a standard fresher question, and most tree problems are one of these walks plus a little extra work.

**Where you put the visit is the only difference:**

```python
def preorder(node):
    if node is None:          # base case: an empty subtree
        return
    print(node.val)           # visit BEFORE the children
    preorder(node.left)
    preorder(node.right)
```

- **Preorder**: node, then left, then right.
- **Inorder**: left, then node, then right (move the `print` between the two calls).
- **Postorder**: left, then right, then node (move the `print` after both calls).

For the tree with root 1, children 2 and 3, and 4 and 5 under 2:

```
preorder:  1 2 4 5 3
inorder:   4 2 5 1 3
postorder: 4 5 2 3 1
```

**Why it works.** Picture walking around the outside of the tree, starting at the root. You pass every node three times: on the way down, between its two children, and on the way back up. Preorder records a node on the first pass, inorder on the second, postorder on the last. Recursion does this walk for you: each call waits on the call stack while its children are explored.

**When to use which.**
- **Preorder** sees a parent before its children: good for copying a tree or saving it as text.
- **Inorder** of a binary search tree (smaller values to the left, larger to the right) gives the values in sorted order.
- **Postorder** sees children before their parent: good for deleting a tree or computing sizes and heights from the bottom up.

**Cost.** Each node is visited once: **O(n)** time for n nodes. The call stack holds one frame per level of the current path, so extra space is **O(h)** for tree height h: about log n for a balanced tree, n for a tree shaped like a chain.

> "Tree DFS recurses left then right; the visit's position sets the order: preorder before the children, inorder between, postorder after. Each is O(n) time and O(h) stack space. Inorder of a binary search tree is sorted; postorder suits bottom-up work."
