A **B-tree index** keeps a column's values in a short, wide tree, so the database can find any value by walking from the top of the tree to the bottom, making one choice per level. It is the default kind of index in PostgreSQL and most other databases.

Why care: "how does an index speed up search?" is a standard interview question, and the answer is this walk.

**The shape.**
- A **node** is a box of keys (column values) in sorted order.
- The **root** is the single node at the top. Its keys split all values into ranges, one per child: in the lesson, values below 40 go left, 40 and above go right.
- The **leaves** are the bottom nodes. Together they hold **every** key in sorted order, each with a pointer to its row in the table. Neighbouring leaves are linked, left to right.

**Finding one row.** `WHERE id = 62`:

1. Root `[40]`: 62 is not below 40, so go right.
2. Next node `[55 | 70]`: 62 is between 55 and 70, so take the middle child.
3. Leaf `[55 | 62]`: 62 is here. Follow its pointer to the row.

Three nodes read, out of nine. Each level throws away most of the remaining values.

**Why so few steps.** In a real index a node holds hundreds of keys, not two. So each level multiplies the number of keys reachable by hundreds. Illustratively, three or four levels are enough for millions of rows, and the top levels are usually already in memory.

**Always balanced.** Every leaf sits at the same depth. When a node fills up during an insert, it splits in two and passes a key up to its parent. The tree grows evenly, so every lookup takes the same small number of steps.

**Ranges come free.** For `WHERE id BETWEEN 30 AND 60`, the database walks down once to the leaf where 30 would be, then moves right along the linked leaves until it passes 60. Because the leaves are in order, a B-tree also helps `<`, `>` and `ORDER BY` on that column.

> A B-tree index is a shallow, balanced tree of sorted keys. A lookup descends root to leaf, picking one child per level, so it takes a few steps even for millions of rows; ranges walk along the sorted, linked leaves.
