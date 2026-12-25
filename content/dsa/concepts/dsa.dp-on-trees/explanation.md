**DP on trees** computes an answer for every node from its children's answers, in one **post-order** pass: children first, then the parent. Each node returns a summary of its subtree; the parent combines them.

Why care: tree problems asking for a best total under a rule are solved this way; "house robber on a tree" is the standard example.

**The problem.** Houses form a binary tree, each with some money. You cannot rob a house and its direct parent or child. What is the most you can take?

**Why one number per node is not enough.** The parent needs to know whether a child was robbed, because that decides whether the parent may be robbed. So every node returns **two** numbers:
- **take**: the best loot in its subtree if this node **is** robbed;
- **skip**: the best loot if it **is not**.

**The transitions.**
- If the node is robbed, its children cannot be: `take = val + left.skip + right.skip`.
- If it is skipped, each child is free to do either: `skip = max(left) + max(right)`, the better of each child's pair.

```python
def rob(root):
    def best(node):
        if node is None:
            return (0, 0)                       # (take, skip)
        lt, ls = best(node.left)
        rt, rs = best(node.right)
        take = node.val + ls + rs
        skip = max(lt, ls) + max(rt, rs)
        return (take, skip)
    return max(best(root))
```

**A trace.** Root 3 has children 4 and 5; node 4 has children 1 and 3; node 5 has one child, 1.
- Leaves return (1, 0), (3, 0) and (1, 0).
- Node 4: take = 4 + 0 + 0 = 4, skip = 1 + 3 = 4, so (4, 4).
- Node 5: take = 5 + 0 = 5, skip = 1, so (5, 1).
- Root: take = 3 + 4 + 1 = 8, skip = max(4, 4) + max(5, 1) = **9**.

The answer is 9: rob 4 and 5. Robbing every other level (3 + 1 + 3 + 1 = 8) loses.

**Cost.** Each node is visited once: O(n) time, plus O(h) recursion stack, where h is the tree's height.

> "I do a post-order traversal where each node returns (take, skip): take = val plus both children's skip, skip = the sum of each child's better value. The answer is the max at the root. O(n) time, O(h) stack."
