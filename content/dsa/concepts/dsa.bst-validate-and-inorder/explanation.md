In a **binary search tree** (BST), every left subtree holds smaller values and every right subtree larger ones. Two useful facts follow: an **inorder** walk gives the values in sorted order, and checking a BST means checking each node against **all** its ancestors, not just its parent.

Why care: "kth smallest in a BST" and "validate a BST" are common interview questions, and the second has a classic trap.

**Inorder is sorted.** Inorder visits the left subtree, then the node, then the right subtree. At every node, all smaller values are on its left and are printed first; all larger values are on its right and are printed after.

```
tree: 8 -> (3 -> 1, 6) and (10 -> right 14)
inorder: 1 3 6 8 10 14
```

So the **kth smallest** value is simply the kth node an inorder walk visits. Stop as soon as you reach it.

**The validation trap.** Take root 8, left child 3, and give 3 a right child 9. Every parent-child pair looks fine: 3 < 8 and 9 > 3. But 9 sits in 8's left subtree, so it must be smaller than 8. The tree is **not** a BST, and a check that compares only a node with its children misses it.

**The fix: pass a range down.** Give each node an allowed range (low, high). Going left, the parent's value becomes the new upper limit; going right, it becomes the new lower limit.

```python
def valid(node, low=float('-inf'), high=float('inf')):
    if node is None:
        return True
    if not (low < node.val < high):
        return False
    return (valid(node.left, low, node.val) and
            valid(node.right, node.val, high))
```

In the trap tree, 9 arrives with the range (3, 8) and fails.

**Another way.** Walk inorder and check that each value is larger than the one before. In the trap tree the order is 1, 3, 9, 8, and 8 after 9 fails the check.

**Cost.** Both checks visit each node once: **O(n)** time and **O(h)** recursion stack space for tree height h.

> "Inorder of a BST is sorted, so the kth smallest is the kth node visited. To validate, I pass (low, high) bounds down, tightening high on the left and low on the right, or check that the inorder sequence strictly increases. O(n) time."
