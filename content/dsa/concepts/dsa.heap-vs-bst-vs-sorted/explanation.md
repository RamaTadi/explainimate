A heap, a binary search tree and a sorted array can all hold the same values, but each is fast at different things. Pick the one whose fast operations match what your program does most.

Why care: "heap vs BST?" is a common follow-up once you have explained either one.

Take the values 2, 3, 4, 5, 6, 8, 9 stored three ways: a **min-heap** (each parent ≤ its children), a balanced **BST** (binary search tree: everything left of a node is smaller, everything right is larger) and a **sorted array**.

| operation | heap | balanced BST | sorted array |
|---|---|---|---|
| find min | O(1) | O(log n) | O(1) |
| find any value | O(n) | O(log n) | O(log n) |
| insert | O(log n) | O(log n) | O(n) |
| remove min | O(log n) | O(log n) | O(n) |
| all in order | O(n log n) | O(n) | O(n) |

**Find the value 6.** The BST goes 5 → 8 → 6, one path. Binary search on the array halves the range each step. The heap only promises that a parent is smaller than its children; 6 could be in either subtree, so it must **check every node**.

**Insert 7.** The heap appends it and sifts up; the BST follows one path to an empty spot. The sorted array must **shift** 8 and 9 right to make room.

**List everything in order.** The array already is sorted, and the BST gives order with an inorder walk (left, node, right). The heap is not sorted, so you must pop n times.

**Why the heap is still useful.** Being only partly ordered is what makes its min operations so cheap.

**Rules of thumb.**

- **Heap**: you only ever need the min or the max.
- **Balanced BST**: you need search, order and frequent updates together.
- **Sorted array**: the data rarely changes but is searched often.

BST costs assume the tree stays balanced; a lopsided BST degrades to O(n).

> "A heap gives O(1) min and O(log n) insert and remove, but O(n) search and no order. A balanced BST does search, insert, delete and min in O(log n) and iterates in order. A sorted array searches in O(log n) but inserts in O(n)."
