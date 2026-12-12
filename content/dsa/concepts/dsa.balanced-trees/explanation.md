A binary search tree (BST) is only fast when it is **short**. Every operation walks one path from the root, so it costs **O(h)**, where h is the tree's height, and the height depends on the order in which values arrive.

Why care: "why can a BST degrade to O(n)?" and "what is a self-balancing tree?" are standard follow-ups to any BST question.

**Same values, two orders.**

```
insert 1, 2, 3, 4, 5, 6, 7       insert 4, 2, 6, 1, 3, 5, 7

1                                       4
 \                                    /   \
  2                                  2     6
   \                                / \   / \
    3  ... down to 7               1   3 5   7

height 7 (a chain)               height 3 (bushy)
```

With sorted input, each new value is larger than everything so far, so it always goes right. The tree becomes a **chain**, which is really a linked list: searching for 7 takes 7 comparisons. The bushy tree needs 3, because each step skips about half of what is left.

Scale it up. With a million values in sorted order, a search may visit a million nodes. A balanced tree over a million values has a height of about 20, because doubling 20 times reaches about a million. That is the gap between **O(n)** and **O(log n)**.

**Self-balancing trees** keep the height about log n whatever order the data arrives in. After every insert or delete, they check a balance rule. If it is broken, they repair it with a few **rotations**: small local moves that relink a node and its child without breaking the BST ordering.

- **AVL tree**: at every node, the heights of the left and right subtrees differ by at most 1. A strict rule, so the tree is very shallow and lookups are fast, but updates rotate more often.
- **Red-black tree**: each node is coloured red or black under rules that keep any root-to-leaf path at most twice as long as any other. A looser rule, so it needs fewer repairs on insert and delete.

You rarely write one yourself: ordered maps and sets in standard libraries, such as Java's TreeMap, are usually red-black trees.

> "A BST costs O(h). Sorted inserts build a chain where h = n, so search becomes O(n). Self-balancing trees like AVL and red-black trees rotate after inserts and deletes to keep the height about log n, guaranteeing O(log n)."
