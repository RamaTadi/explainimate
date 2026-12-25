The **lowest common ancestor** (LCA) of two nodes p and q is the deepest node that has both of them in its subtree. A node counts as its own descendant, so if q is below p, the LCA is p.

"LCA of a binary tree" and "LCA of a BST" are classic interview questions.

```text
          3
        /   \
       5     1
      / \   / \
     6   2 0   8
        / \
       7   4
```

For p = 6 and q = 4, walk up from each: 6 → 5 → 3 and 4 → 2 → 5 → 3. The paths first meet at **5**. Nodes have no parent links, so we find it from the top.

```python
def lca(root, p, q):
    if root is None:
        return None
    if root is p or root is q:
        return root
    left = lca(root.left, p, q)
    right = lca(root.right, p, q)
    if left and right:
        return root          # p and q are on different sides
    return left or right     # pass up whatever was found
```

**What each call returns.** The node it found (p or q) in its subtree, or `None`.

- The call at 6 sees that 6 **is** p and returns 6 at once.
- 7 finds nothing and returns None; 4 is q and returns 4.
- Node 2 gets None and 4. Only one side found something, so it **passes 4 up**.
- Node 5 gets 6 from the left and 4 from the right. **Both sides** found one, so p and q split here: 5 returns itself. That is the LCA.
- The root gets 5 and None and passes 5 up.

**Cost.** Each node is visited at most once: **O(n)** time, and **O(h)** space for the recursion, where h is the tree's height.

**The BST shortcut.** In a binary search tree (left smaller, right larger) you know which side to search. Start at the root: if p and q are both smaller, go left; if both bigger, go right. The first node whose value lies between them (or equals one) is the **split point**, the LCA. That walks one path: **O(h)**.

> "Recurse; each call returns p or q if found below it, else None. A node that gets non-None from both sides is the LCA; otherwise pass the non-None side up. O(n) time, O(h) space. In a BST, walk down to the first node between p and q, O(h)."
