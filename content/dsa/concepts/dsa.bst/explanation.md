A **binary search tree** (BST) is a binary tree with one rule at every node: all values in its **left** subtree are smaller, and all values in its **right** subtree are larger.

Why care: "what is a BST, and what do search and insert cost?" is a standard fresher question, and the rule is the basis of every BST problem.

**Search: one comparison per level.** Start at the root. If the value is smaller, it can only be on the left, so the whole right side is skipped. If larger, go right. This is binary search, built into the shape of the tree.

```python
def search(node, x):
    while node is not None:
        if x == node.val:
            return node
        if x < node.val:
            node = node.left
        else:
            node = node.right
    return None             # fell off the tree: not present
```

For the tree with root 8, children 3 and 10, then 1 and 6 under 3, and 14 under 10:

```
search 6:  6 < 8 left, 6 > 3 right, found 6   (3 comparisons)
search 9:  9 > 8 right, 9 < 10 left, empty    -> not found
```

**Insert: search, then fill the empty spot.** Search for the new value as if it were there. Where the search falls off the tree is exactly where the value belongs, so it becomes a new leaf. Inserting 7: 7 < 8 left, 7 > 3 right, 7 > 6 right, empty, so 7 becomes the right child of 6. The rule still holds everywhere.

```python
def insert(node, x):
    if node is None:
        return Node(x)              # the empty spot
    if x < node.val:
        node.left = insert(node.left, x)
    else:
        node.right = insert(node.right, x)
    return node
```

**Cost.** Both walk one path from the root down, so they cost **O(h)**, where h is the tree's height. A bushy, balanced tree has h about log n, so O(log n). But inserting values in sorted order builds a chain where h = n, so the **worst case is O(n)**. That is why self-balancing trees exist.

> "A BST keeps smaller values in the left subtree and larger ones in the right, at every node. Search goes left or right one level at a time; insert searches and hangs the value at the empty spot. Both are O(h): O(log n) if balanced, O(n) worst case."
