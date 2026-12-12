Given a tree's **preorder** and **inorder** traversals, you can rebuild the exact tree: preorder tells you the root, and inorder tells you which values go left and which go right.

Why care: "build a tree from preorder and inorder" and "serialise a tree" are classic interview questions, and both test whether you really understand the traversal orders.

**Two facts do all the work** (values must be unique):
- Preorder visits a node **before** its children, so its first value is the **root**.
- Inorder visits the left subtree, then the node, then the right subtree. So in inorder, values **before** the root form the left subtree and values **after** it form the right.

```
preorder: [3, 9, 20, 15, 7]
inorder:  [9, 3, 15, 20, 7]

root = 3
inorder splits: left [9]      right [15, 20, 7]
left has 1 value, so preorder splits: left [9]   right [20, 15, 7]
```

Each side is now the same problem, only smaller. Recurse: the left side is a single leaf 9. On the right, 20 is the root, 15 goes left and 7 goes right.

```python
def build(pre, ino):
    if not pre:
        return None
    root = Node(pre[0])
    k = ino.index(pre[0])              # left subtree has k values
    root.left = build(pre[1:k+1], ino[:k])
    root.right = build(pre[k+1:], ino[k+1:])
    return root
```

**Cost.** Searching inorder with `index` at every call is O(n) per node, up to **O(n²)**. Store each value's inorder position in a hash map first, and pass start and end positions instead of slicing: the build becomes **O(n)**.

One traversal alone is not enough: different trees can share the same preorder.

**Serialising** means turning a tree into text and back. Write the preorder, putting a marker such as `#` for every empty child:

```
3,9,#,#,20,15,#,#,7,#,#
```

To read it back, take tokens in the same order: a number makes a node, then build its left and right children; `#` means `None`. The markers show where each branch ends, so this one list is enough.

> "Preorder's first value is the root. Its position in inorder splits the rest into left and right subtrees, which also tells me how to slice preorder. Recurse on both halves; a hash map of inorder positions makes it O(n)."
