Deleting from a **binary search tree** (BST) must keep its rule: smaller values on the left, larger on the right, at every node. Find the node first, then act on **how many children** it has.

Why care: the two-children case is where most interview answers go wrong.

Take the tree with root 8. Its left child 3 has children 1 and 6, and 6 has children 4 and 7. Its right child 10 has one child, 14, and 14 has a left child 13.

**Case 1: a leaf** (no children). Delete 13: just remove it. Its parent's link becomes `None`.

**Case 2: one child.** Delete 10: its only child, 14, takes its place, so 8's right link now points to 14. The rule still holds: everything under 10 was already larger than 8.

**Case 3: two children.** Delete 3. It cannot be spliced out: two subtrees, one link. Instead, find a value that fits exactly in its spot: larger than everything on its left, smaller than everything on its right. That is the **inorder successor**, the smallest value in the right subtree: go right once, then left as far as possible.

```
right of 3 is 6, then left as far as possible: 4
copy 4 into the node that held 3
delete the old 4 from the right subtree
```

The successor never has a left child (otherwise that child would be smaller), so removing it is always case 1 or case 2. Using the **inorder predecessor**, the largest value in the left subtree, works the same way.

```python
def delete(node, x):
    if node is None:
        return None
    if x < node.val:
        node.left = delete(node.left, x)
    elif x > node.val:
        node.right = delete(node.right, x)
    else:
        if node.left is None:
            return node.right       # cases 1 and 2
        if node.right is None:
            return node.left        # case 2
        succ = node.right           # case 3
        while succ.left is not None:
            succ = succ.left
        node.val = succ.val
        node.right = delete(node.right, succ.val)
    return node
```

**Cost.** Finding the node and walking to its successor follow one path down, so deletion is **O(h)**, like search and insert.

> "Find the node. A leaf is removed; a node with one child is replaced by that child; a node with two children takes its inorder successor's value, the smallest in its right subtree, and that successor is then deleted. O(h)."
