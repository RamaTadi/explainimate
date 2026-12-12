An **AVL tree** is a binary search tree (BST) that repairs itself after every insert and delete, using small local moves called **rotations**. A rotation lifts a child above its parent and keeps the BST order.

**The rule.** Each node has a **balance factor**: the height of its left subtree minus the height of its right subtree. AVL allows only **-1, 0 or +1** at every node. An insert or delete can push a node to -2 or +2.

**Straight imbalance: one rotation.** Insert 10, 20, 30. Node 10 has height 0 on its left and 2 on its right: balance factor -2, along a straight right-right line. A **left rotation** at 10 lifts 20 to the top, with 10 as its left child and 30 as its right.

```python
def rotate_left(x):
    y = x.right
    x.right = y.left       # y's left subtree moves to x
    y.left = x
    update_height(x)       # x is now below y
    update_height(y)
    return y               # new top of this part of the tree
```

In general, if A, B and C are whole subtrees, inorder reads A, x, B, y, C before and after the rotation. Only **B** changes parent, from y's left to x's right. Only a few links change, so a rotation is **O(1)**.

**Zig-zag imbalance: two rotations.** Insert 10, 30, 20 instead. The path from 10 goes right, then left. One rotation would only flip the zig-zag. So first **rotate right at 30**, which straightens it into 10, 20, 30, then rotate left at 10. This is a **double rotation**.

| extra height | fix |
|---|---|
| left-left | rotate right |
| right-right | rotate left |
| left-right | rotate left at the child, then right at the node |
| right-left | rotate right at the child, then left at the node |

**Cost.** Because every node stays within -1 to +1, the height stays about log n, so search, insert and delete stay **O(log n)**.

**AVL vs red-black.** AVL is stricter, so it is shallower with slightly faster lookups, but updates rotate more. Red-black trees use a looser rule and rotate less; many library ordered maps use them.

> "An AVL tree keeps every balance factor within plus or minus 1. A ±2 is fixed by rotations: one for a straight line, two for a zig-zag. Rotations keep inorder order, cost O(1), and keep the height O(log n)."
