A **B-tree** and a **B+ tree** are both short, wide, balanced trees of sorted keys, used for database indexes. Each node holds many keys and is sized to one **page**: the fixed-size block the database reads from disk in one go. They differ in **where the data lives**.

Why care: "B-tree vs B+ tree?" and "Why do databases use B+ trees, not binary trees?" are standard follow-ups to any indexing question.

**B-tree: data in every node.** Each key is stored once, together with its row (or a pointer to the row), whether the key sits in the root, a middle node or a leaf. A lookup for a key stored in the root can stop right there.

**B+ tree: data only in the leaves.** The inner nodes hold only **separator keys**, signposts that say "smaller keys go left, larger go right". Every key and its row sit in the **leaves**, and the leaves are **linked** to each other in key order.

```
B+ tree         [20 | 40]
              /     |     \
        [5 10] → [20 25 30] → [40 45 50]
```

**Why the B+ shape wins for databases.**

- **Range queries.** `WHERE id BETWEEN 10 AND 30` descends once to the leaf holding 10, then walks right along the leaf links until a key passes 30. In a B-tree, the keys of a range are spread over inner nodes and leaves, so the scan keeps climbing back up and down.
- **Shallower tree.** Inner nodes carry no row data, so far more keys fit in one page. More children per node (higher **fan-out**) means fewer levels, and each level is roughly one disk read.
- **Predictable cost.** Every lookup goes root to leaf, the same number of steps.

The B-tree's one advantage, stopping early at an inner node, rarely matters: almost all keys are in the leaves anyway.

**Why not a binary search tree?** A binary tree has only two children per node. For a million keys that is about 20 levels, so about 20 separate disk reads. A B+ tree holding a few hundred keys per node (illustrative) reaches a million keys in 3 levels.

> A B-tree stores data in every node; a B+ tree stores data only in linked leaves and uses inner nodes as signposts. That gives higher fan-out (a shallower tree, fewer disk reads), uniform lookups, and fast range scans along the leaves, which is why databases use B+ trees.
