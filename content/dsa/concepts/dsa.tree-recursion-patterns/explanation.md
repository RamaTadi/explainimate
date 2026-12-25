Many tree problems are solved by one recursive function that **returns the answer for a subtree**. A node asks its two children for their answers, combines them, and returns its own.

Why care: "maximum depth of a binary tree" and "are these two trees identical?" are standard fresher questions, and both are this one pattern.

**The skeleton, shown on height** (the number of levels):

```python
def height(node):
    if node is None:          # base case: empty subtree
        return 0
    left = height(node.left)
    right = height(node.right)
    return 1 + max(left, right)   # combine
```

For a root 1 with children 2 and 3, where 2 has children 4 and 5 and 3 has a right child 6:

```
leaves 4, 5, 6 return 1
node 2 returns 1 + max(1, 1) = 2
node 3 returns 1 + max(0, 1) = 2
root returns 1 + max(2, 2) = 3
```

**Why it works.** The **base case** (the smallest input, answered without recursing) is the empty subtree, `None`. Every other answer is built from the children's answers, so values flow **upward** as return values. A node can only combine after both children have returned, which makes this a bottom-up, postorder walk.

**Same skeleton, different combine line:**
- **Size** (number of nodes): `return 1 + left + right`.
- **Same tree**: compare two nodes at once. Both `None` means equal; only one `None` means different. Otherwise return `p.val == q.val and same(p.left, q.left) and same(p.right, q.right)`.
- **Symmetric** (a mirror image of itself): the same check, but pair `a.left` with `b.right` and `a.right` with `b.left`.

To solve a new tree problem, ask: "if I already knew the answer for both children, how would I get the answer for this node?" That sentence is the combine line.

**Cost.** Each node is visited once: **O(n)** time for n nodes. The call stack holds one frame per level of the current path, so extra space is **O(h)** for tree height h: about log n for a balanced tree, up to n for a chain.

> "I write a function that returns the answer for a subtree: a base case for None, recurse on both children, combine their results. Height, size, same-tree and symmetric all fit. O(n) time, O(h) stack space."
