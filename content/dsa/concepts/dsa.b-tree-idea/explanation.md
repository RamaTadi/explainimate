A **B-tree** is a balanced search tree whose nodes are **wide**: each node holds many sorted keys and has many children. That makes the tree very shallow, so a lookup touches only a few nodes.

"Why do databases use B-trees instead of binary trees?" is a common question; the answer is about disks.

**The problem with binary trees on disk.** When data lives on disk, every node you visit is a separate **disk read**, far slower than reading memory. A disk also reads a whole **block** (a chunk of many bytes) per trip, whether you need one key or a hundred. A balanced binary search tree uses each read for just one key and offers only two ways down. With 11 keys it is 4 levels deep, so finding 35 costs 4 reads: 30 → 45 → 40 → 35.

**Wide nodes.** In a B-tree a node with k sorted keys has **k + 1 children**, and the keys split the range between them:

```text
              [20 | 40]
           /      |      \
   [5 10 15]  [25 30 35]  [45 50 60]
     < 20      20 … 40       > 40
```

To find 35, read the root: 20 < 35 < 40, so go to the middle child, read it, and find 35. That is **2 reads** instead of 4. Comparing keys inside a node is cheap; what costs is reading nodes.

**The gap grows with size.** A node is sized to fill one disk block, so real B-trees have hundreds of children per node. Illustrative numbers: with a million keys, a binary tree is about 20 levels deep, since 2^20 ≈ 1,000,000. A B-tree with 100 children per node needs only **3** levels, since 100 × 100 × 100 = 1,000,000.

**Staying balanced.** When an insert overfills a node, it **splits** in two and pushes its middle key up into the parent. The tree only grows taller at the root, so **every leaf stays at the same depth**.

**Where you meet them.** Database indexes and file systems. The common **B+ tree** variant keeps all values in the leaves and links the leaves in order, which makes range scans fast.

> "A B-tree is a balanced search tree with many sorted keys and children per node, so it is very shallow: a few levels for millions of keys. Each node is one disk block and disk reads are slow, so fewer levels means fewer reads."
