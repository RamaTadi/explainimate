Many tree path problems give each node **two jobs**: record the best path that bends at it, and return a single arm to its parent.

Why care: "diameter of a binary tree" and "path sum" are common interview questions, and the two-jobs idea is what most candidates miss.

**Diameter** is the number of edges on the longest path between any two nodes. Every path has a highest node where it **bends**. At that node, the path is the deepest arm going down-left plus the deepest arm going down-right.

```python
def diameter(root):
    best = 0
    def depth(node):
        nonlocal best             # write to the outer variable
        if node is None:
            return 0
        left = depth(node.left)
        right = depth(node.right)
        best = max(best, left + right)   # job 1: the path bending here
        return 1 + max(left, right)      # job 2: one arm goes up
    depth(root)
    return best
```

Take a root 1 whose only child is 2. Node 2 has children 4 and 5; 4 has a child 7 and 5 has a child 8.

```
leaves 7, 8:  through 0, return 1
nodes 4, 5:   through 1, return 2
node 2:       through 2 + 2 = 4  -> best = 4, return 3
root 1:       through 3 + 0 = 3  -> best stays 4
```

**Why two different values.** The parent can only extend **one** of a child's arms, because a path cannot fork. So a node returns `1 + max(left, right)`, but it records `left + right` for the path that turns at itself. The longest path here, 7-4-2-5-8, never touches the root. That is why the answer lives in a global `best`, not in the root's return value.

**Maximum path sum** is the same idea with node values instead of edge counts (a negative arm is dropped, counted as 0).

**Path sum** (does any root-to-leaf path add up to a target?) passes a value **down** instead. Each call receives `target - node.val` as the new target. A leaf whose value equals the remaining target means "yes".

**Cost.** One walk visits each node once: **O(n)** time and **O(h)** stack space for tree height h.

> "Each node gets its children's depths, records left + right as a candidate in a global best, and returns 1 + max(left, right), because a path can't fork. One O(n) postorder walk."
