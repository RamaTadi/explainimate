**Morris traversal** visits a binary tree in inorder using **O(1) extra space**: no recursion and no stack. It borrows empty `right` links inside the tree to remember the way back, then puts them back.

Why care: "can you traverse a tree without O(h) extra space?" is a senior follow-up to iterative traversal.

**The problem.** Recursive and stack-based inorder both store the path back to unfinished ancestors: O(h) space for tree height h. Morris stores it inside the tree.

**One key fact.** A node's **inorder predecessor** is the node visited just before it. If the node has a left subtree, the predecessor is the **rightmost** node of that subtree, and its `right` link is always `None`. Right after the predecessor is visited, the walk must come back to this node.

**The three rules,** at the current node `cur`:
1. **No left child**: visit `cur`, then go right.
2. **Predecessor's right is `None`**: set it to `cur`, a temporary link called a **thread**, then go left.
3. **Predecessor's right is already `cur`**: we came back up through the thread, so the left side is finished. Remove the thread, visit `cur`, then go right.

```python
def morris_inorder(root):
    out, cur = [], root
    while cur:
        if cur.left is None:
            out.append(cur.val)
            cur = cur.right
        else:
            pred = cur.left
            while pred.right and pred.right is not cur:
                pred = pred.right
            if pred.right is None:
                pred.right = cur          # make the thread
                cur = cur.left
            else:
                pred.right = None         # remove the thread
                out.append(cur.val)
                cur = cur.right
    return out
# root 1, children 2 and 3; 4 and 5 under 2 → [4, 2, 5, 1, 3]
```

For that tree: thread 5 to 1 and 4 to 2, visit 4, climb to 2 and remove its thread, visit 2 and 5, climb to 1 and remove that thread, visit 1 and 3.

**Cost.** Each edge is walked only a few times in total, so time stays **O(n)**. Extra space is **O(1)**: a couple of pointers.

**Trade-off.** The tree is **changed while the walk runs**. That is unsafe if other code reads it at the same time, and stopping early leaves threads behind.

> "Morris inorder threads each node's predecessor back to it before going left; finding the thread again means the left side is done, so remove it and visit. O(n) time, O(1) space, but it temporarily modifies the tree."
