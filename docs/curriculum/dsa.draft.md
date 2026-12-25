# DSA curriculum draft (prefix `dsa`)

Note on "maps to existing": `content/dsa/` currently holds only `domain.json` (no concept folders, no published DSA IDs). So nothing is bundled yet and nothing needs splitting. Where a row reuses an ID that `docs/CONCEPT_PRIORITIES.md` had planned (Tier 1 list), the cell says "planned: <id>" so the reviewer sees continuity; all others are new. Question seeds are tagged F (fresher), M (mid), S (senior). LeetCode problem names appear only as seed material, never as concepts.

## Audience & scope
- Serves a complete beginner who has written a little code in one language (language-neutral pseudocode and Python-flavoured steps) and must climb to a fresher / 1-4 yr interview: arrays through DP, graphs and heaps.
- Every data structure and every reusable pattern is its own atomic concept; one idea, ~400 words, one ~1-2 min animation stepping a small concrete input (about 6-10 states).
- Excluded on purpose: balanced-tree implementations (AVL/red-black/B-tree), segment/Fenwick trees, max-flow, suffix structures, string-matching algorithms (KMP etc.), bitmask/interval DP, computational geometry, game theory, sorting-algorithm zoos, individual LeetCode problems as concepts.
- Dominant levels: Basic and Intermediate carry "difference between X and Y" and "how does X work" questions; senior trade-off questions only on Advanced concepts.

## Learning path
- M1 Complexity: reason about cost before writing code.
- M2 Arrays & strings: contiguous memory, indexing, in-place work.
- M3 Hashing: constant-time lookup and counting.
- M4 Linked lists: pointers, node surgery, fast/slow.
- M5 Stacks & queues: LIFO/FIFO and the patterns built on them.
- M6 Recursion: self-reference, the call stack, recursion trees.
- M7 Searching & sorting: binary search family and the classic sorts.
- M8 Array & string patterns: two pointers, sliding window, prefix sums, intervals.
- M9 Trees: terminology, traversals, BST, tries.
- M10 Heaps: priority queues and top-K style problems.
- M11 Graphs: representations, BFS/DFS, ordering, shortest paths, union-find.
- M12 Backtracking: systematic search with pruning.
- M13 Greedy: locally best choices and when they are safe.
- M14 Dynamic programming: overlapping subproblems to tables.
- M15 Putting it together: design-a-structure and choosing a pattern.

## Concepts

### M1 Complexity
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.what-is-algorithm | Data structure vs algorithm | B | — | no | What is the difference between a data structure and an algorithm? (F) | — |
| dsa.big-o-analysis | Big-O: counting steps as input grows | B | dsa.what-is-algorithm | yes | What does O(n) mean? (F); Why do we ignore constants in Big-O? (F) | planned: dsa.big-o-analysis |
| dsa.common-growth-rates | O(1), O(log n), O(n), O(n log n), O(n^2) side by side | B | dsa.big-o-analysis | yes | Order these complexities from fastest to slowest (F); Give an example of O(log n) and O(n^2) (F) | — |
| dsa.analyzing-loops | Reading complexity off loops and nested loops | B | dsa.common-growth-rates | yes | What is the time complexity of two nested loops? (F); Two sequential loops vs nested: what changes? (F) | — |
| dsa.space-complexity | Space complexity and auxiliary space | B | dsa.big-o-analysis | no | What is space complexity? (F); Does recursion use extra space? (M) | — |
| dsa.best-avg-worst-case | Best, average and worst case | B | dsa.big-o-analysis | no | Difference between best, average and worst case? (F); Worst case of linear search? (F) | — |
| dsa.big-o-vs-theta-omega | Big-O vs Big-Theta vs Big-Omega | I | dsa.best-avg-worst-case | no | Difference between O, Theta and Omega? (M) | — |
| dsa.amortized-analysis | Amortized cost (why dynamic array append is O(1)) | I | dsa.dynamic-array | yes | Why is append to a dynamic array O(1) amortized? (M); Amortized vs average case? (M) | — |
| dsa.recurrence-and-recursion-cost | Cost of recursive functions (recurrences, intuitive) | I | dsa.recursion-tree, dsa.big-o-analysis | yes | Time complexity of recursive Fibonacci? (F); Why is merge sort O(n log n)? (M) | — |

### M2 Arrays & strings
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.array-basics | Arrays: contiguous memory and O(1) indexing | B | dsa.big-o-analysis | yes | Why is array access O(1)? (F); Cost of insert at the start vs the end? (F) | — |
| dsa.array-traversal-and-in-place | Traversal and in-place updates | B | dsa.array-basics | yes | What does "in place" mean? (F); Reverse an array in place (F) | — |
| dsa.dynamic-array | Dynamic arrays: resizing by doubling | B | dsa.array-basics | yes | How does a dynamic array grow? (F); Array vs list in Python/Java? (F) | — |
| dsa.insert-delete-shifting | Insert/delete in the middle and shifting cost | B | dsa.array-basics | yes | Why is deleting from the middle of an array O(n)? (F) | — |
| dsa.matrix-traversal | 2D arrays: row/column and diagonal traversal | B | dsa.array-basics | yes | Print a matrix in spiral order (M); Rotate a matrix 90 degrees (M) | — |
| dsa.string-basics | Strings: characters, indexing, immutability | B | dsa.array-basics | no | Why are strings immutable in Java/Python? (F); Cost of concatenating in a loop? (M) | — |
| dsa.string-building | Building strings efficiently (join/builder) | I | dsa.string-basics, dsa.amortized-analysis | yes | Why is s += c in a loop O(n^2)? (M); StringBuilder vs String? (F) | — |
| dsa.char-codes-and-frequency-array | Characters as numbers: a 26-slot count array | B | dsa.array-basics | yes | How do you check if two strings are anagrams? (F) | — |
| dsa.sorting-then-scanning | "Sort first, then scan" as a technique | I | dsa.sort-builtin-and-comparators | yes | Find duplicates without extra space (F); Check if two arrays have the same elements (F) | — |

### M3 Hashing
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.hash-function | Hash functions: key to bucket index | B | dsa.array-basics | yes | What is a hash function? (F); What makes a good hash function? (F) | — |
| dsa.hash-map | Hash map: how get/put achieve O(1) | B | dsa.hash-function | yes | How does a HashMap work internally? (F); Time complexity of get/put? (F) | — |
| dsa.hash-collisions | Collisions: chaining vs open addressing | I | dsa.hash-map | yes | What is a collision and how is it handled? (F); Chaining vs open addressing? (M) | — |
| dsa.load-factor-and-rehash | Load factor and resizing | I | dsa.hash-collisions | yes | What is load factor? (M); Why does a hash map resize? (M) | — |
| dsa.hash-set | Hash set: membership and de-duplication | B | dsa.hash-map | yes | Difference between a set and a list? (F); Remove duplicates from an array (F) | — |
| dsa.frequency-counting | Frequency counting with a map | B | dsa.hash-map | yes | Find the first non-repeating character (F); Are two strings anagrams? (F) | — |
| dsa.hash-map-patterns | Complement lookup (the Two Sum idea) | B | dsa.hash-map | yes | Two Sum in O(n)? (F); Why is a map faster than nested loops here? (F) | planned: dsa.hash-map-patterns |
| dsa.group-by-key | Grouping by a canonical key | I | dsa.hash-map | yes | Group anagrams (M); Group words by sorted letters (F) | — |
| dsa.hash-map-vs-array-vs-tree | Hash map vs array vs balanced tree map | I | dsa.hash-map, dsa.bst | no | When use a hash map instead of an array? (F); HashMap vs TreeMap? (M) | — |
| dsa.hash-worst-case | Why hash maps can degrade to O(n) | A | dsa.hash-collisions | no | When is a hash map lookup O(n)? (M); Why must keys be hashable/immutable? (M) | — |

### M4 Linked lists
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.linked-list-basics | Singly linked list: nodes and pointers | B | dsa.array-basics | yes | What is a linked list? (F); Array vs linked list? (F) | — |
| dsa.linked-list-traversal | Traversing and searching a list | B | dsa.linked-list-basics | yes | Find the length of a linked list (F); Get the nth node (F) | — |
| dsa.linked-list-insert-delete | Insert and delete nodes (pointer rewiring) | B | dsa.linked-list-traversal | yes | Delete a node given only the node (M); Insert at head vs tail cost? (F) | — |
| dsa.dummy-node | The dummy/sentinel head trick | I | dsa.linked-list-insert-delete | yes | Why use a dummy node? (M); Remove all nodes with value X (F) | — |
| dsa.linked-list-reverse | Reversing a linked list | B | dsa.linked-list-insert-delete | yes | Reverse a linked list iteratively (F); Reverse it recursively (M) | — |
| dsa.fast-slow-pointers | Fast and slow pointers: middle and cycle | I | dsa.linked-list-traversal | yes | Find the middle of a list (F); Detect a cycle (F); Find where the cycle starts (M) | planned: dsa.fast-slow-pointers |
| dsa.merge-sorted-lists | Merging two sorted lists | I | dsa.dummy-node | yes | Merge two sorted linked lists (F) | — |
| dsa.doubly-linked-list | Doubly linked list | I | dsa.linked-list-insert-delete | yes | Singly vs doubly linked list? (F); Why does LRU use a doubly linked list? (M) | — |
| dsa.linked-list-techniques | Remove nth from end, palindrome list (two-pass vs gap pointer) | I | dsa.fast-slow-pointers, dsa.linked-list-reverse | yes | Remove the nth node from the end (M); Is a linked list a palindrome? (M) | planned: dsa.linked-list-techniques |
| dsa.array-vs-linked-list | Array vs linked list trade-offs | B | dsa.linked-list-basics, dsa.dynamic-array | no | When prefer a linked list over an array? (F); Why are arrays more cache friendly? (M) | — |

### M5 Stacks & queues
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.stack | Stack: LIFO, push/pop/peek | B | dsa.dynamic-array | yes | What is a stack? Real examples? (F); Difference between stack and queue? (F) | planned: dsa.stack |
| dsa.queue | Queue: FIFO, enqueue/dequeue | B | dsa.linked-list-basics | yes | What is a queue? (F); Implement a queue with an array (F) | — |
| dsa.deque | Deque (double-ended queue) | I | dsa.queue | yes | What is a deque and when is it used? (F) | — |
| dsa.circular-queue | Circular buffer queue | I | dsa.queue | yes | How does a circular queue avoid wasted space? (F) | — |
| dsa.stack-matching | Matching brackets with a stack | B | dsa.stack | yes | Valid parentheses (F); Why a stack for nested structure? (F) | — |
| dsa.stack-expression-evaluation | Postfix evaluation and infix-to-postfix | I | dsa.stack | yes | Evaluate a postfix expression (F); Why use postfix notation? (M) | — |
| dsa.monotonic-stack | Monotonic stack: next greater element | I | dsa.stack | yes | Next greater element (M); Daily temperatures (M); Largest rectangle in histogram (S) | planned: dsa.monotonic-stack |
| dsa.queue-via-stacks | Queue from two stacks, and stack from queues | I | dsa.stack, dsa.queue, dsa.amortized-analysis | yes | Implement a queue using two stacks (F) | — |
| dsa.min-stack | Stack that returns the minimum in O(1) | I | dsa.stack | yes | Design a min stack (M) | — |
| dsa.stack-vs-queue-usage | Where stacks and queues appear (undo, BFS, call stack) | B | dsa.stack, dsa.queue | no | Which structure for undo? BFS? DFS? (F) | — |

### M6 Recursion
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.recursion | Recursion: base case and recursive case | B | dsa.stack | yes | What is recursion? (F); What happens without a base case? (F) | planned: dsa.recursion |
| dsa.call-stack | The call stack and stack overflow | B | dsa.recursion | yes | What is a stack overflow? (F); How does the computer track recursive calls? (F) | — |
| dsa.recursion-tree | Recursion tree: seeing repeated work | B | dsa.recursion | yes | Draw the call tree for fib(5) (F); Why is naive Fibonacci slow? (F) | — |
| dsa.recursion-vs-iteration | Recursion vs iteration | B | dsa.recursion | no | Recursion vs loop: trade-offs? (F); Convert recursion to iteration with a stack (M) | — |
| dsa.divide-and-conquer | Divide and conquer | I | dsa.recursion-tree | yes | What is divide and conquer? (F); Examples besides merge sort? (M) | — |
| dsa.recursion-on-structures | Recursion on lists/arrays/strings (sum, reverse, power) | B | dsa.recursion | yes | Sum a list recursively (F); Compute power fast (x^n) (M) | — |
| dsa.tail-recursion | Tail recursion (idea only) | A | dsa.call-stack | no | What is tail recursion? (M) | — |

### M7 Searching & sorting
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.linear-search | Linear search | B | dsa.array-traversal-and-in-place | yes | Linear vs binary search? (F) | — |
| dsa.binary-search | Binary search: halve the range | B | dsa.linear-search, dsa.common-growth-rates | yes | How does binary search work? (F); Why must the array be sorted? (F) | planned: dsa.binary-search |
| dsa.binary-search-boundaries | First/last occurrence, lower/upper bound | I | dsa.binary-search | yes | Find first and last position of a value (M); Why does mid = (lo+hi)/2 risk overflow? (M) | — |
| dsa.binary-search-rotated | Searching a rotated sorted array | I | dsa.binary-search-boundaries | yes | Search in a rotated sorted array (M); Find the minimum in a rotated array (M) | — |
| dsa.binary-search-on-answer | Binary search on the answer | I | dsa.binary-search-boundaries | yes | Square root via binary search (F); Minimum capacity to ship in D days (M); Koko eating bananas (M) | planned: dsa.binary-search-on-answer |
| dsa.bubble-sort | Bubble sort | B | dsa.array-traversal-and-in-place | yes | How does bubble sort work? Complexity? (F) | — |
| dsa.selection-sort | Selection sort | B | dsa.array-traversal-and-in-place | yes | Selection sort vs bubble sort? (F) | — |
| dsa.insertion-sort | Insertion sort | B | dsa.array-traversal-and-in-place | yes | When is insertion sort good? (F) | — |
| dsa.merge-sort | Merge sort | I | dsa.divide-and-conquer | yes | How does merge sort work? Complexity? (F); Why O(n) extra space? (M) | — |
| dsa.quick-sort | Quick sort and partitioning | I | dsa.divide-and-conquer | yes | How does quick sort work? (F); Worst case of quick sort and how to avoid it? (M) | — |
| dsa.sorting-comparison | Comparing sorts: stability, in-place, complexity | I | dsa.merge-sort, dsa.quick-sort, dsa.insertion-sort | no | Merge sort vs quick sort? (F); What is a stable sort? (F); Which sort for nearly sorted data? (M) | — |
| dsa.sort-builtin-and-comparators | Built-in sort and custom comparators | B | dsa.sorting-comparison | no | How do you sort by two keys? (F); What algorithm does the library sort use? (M) | — |
| dsa.counting-sort | Counting sort (non-comparison sorting) | I | dsa.char-codes-and-frequency-array | yes | Can you sort faster than O(n log n)? (M) | — |
| dsa.quickselect | Quickselect: kth smallest without full sort | A | dsa.quick-sort | yes | Kth largest element: heap vs quickselect? (M) | — |
| dsa.sort-lower-bound | Why comparison sorts cannot beat n log n | A | dsa.sorting-comparison | no | Why is O(n log n) the limit for comparison sorting? (S) | — |

### M8 Array & string patterns
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.two-pointers | Two pointers from both ends | B | dsa.array-traversal-and-in-place | yes | Is a string a palindrome? (F); Two sum on a sorted array (F); Container with most water (M) | planned: dsa.two-pointers |
| dsa.read-write-pointers | Same-direction pointers: compacting in place | B | dsa.two-pointers | yes | Remove duplicates from a sorted array (F); Move zeroes to the end (F) | — |
| dsa.three-sum-pattern | Fix one, two-pointer the rest (3Sum) | I | dsa.two-pointers, dsa.sorting-then-scanning | yes | 3Sum without duplicate triplets (M) | — |
| dsa.dutch-flag-partition | Partitioning in one pass (Dutch national flag) | I | dsa.read-write-pointers | yes | Sort 0s, 1s and 2s in one pass (M) | — |
| dsa.sliding-window-fixed | Fixed-size sliding window | B | dsa.array-traversal-and-in-place | yes | Max sum of k consecutive elements (F); Why is it O(n) not O(nk)? (F) | — |
| dsa.sliding-window | Variable-size window: expand and shrink | I | dsa.sliding-window-fixed, dsa.hash-set | yes | Longest substring without repeats (M); Smallest subarray with sum >= S (M) | planned: dsa.sliding-window |
| dsa.prefix-sums | Prefix sums and range queries | I | dsa.array-traversal-and-in-place | yes | Range sum query (F); Subarray sum equals K (M) | planned: dsa.prefix-sums |
| dsa.kadane | Maximum subarray (Kadane) | I | dsa.array-traversal-and-in-place | yes | Maximum subarray sum (F) | — |
| dsa.intervals | Merging and overlapping intervals | I | dsa.sorting-then-scanning | yes | Merge overlapping intervals (M); Can a person attend all meetings? (F) | planned: dsa.intervals |
| dsa.bit-manipulation-basics | Bitwise operators and common tricks (XOR, mask) | I | dsa.big-o-analysis | yes | Find the single non-duplicated number (M); Check if a number is a power of two (F); Count set bits (M) | — |
| dsa.difference-array | Difference array for range updates | A | dsa.prefix-sums | yes | Apply many range increments efficiently (S) | — |
| dsa.pattern-recognition | Picking a pattern from the problem's shape | I | dsa.two-pointers, dsa.sliding-window, dsa.binary-search | no | Sorted array and pair target: which technique? (F); Contiguous subarray: which technique? (M) | — |

### M9 Trees
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.tree-terminology | Trees: root, leaf, height, depth, level | B | dsa.linked-list-basics | yes | Define root, leaf, height, depth (F); Tree vs graph? (F) | — |
| dsa.binary-tree | Binary tree and node structure | B | dsa.tree-terminology | yes | What is a binary tree? (F); Full vs complete vs perfect binary tree? (F) | — |
| dsa.tree-dfs | Preorder, inorder, postorder traversal | B | dsa.binary-tree, dsa.recursion | yes | Name the three DFS traversals (F); Inorder traversal iteratively (M) | planned: dsa.tree-dfs |
| dsa.tree-bfs | Level-order traversal (BFS on a tree) | B | dsa.binary-tree, dsa.queue | yes | Level order traversal (F); Right side view of a tree (M) | planned: dsa.tree-bfs |
| dsa.tree-recursion-patterns | Height, size, symmetric, same-tree (return-value recursion) | I | dsa.tree-dfs | yes | Maximum depth of a binary tree (F); Check if two trees are identical (F) | — |
| dsa.tree-path-problems | Path sums and diameter (pass values up) | I | dsa.tree-recursion-patterns | yes | Diameter of a binary tree (M); Path sum (F) | — |
| dsa.bst | Binary search tree: ordering property, search, insert | B | dsa.binary-tree, dsa.binary-search | yes | What is a BST? (F); Search and insert complexity? (F) | planned: dsa.bst |
| dsa.bst-delete | BST deletion (three cases) | I | dsa.bst | yes | How do you delete a node in a BST? (M) | — |
| dsa.bst-validate-and-inorder | BST inorder is sorted; validating a BST | I | dsa.bst, dsa.tree-dfs | yes | Validate a BST (M); Kth smallest in a BST (M) | — |
| dsa.balanced-trees | Why balance matters (AVL/red-black idea, no code) | I | dsa.bst | yes | Why can a BST degrade to O(n)? (F); What is a self-balancing tree? (M) | — |
| dsa.lowest-common-ancestor | Lowest common ancestor | I | dsa.tree-recursion-patterns, dsa.bst | yes | LCA of two nodes in a BST (M); in a binary tree (M) | — |
| dsa.tree-construction | Building a tree from traversals; serialising | A | dsa.tree-dfs | yes | Build a tree from preorder and inorder (M) | — |
| dsa.trie | Trie (prefix tree) | I | dsa.tree-terminology, dsa.hash-map | yes | What is a trie and where is it used? (F); Trie vs hash map for prefix search? (M) | — |

### M10 Heaps
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.priority-queue | Priority queue: the interface | B | dsa.queue | no | What is a priority queue? (F); Queue vs priority queue? (F) | — |
| dsa.heap | Heap: complete tree stored in an array | I | dsa.binary-tree, dsa.array-basics, dsa.priority-queue | yes | What is a heap? Min vs max heap? (F); How is a heap stored in an array? (F) | — |
| dsa.heap-sift | Insert and extract: sift up and sift down | I | dsa.heap | yes | Complexity of heap insert and extract? (F) | — |
| dsa.heapify | Building a heap in O(n) and heap sort | I | dsa.heap-sift | yes | Why is building a heap O(n)? (S); How does heap sort work? (M) | — |
| dsa.heap-top-k | Top-K with a heap of size K | I | dsa.heap-sift | yes | Kth largest element (M); Top K frequent elements (M); Why a min-heap for the K largest? (M) | planned: dsa.heap-top-k |
| dsa.two-heaps-median | Two heaps: running median | A | dsa.heap-top-k | yes | Find median from a data stream (S) | — |
| dsa.k-way-merge | Merging K sorted lists with a heap | I | dsa.heap-top-k, dsa.merge-sorted-lists | yes | Merge K sorted lists (M) | — |
| dsa.heap-vs-bst-vs-sorted | Heap vs BST vs sorted array | I | dsa.heap, dsa.bst | no | Heap vs BST? (M) | — |

### M11 Graphs
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.graph-terminology | Graph terms: vertex, edge, directed, weighted | B | dsa.tree-terminology | yes | Tree vs graph? (F); Directed vs undirected? (F) | — |
| dsa.graph-representations | Adjacency list vs adjacency matrix | B | dsa.graph-terminology, dsa.hash-map | yes | Adjacency list vs matrix: when each? (F); Space complexity of each? (F) | — |
| dsa.graph-bfs | BFS: level by level, shortest path (unweighted) | B | dsa.graph-representations, dsa.queue, dsa.tree-bfs | yes | How does BFS work? (F); Why does BFS find the shortest path? (M) | planned: dsa.graph-bfs |
| dsa.graph-dfs | DFS: go deep, then backtrack | B | dsa.graph-representations, dsa.recursion | yes | BFS vs DFS? (F); When use DFS? (F) | planned: dsa.graph-dfs |
| dsa.visited-set | Visited sets and avoiding infinite loops | B | dsa.graph-bfs | no | Why do graph traversals need a visited set? (F) | — |
| dsa.grid-as-graph | Grids as graphs (flood fill, islands) | I | dsa.graph-bfs, dsa.graph-dfs, dsa.matrix-traversal | yes | Number of islands (M); Flood fill (F) | — |
| dsa.connected-components | Connected components | I | dsa.graph-dfs | yes | Count connected components (M) | — |
| dsa.cycle-detection | Cycle detection (undirected and directed) | I | dsa.graph-dfs | yes | Detect a cycle in a graph (M); Cycle in a directed graph needs what extra state? (M) | — |
| dsa.topological-sort | Topological sort (Kahn's algorithm and DFS) | I | dsa.graph-bfs, dsa.cycle-detection | yes | What is topological sort? (F); Course schedule (M) | planned: dsa.topological-sort |
| dsa.bipartite-check | Bipartite check by two-colouring | A | dsa.graph-bfs | yes | Is a graph bipartite? (M) | — |
| dsa.dijkstra | Dijkstra's shortest path | I | dsa.graph-bfs, dsa.heap-sift | yes | How does Dijkstra work? (M); Why does it fail with negative weights? (M) | — |
| dsa.bellman-ford | Bellman-Ford and negative edges | A | dsa.dijkstra | yes | Dijkstra vs Bellman-Ford? (M) | — |
| dsa.union-find | Union-find (disjoint set) | I | dsa.array-basics, dsa.connected-components | yes | What is union-find? (M); Are two nodes connected? (M) | — |
| dsa.union-find-optimizations | Path compression and union by rank | A | dsa.union-find | yes | Why is union-find nearly O(1)? (S) | — |
| dsa.minimum-spanning-tree | Minimum spanning tree (Kruskal and Prim) | A | dsa.union-find, dsa.heap-sift | yes | What is an MST? (M); Kruskal vs Prim? (M) | — |
| dsa.shortest-path-chooser | Which shortest-path algorithm when | A | dsa.dijkstra, dsa.bellman-ford | no | BFS vs Dijkstra? (M) | — |

### M12 Backtracking
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.backtracking | Backtracking: choose, explore, un-choose | I | dsa.recursion-tree, dsa.recursion-on-structures | yes | What is backtracking? (F); Backtracking vs brute force? (M) | planned: dsa.backtracking |
| dsa.subsets-and-combinations | Generating subsets and combinations | I | dsa.backtracking | yes | Generate all subsets (M); Combination sum (M) | — |
| dsa.permutations | Generating permutations | I | dsa.backtracking | yes | Generate all permutations (M); How many are there for n items? (F) | — |
| dsa.pruning | Pruning the search tree | I | dsa.backtracking | yes | How can you speed up backtracking? (M); N-Queens (S) | — |
| dsa.duplicates-in-backtracking | Handling duplicates (sort and skip) | A | dsa.subsets-and-combinations | yes | Subsets II with duplicate values (M) | — |

### M13 Greedy
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.greedy | Greedy: take the best now | I | dsa.sorting-then-scanning | yes | What is a greedy algorithm? (F); Greedy vs DP? (M) | — |
| dsa.activity-selection | Interval scheduling by earliest finish | I | dsa.greedy, dsa.intervals | yes | Maximum non-overlapping meetings (M); Minimum meeting rooms (M) | — |
| dsa.greedy-failure-cases | When greedy fails (coin change counterexample) | I | dsa.greedy | no | Does greedy always work for coin change? (F) | — |
| dsa.jump-game-greedy | Reachability greedy (jump game, gas station) | A | dsa.greedy | yes | Jump game (M) | — |

### M14 Dynamic programming
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.dp-overlapping-subproblems | Overlapping subproblems and optimal substructure | I | dsa.recursion-tree | yes | When is DP applicable? (F); DP vs divide and conquer? (M) | — |
| dsa.memoization | Memoization: top-down with a cache | I | dsa.dp-overlapping-subproblems, dsa.hash-map | yes | What is memoization? (F); Memoization vs tabulation? (F) | — |
| dsa.tabulation | Tabulation: bottom-up table filling | I | dsa.memoization | yes | How do you convert a memoised solution to a table? (M) | — |
| dsa.dp-fundamentals | Defining state and transition (1D DP: stairs, house robber) | I | dsa.tabulation | yes | Climbing stairs (F); House robber (M); How do you define the DP state? (M) | planned: dsa.dp-fundamentals |
| dsa.dp-space-optimization | Rolling variables instead of full tables | I | dsa.dp-fundamentals | yes | How reduce DP space from O(n) to O(1)? (M) | — |
| dsa.dp-grid | Grid DP (unique paths, min path sum) | I | dsa.dp-fundamentals, dsa.matrix-traversal | yes | Unique paths in a grid (M) | — |
| dsa.dp-knapsack | 0/1 knapsack | I | dsa.dp-fundamentals | yes | 0/1 knapsack idea (M); Partition equal subset sum (M) | planned: dsa.dp-knapsack |
| dsa.dp-coin-change | Unbounded choices: coin change | I | dsa.dp-knapsack, dsa.greedy-failure-cases | yes | Minimum coins for an amount (M); Number of ways to make change (M) | — |
| dsa.dp-lis | Longest increasing subsequence | I | dsa.dp-fundamentals | yes | LIS in O(n^2) (M); O(n log n) idea (S) | — |
| dsa.dp-two-sequences | Two-sequence DP: LCS and edit distance | I | dsa.dp-grid | yes | Longest common subsequence (M); Edit distance (M) | planned: dsa.dp-two-sequences |
| dsa.dp-string-partition | Word break and palindrome DP | A | dsa.dp-fundamentals | yes | Word break (M) | — |
| dsa.dp-vs-greedy-vs-backtracking | Choosing between DP, greedy and backtracking | I | dsa.dp-fundamentals, dsa.greedy, dsa.backtracking | no | Greedy vs DP vs backtracking? (M) | — |

### M15 Putting it together
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.lru-cache | LRU cache: hash map plus doubly linked list | I | dsa.hash-map, dsa.doubly-linked-list | yes | Design an LRU cache (M); Why both a map and a list? (M) | planned: dsa.lru-cache |
| dsa.design-hashmap-set | Implementing a hash map yourself | I | dsa.hash-collisions | yes | Implement a HashMap (M) | — |
| dsa.complexity-of-builtins | Complexity cheat-sheet of built-in structures | B | dsa.hash-map, dsa.dynamic-array, dsa.heap | no | Cost of list.insert(0, x)? (F); Cost of `in` on a list vs set? (F) | — |
| dsa.interview-approach | How to tackle an unseen problem (brute force to optimal) | B | dsa.big-o-analysis | no | How do you approach a new problem? (F) | — |
| dsa.fenwick-segment-intro | Range query structures (idea only) | A | dsa.prefix-sums, dsa.binary-tree | yes | When is prefix sum not enough? (S) | — |

## Cut list
- Balanced-tree internals (AVL rotations, red-black, B-tree, splay, treap, skip list): fresher interviews ask what and why (covered by `dsa.balanced-trees`), not implementation.
- Segment tree / Fenwick: kept only as one idea-level A concept; full lessons rarely asked at 1-4 yrs.
- KMP, Rabin-Karp, Z-function, Manacher, suffix arrays, Aho-Corasick: niche for target level.
- Bitmask DP, interval DP, digit DP, DP on trees: senior/competitive only.
- Max-flow, bridges/articulation points, Eulerian paths, strongly connected components (Tarjan/Kosaraju), A*: rarely asked below senior.
- Sorting-algorithm zoo (shell, radix, bucket, tim, cocktail): only bubble/selection/insertion/merge/quick/heap/counting; radix/bucket are a single-sentence mention in counting sort.
- Cyclic sort, Morris traversal, Floyd-Warshall, Hungarian, Kosaraju: pattern-collector material, not core.
- Individual problems (Two Sum, Valid Parentheses, Min Stack, LRU variants, Insert-Delete-GetRandom, Time-Based KV Store, Word Ladder): question seeds, not concepts.
- Separate array/string "language API" lessons (slicing, regex): belong to the Python domain.
- "Time complexity of every language library call": folded into one `complexity-of-builtins` table.
- Graph modelling as its own lesson (demoted earlier): covered by `dsa.grid-as-graph` and `dsa.graph-representations`.
- Computational geometry, game theory, math (primes sieve, gcd): fresher puzzle territory; propose a later optional "math tricks" module if the owner wants it.

## Counts
- Total concepts: 145 (above the 80-140 target; DSA is naturally granular because every structure and pattern is atomic. Trim candidates are the A-level rows and the flip-to-no list below.)
- Level B: 54 · Level I: 75 · Level A: 16
- anim yes: 122 (about 84%) -- above the 40-60% guideline because DSA is inherently state-over-time (pointers, windows, tables, traversals); 23 are definition/comparison lessons marked no. Candidates to flip to no or cut if the reviewer wants fewer: `dsa.dp-space-optimization`, `dsa.difference-array`, `dsa.fenwick-segment-intro`, `dsa.tree-construction`, `dsa.bipartite-check`, `dsa.dp-string-partition`, `dsa.jump-game-greedy`, `dsa.linear-search`, `dsa.selection-sort`.

## Questions-only items
| slug (dsa.q.*) | question |
|---|---|
| array-vs-linked-list-diff | What is the difference between an array and a linked list? |
| stack-vs-queue-diff | What is the difference between a stack and a queue? |
| bfs-vs-dfs-diff | What is the difference between BFS and DFS, and when use each? |
| tree-vs-graph-diff | What is the difference between a tree and a graph? |
| binary-tree-vs-bst-diff | What is the difference between a binary tree and a binary search tree? |
| heap-vs-bst-diff | What is the difference between a heap and a BST? |
| hashmap-vs-hashset-diff | What is the difference between a hash map and a hash set? |
| hashmap-vs-treemap-diff | HashMap vs TreeMap: ordering and complexity? |
| linear-vs-binary-search-diff | Linear search vs binary search: when is each used? |
| merge-vs-quick-sort-diff | Merge sort vs quick sort: which is better and when? |
| stable-sort-meaning | What is a stable sort, and why does it matter? |
| memoization-vs-tabulation-diff | Memoization vs tabulation? |
| greedy-vs-dp-diff | Greedy vs dynamic programming? |
| recursion-vs-iteration-diff | Recursion vs iteration: pros and cons? |
| adjacency-list-vs-matrix-diff | Adjacency list vs adjacency matrix? |
| dijkstra-vs-bfs-diff | When use BFS and when Dijkstra? |
| min-heap-vs-max-heap-diff | Min heap vs max heap? |
| complete-vs-full-vs-perfect-tree | Full vs complete vs perfect binary tree? |
| inplace-algorithm-meaning | What does "in place" mean, and is it the same as O(1) space? |
| why-hashmap-o1 | Why is a hash map lookup O(1) on average but O(n) worst case? |
| singly-vs-doubly-linked-list-diff | Singly vs doubly linked list? |
| stack-overflow-meaning | What causes a stack overflow in recursion? |
| set-vs-list-lookup | Why is `x in set` faster than `x in list`? |
| insert-delete-getrandom | Design a structure with O(1) insert, delete and getRandom. |
| time-based-kv-store | Design a time-based key-value store (hash map plus binary search). |
| sorted-array-search-which-algo | Given a sorted array, which search algorithm do you use and why? |
| kadane-variants | Maximum subarray and its variants (max product, circular). |
