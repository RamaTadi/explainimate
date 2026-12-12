An **iterative traversal** walks a tree with a loop and your own **stack** instead of recursion. The stack holds the nodes you have reached but not finished, which is exactly what the call stack held in the recursive version.

Why care: "do inorder traversal without recursion" is a common follow-up question. It also matters in practice: a very deep tree can exceed Python's recursion limit, but a list used as a stack just grows.

**Inorder with a stack.**

```python
def inorder(root):
    out, stack, cur = [], [], root
    while cur or stack:
        while cur:                # 1. push the left spine
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()         # 2. leftmost unvisited node
        out.append(cur.val)       #    visit it
        cur = cur.right           # 3. then its right subtree
    return out

# root 1, children 2 and 3; 4 and 5 under 2
# returns [4, 2, 5, 1, 3]
```

**How it works.** Inorder means left subtree, then node, then right subtree. So before visiting a node you must go all the way left. The inner loop does that, pushing each node on the way down: the **left spine**. The stack now remembers every node still waiting for its turn.

Popping gives the deepest waiting node. Its left side is already done, so you visit it. Then you move to its right child and push that subtree's left spine. When a node has no right child, the next pop takes you back up to its parent. That is the same "return to the caller" the recursion did.

For the tree above: push 1, 2, 4. Pop and visit 4, then 2, then go right to 5: push, pop, visit. Pop and visit 1, go right to 3: push, pop, visit. Both the stack and `cur` are empty, so the loop ends.

**Cost.** Each node is pushed once and popped once: **O(n)** time. The stack holds at most one path from the root: **O(h)** space for tree height h. Same as recursion, but on a stack you control.

**Preorder** is even simpler: pop a node, visit it, then push its right child and then its left child, so the left one is popped first.

> "Iterative inorder uses an explicit stack: push the left spine, pop and visit, then move to the right child. Each node is pushed and popped once, so O(n) time and O(h) space, with no recursion-depth limit."
