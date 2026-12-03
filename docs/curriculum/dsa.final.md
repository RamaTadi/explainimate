# DSA curriculum FINAL (prefix `dsa`)

## Audience & scope
- Serves a complete beginner who has written a little code (language-neutral pseudocode, Python-flavoured steps) and must climb to a fresher / 1-4 year interview: complexity, arrays through trees, heaps, graphs, backtracking, greedy and DP.
- Every data structure and reusable pattern is its own atomic concept: ~400 words, one ~1-2 minute animation stepping a small concrete input. Individual LeetCode problems are question seeds, never concepts.
- Excluded on purpose: balanced-tree implementations, segment/Fenwick trees, max-flow, suffix structures, string matching (KMP etc.), bitmask/interval DP, computational geometry, sorting zoos, tail recursion, Bellman-Ford, quickselect. No DSA content exists yet, so no ID mapping is needed.
- Basic and Intermediate rows carry "difference between X and Y" and "how does X work" questions; senior trade-off questions only on the few Advanced rows.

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
| dsa.big-o-analysis | Big-O: counting steps as input grows | B | — | yes | What does O(n) mean? (F); Why do we ignore constants in Big-O? (F) | planned: dsa.big-o-analysis |
| dsa.common-growth-rates | O(1), O(log n), O(n), O(n log n), O(n^2) side by side | B | dsa.big-o-analysis | yes | Order these complexities from fastest to slowest (F); Give an example of O(log n) and O(n^2) (F) | — |
| dsa.analyzing-loops | Reading complexity off loops and nested loops | B | dsa.common-growth-rates | no | What is the time complexity of two nested loops? (F); Two sequential loops vs nested: what changes? (F) | — |
| dsa.space-complexity | Space complexity and auxiliary space | B | dsa.big-o-analysis | no | What is space complexity? (F); Does recursion use extra space? (M) | — |
| dsa.best-avg-worst-case | Best, average and worst case; Big-O vs Theta vs Omega | B | dsa.big-o-analysis | no | Difference between best, average and worst case? (F); Worst case of linear search? (F) | — |

### M2 Arrays & strings
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.array-basics | Arrays: contiguous memory, O(1) indexing, insert/delete shifting | B | dsa.big-o-analysis | yes | Why is array access O(1)? (F); Cost of insert at the start vs the end? (F) | — |
| dsa.array-traversal-and-in-place | Traversal and in-place updates | B | dsa.array-basics | no | What does "in place" mean? (F); Reverse an array in place (F) | — |
| dsa.dynamic-array | Dynamic arrays: resizing by doubling | B | dsa.array-basics | yes | How does a dynamic array grow? (F); Array vs list in Python/Java? (F) | — |
| dsa.amortized-analysis | Amortized cost (why dynamic array append is O(1)) | I | dsa.dynamic-array | yes | Why is append to a dynamic array O(1) amortized? (F/M); Amortized vs average case? (M) | — |
| dsa.matrix-traversal | 2D arrays: row/column and diagonal traversal | B | dsa.array-basics | yes | How do you traverse a 2D array row by row and column by column? (F); Print a matrix in spiral order (M) | — |
| dsa.string-basics | Strings: characters, indexing, immutability, building efficiently | B | dsa.array-basics | no | Why are strings immutable in Java/Python? (F); Cost of concatenating in a loop? (M) | — |

### M3 Hashing
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.hash-function | Hash functions: key to bucket index | B | dsa.array-basics | no | What is a hash function? (F); What makes a good hash function? (F) | — |
| dsa.hash-map | Hash map: how get/put achieve O(1) | B | dsa.hash-function | yes | How does a HashMap work internally? (F); Time complexity of get/put? (F) | — |
| dsa.hash-collisions | Collisions, load factor and resizing | I | dsa.hash-map | yes | What is a collision and how is it handled? (F); Chaining vs open addressing? (M); What is load factor and why resize? (M) | — |
| dsa.hash-set | Hash set: membership and de-duplication | B | dsa.hash-map | no | Difference between a set and a list? (F); Remove duplicates from an array (F) | — |
| dsa.frequency-counting | Frequency counting (and a 26-slot count array) | B | dsa.hash-map | yes | Find the first non-repeating character (F); Are two strings anagrams? (F) | — |
| dsa.hash-map-patterns | Hash map patterns: complement lookup and grouping by key | B | dsa.hash-map | yes | Two Sum in O(n)? (F); Why is a map faster than nested loops here? (F) | planned: dsa.hash-map-patterns |

### M4 Linked lists
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.linked-list-basics | Singly linked list: nodes, pointers, traversal | B | dsa.array-basics | yes | What is a linked list? (F); Array vs linked list? (F) | — |
| dsa.linked-list-insert-delete | Insert and delete nodes (pointer rewiring, dummy head) | B | dsa.linked-list-basics | yes | Delete a node given only the node (M); Insert at head vs tail cost? (F) | — |
| dsa.linked-list-reverse | Reversing a linked list | B | dsa.linked-list-insert-delete | yes | Reverse a linked list iteratively (F); Reverse it recursively (M) | — |
| dsa.fast-slow-pointers | Fast and slow pointers: middle and cycle | I | dsa.linked-list-basics | yes | Find the middle of a list (F); Detect a cycle (F); Find where the cycle starts (M) | planned: dsa.fast-slow-pointers |
| dsa.merge-sorted-lists | Merging two sorted lists | I | dsa.linked-list-insert-delete | yes | Merge two sorted linked lists (F) | — |
| dsa.doubly-linked-list | Doubly linked list | I | dsa.linked-list-insert-delete | no | Singly vs doubly linked list? (F); Why does LRU use a doubly linked list? (M) | — |
| dsa.linked-list-techniques | Remove nth from end, palindrome list (two-pass vs gap pointer) | I | dsa.fast-slow-pointers, dsa.linked-list-reverse | yes | Remove the nth node from the end (F/M); Is a linked list a palindrome? (M) | planned: dsa.linked-list-techniques |

### M5 Stacks & queues
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.stack | Stack: LIFO, push/pop/peek | B | dsa.dynamic-array | yes | What is a stack? Real examples? (F); Difference between stack and queue? (F) | planned: dsa.stack |
| dsa.queue | Queue: FIFO, enqueue/dequeue, circular buffer | B | dsa.linked-list-basics | yes | What is a queue? (F); Implement a queue with an array (F) | — |
| dsa.deque | Deque (double-ended queue) | I | dsa.queue | no | What is a deque and when is it used? (F) | — |
| dsa.stack-matching | Matching brackets with a stack | B | dsa.stack | yes | Valid parentheses (F); Why a stack for nested structure? (F) | — |
| dsa.monotonic-stack | Monotonic stack: next greater element | I | dsa.stack | yes | Next greater element (F/M); Daily temperatures (M); Largest rectangle in histogram (S) | planned: dsa.monotonic-stack |
| dsa.queue-via-stacks | Queue from two stacks, and stack from queues | I | dsa.stack, dsa.queue, dsa.amortized-analysis | no | Implement a queue using two stacks (F) | — |
| dsa.min-stack | Stack that returns the minimum in O(1) | I | dsa.stack | no | Design a stack that returns the minimum in O(1) (F/M) | — |

### M6 Recursion
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.recursion | Recursion: base case, recursive case and recursion on lists/strings | B | dsa.stack | yes | What is recursion? (F); What happens without a base case? (F) | planned: dsa.recursion |
| dsa.call-stack | The call stack and stack overflow | B | dsa.recursion | yes | What is a stack overflow? (F); How does the computer track recursive calls? (F) | — |
| dsa.recursion-tree | Recursion tree: seeing repeated work and the cost of recursion | B | dsa.recursion | yes | Draw the call tree for fib(5) (F); Why is naive Fibonacci slow? (F) | — |
| dsa.divide-and-conquer | Divide and conquer | I | dsa.recursion-tree | no | What is divide and conquer? (F); Examples besides merge sort? (M) | — |

### M7 Searching & sorting
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.linear-search | Linear search | B | dsa.array-traversal-and-in-place | no | Linear vs binary search? (F) | — |
| dsa.binary-search | Binary search: halve the range | B | dsa.linear-search, dsa.common-growth-rates | yes | How does binary search work? (F); Why must the array be sorted? (F) | planned: dsa.binary-search |
| dsa.binary-search-boundaries | First/last occurrence, lower/upper bound | I | dsa.binary-search | yes | Find the first and last position of a value (M); Why can mid = (lo+hi)/2 overflow? (F/M) | — |
| dsa.binary-search-rotated | Searching a rotated sorted array | I | dsa.binary-search-boundaries | no | Search in a rotated sorted array (M); What changes in binary search if the array is rotated? (F/M) | — |
| dsa.binary-search-on-answer | Binary search on the answer | I | dsa.binary-search-boundaries | yes | Square root via binary search (F); Minimum capacity to ship in D days (M); Koko eating bananas (M) | planned: dsa.binary-search-on-answer |
| dsa.bubble-sort | Bubble sort | B | dsa.array-traversal-and-in-place | yes | How does bubble sort work? Complexity? (F) | — |
| dsa.insertion-sort | Insertion sort | B | dsa.array-traversal-and-in-place | no | When is insertion sort good? (F) | — |
| dsa.merge-sort | Merge sort | I | dsa.divide-and-conquer | yes | How does merge sort work? Complexity? (F); Why O(n) extra space? (M) | — |
| dsa.quick-sort | Quick sort and partitioning | I | dsa.divide-and-conquer | yes | How does quick sort work? (F); Worst case of quick sort and how to avoid it? (M) | — |
| dsa.sorting-comparison | Comparing sorts: stability, in-place, complexity, built-in sort and comparators | I | dsa.merge-sort, dsa.quick-sort, dsa.insertion-sort | no | Merge sort vs quick sort? (F); What is a stable sort? (F); Which sort for nearly sorted data? (M) | — |
| dsa.counting-sort | Counting sort (non-comparison sorting) | I | dsa.frequency-counting | no | Can you sort faster than O(n log n)? (F/M); When does counting sort apply? (F) | — |
| dsa.sorting-then-scanning | "Sort first, then scan" as a technique | I | dsa.sorting-comparison | no | Find duplicates in an array after sorting (F); Check if two arrays have the same elements (F) | — |

### M8 Array & string patterns
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.two-pointers | Two pointers from both ends | B | dsa.array-traversal-and-in-place | yes | Is a string a palindrome? (F); Two sum on a sorted array (F); Container with most water (M) | planned: dsa.two-pointers |
| dsa.read-write-pointers | Same-direction pointers: compacting in place | B | dsa.two-pointers | yes | Remove duplicates from a sorted array (F); Move zeroes to the end (F) | — |
| dsa.three-sum-pattern | Fix one, two-pointer the rest (3Sum) | I | dsa.two-pointers, dsa.sorting-then-scanning | no | Two sum on a sorted array (F); 3Sum without duplicate triplets (M) | — |
| dsa.dutch-flag-partition | Partitioning in one pass (Dutch national flag) | I | dsa.read-write-pointers | no | Sort an array of 0s, 1s and 2s in one pass (F/M) | — |
| dsa.sliding-window-fixed | Fixed-size sliding window | B | dsa.array-traversal-and-in-place | yes | Max sum of k consecutive elements (F); Why is it O(n) not O(nk)? (F) | — |
| dsa.sliding-window | Variable-size window: expand and shrink | I | dsa.sliding-window-fixed, dsa.hash-set | yes | What is a sliding window? (F); Longest substring without repeating characters (M); Smallest subarray with sum >= S (M) | planned: dsa.sliding-window |
| dsa.prefix-sums | Prefix sums and range queries | I | dsa.array-traversal-and-in-place | yes | Range sum query (F); Subarray sum equals K (M) | planned: dsa.prefix-sums |
| dsa.kadane | Maximum subarray (Kadane) | I | dsa.array-traversal-and-in-place | no | Maximum subarray sum (F) | — |
| dsa.intervals | Merging and overlapping intervals | I | dsa.sorting-then-scanning | yes | Merge overlapping intervals (M); Can a person attend all meetings? (F) | planned: dsa.intervals |
| dsa.bit-manipulation-basics | Bitwise operators and common tricks (XOR, mask) | I | dsa.big-o-analysis | no | Check if a number is a power of two (F); Find the single non-duplicated number (M); Count set bits (M) | — |

### M9 Trees
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.tree-terminology | Trees: root, leaf, height, depth, level | B | dsa.linked-list-basics | yes | Define root, leaf, height, depth (F); Tree vs graph? (F) | — |
| dsa.binary-tree | Binary tree and node structure | B | dsa.tree-terminology | no | What is a binary tree? (F); Full vs complete vs perfect binary tree? (F) | — |
| dsa.tree-dfs | Preorder, inorder, postorder traversal | B | dsa.binary-tree, dsa.recursion | yes | Name the three DFS traversals (F); Inorder traversal iteratively (M) | planned: dsa.tree-dfs |
| dsa.tree-bfs | Level-order traversal (BFS on a tree) | B | dsa.binary-tree, dsa.queue | yes | Level order traversal (F); Right side view of a tree (M) | planned: dsa.tree-bfs |
| dsa.tree-recursion-patterns | Height, size, symmetric, same-tree (return-value recursion) | I | dsa.tree-dfs | no | Maximum depth of a binary tree (F); Check if two trees are identical (F) | — |
| dsa.tree-path-problems | Path sums and diameter (pass values up) | I | dsa.tree-recursion-patterns | no | Path sum (F); Diameter of a binary tree (M) | — |
| dsa.bst | Binary search tree: ordering property, search, insert | B | dsa.binary-tree, dsa.binary-search | yes | What is a BST? (F); Search and insert complexity? (F) | planned: dsa.bst |
| dsa.bst-delete | BST deletion (three cases) | I | dsa.bst | no | How do you delete a node in a BST? (F/M) | — |
| dsa.bst-validate-and-inorder | BST inorder is sorted; validating a BST | I | dsa.bst, dsa.tree-dfs | no | Why is the inorder of a BST sorted? (F); Validate a BST (M); Kth smallest in a BST (M) | — |
| dsa.balanced-trees | Why balance matters (AVL/red-black idea, no code) | I | dsa.bst | no | Why can a BST degrade to O(n)? (F); What is a self-balancing tree? (M) | — |
| dsa.lowest-common-ancestor | Lowest common ancestor | I | dsa.tree-recursion-patterns, dsa.bst | no | LCA in a BST (F/M); LCA in a binary tree (M) | — |
| dsa.trie | Trie (prefix tree) | I | dsa.tree-terminology, dsa.hash-map | yes | What is a trie and where is it used? (F); Trie vs hash map for prefix search? (M) | — |

### M10 Heaps
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.heap | Priority queue and heap: complete tree stored in an array | I | dsa.binary-tree, dsa.array-basics, dsa.queue | yes | What is a heap? Min vs max heap? (F); How is a heap stored in an array? (F) | — |
| dsa.heap-sift | Insert and extract: sift up and sift down | I | dsa.heap | yes | Complexity of heap insert and extract? (F); What are sift up and sift down? (F/M) | — |
| dsa.heapify | Building a heap in O(n) and heap sort | I | dsa.heap-sift | no | How does heap sort work? (F/M); Why is building a heap O(n)? (S) | — |
| dsa.heap-top-k | Top-K with a heap of size K | I | dsa.heap-sift | yes | Kth largest element (F/M); Top K frequent elements (M); Why a min-heap for the K largest? (M) | planned: dsa.heap-top-k |
| dsa.two-heaps-median | Two heaps: running median | A | dsa.heap-top-k | no | Find the median of a data stream (M/S) | — |
| dsa.k-way-merge | Merging K sorted lists with a heap | I | dsa.heap-top-k, dsa.merge-sorted-lists | no | Merge K sorted lists (M); Why use a heap here? (F/M) | — |

### M11 Graphs
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.graph-terminology | Graph terms: vertex, edge, directed, weighted | B | dsa.tree-terminology | no | Tree vs graph? (F); Directed vs undirected? (F) | — |
| dsa.graph-representations | Adjacency list vs adjacency matrix | B | dsa.graph-terminology, dsa.hash-map | yes | Adjacency list vs matrix: when each? (F); Space complexity of each? (F) | — |
| dsa.graph-bfs | BFS: level by level, shortest path (unweighted), visited set | B | dsa.graph-representations, dsa.queue, dsa.tree-bfs | yes | How does BFS work? (F); Why does BFS find the shortest path? (M) | planned: dsa.graph-bfs |
| dsa.graph-dfs | DFS: go deep, then backtrack | B | dsa.graph-representations, dsa.recursion | yes | BFS vs DFS? (F); When use DFS? (F) | planned: dsa.graph-dfs |
| dsa.grid-as-graph | Grids as graphs (flood fill, islands) | I | dsa.graph-bfs, dsa.graph-dfs, dsa.matrix-traversal | yes | Number of islands (M); Flood fill (F) | — |
| dsa.connected-components | Connected components | I | dsa.graph-dfs | no | What is a connected component? (F); Count connected components (M) | — |
| dsa.cycle-detection | Cycle detection (undirected and directed) | I | dsa.graph-dfs | no | How do you detect a cycle in an undirected graph? (F/M); Directed graph needs what extra state? (M) | — |
| dsa.topological-sort | Topological sort (Kahn's algorithm and DFS) | I | dsa.graph-bfs, dsa.cycle-detection | yes | What is topological sort? (F); Course schedule (M) | planned: dsa.topological-sort |
| dsa.dijkstra | Dijkstra's shortest path | I | dsa.graph-bfs, dsa.heap-sift | yes | What does Dijkstra find? (F); Why does it fail with negative weights? (M) | — |
| dsa.union-find | Union-find (disjoint set) with path compression and union by rank | I | dsa.array-basics, dsa.connected-components | yes | What is union-find used for? (F/M); Are two nodes connected? (M); Why is it nearly O(1) with path compression? (S) | — |
| dsa.minimum-spanning-tree | Minimum spanning tree (Kruskal and Prim) | A | dsa.union-find, dsa.heap-sift | no | What is an MST? (M); Kruskal vs Prim? (M) | — |

### M12 Backtracking
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.backtracking | Backtracking: choose, explore, un-choose, and pruning | I | dsa.recursion-tree, dsa.recursion | yes | What is backtracking? (F); Backtracking vs brute force? (M) | planned: dsa.backtracking |
| dsa.subsets-and-combinations | Generating subsets and combinations (and skipping duplicates) | I | dsa.backtracking | yes | How many subsets does a set of n items have? (F); Generate all subsets (M); Combination sum (M) | — |
| dsa.permutations | Generating permutations | I | dsa.backtracking | no | How many permutations of n items are there? (F); Generate all permutations (M) | — |

### M13 Greedy
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.greedy | Greedy: take the best now, and when it fails | I | dsa.sorting-then-scanning | no | What is a greedy algorithm? (F); Does greedy always work for coin change? (F); Greedy vs DP? (M) | — |
| dsa.activity-selection | Interval scheduling by earliest finish | I | dsa.greedy, dsa.intervals | no | Can a person attend all meetings? (F); Maximum non-overlapping meetings (M); Minimum meeting rooms (M) | — |

### M14 Dynamic programming
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.dp-overlapping-subproblems | Overlapping subproblems and optimal substructure | I | dsa.recursion-tree | no | When is DP applicable? (F); DP vs divide and conquer? (M) | — |
| dsa.memoization | Memoization: top-down with a cache | I | dsa.dp-overlapping-subproblems, dsa.hash-map | yes | What is memoization? (F); Memoization vs tabulation? (F) | — |
| dsa.tabulation | Tabulation: bottom-up table filling | I | dsa.memoization | yes | Memoization vs tabulation? (F); How do you convert a memoised solution to a table? (M) | — |
| dsa.dp-fundamentals | Defining state and transition (1D DP: stairs, house robber, rolling variables) | I | dsa.tabulation | yes | Climbing stairs (F); House robber (M); How do you define the DP state? (M) | planned: dsa.dp-fundamentals |
| dsa.dp-grid | Grid DP (unique paths, min path sum) | I | dsa.dp-fundamentals, dsa.matrix-traversal | yes | Unique paths in a grid (F/M) | — |
| dsa.dp-knapsack | 0/1 knapsack | I | dsa.dp-fundamentals | no | What is the 0/1 knapsack idea? (F/M); Partition equal subset sum (M) | planned: dsa.dp-knapsack |
| dsa.dp-coin-change | Unbounded choices: coin change | I | dsa.dp-knapsack, dsa.greedy | no | Minimum coins for an amount (F/M); Number of ways to make change (M) | — |
| dsa.dp-lis | Longest increasing subsequence | I | dsa.dp-fundamentals | no | Longest increasing subsequence in O(n^2) (F/M); O(n log n) idea (S) | — |
| dsa.dp-two-sequences | Two-sequence DP: LCS and edit distance | I | dsa.dp-grid | yes | Longest common subsequence (F/M); Edit distance (M) | planned: dsa.dp-two-sequences |

### M15 Putting it together
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| dsa.lru-cache | LRU cache: hash map plus doubly linked list | I | dsa.hash-map, dsa.doubly-linked-list | yes | Why both a hash map and a doubly linked list in an LRU cache? (F/M); Design an LRU cache (M) | planned: dsa.lru-cache |
| dsa.complexity-of-builtins | Complexity cheat-sheet of built-in structures | B | dsa.hash-map, dsa.dynamic-array, dsa.heap | no | Cost of list.insert(0, x)? (F); Cost of `in` on a list vs a set? (F) | — |
| dsa.interview-approach | How to tackle an unseen problem (brute force to optimal) | B | dsa.big-o-analysis | no | How do you approach a new problem? (F) | — |

## Counts
Total concepts: 103. Level B: 42, I: 59, A: 2. Animated (anim yes): 58 (56%); anim no: 45. Questions-only items: 52.

## Questions-only items
| id slug | question |
|---|---|
| dsa.q.array-vs-linked-list-diff | What is the difference between an array and a linked list? |
| dsa.q.stack-vs-queue-diff | What is the difference between a stack and a queue? |
| dsa.q.bfs-vs-dfs-diff | What is the difference between BFS and DFS, and when use each? |
| dsa.q.tree-vs-graph-diff | What is the difference between a tree and a graph? |
| dsa.q.binary-tree-vs-bst-diff | What is the difference between a binary tree and a binary search tree? |
| dsa.q.heap-vs-bst-diff | What is the difference between a heap and a BST? |
| dsa.q.hashmap-vs-hashset-diff | What is the difference between a hash map and a hash set? |
| dsa.q.hashmap-vs-treemap-diff | HashMap vs TreeMap: ordering and complexity? |
| dsa.q.linear-vs-binary-search-diff | Linear search vs binary search: when is each used? |
| dsa.q.merge-vs-quick-sort-diff | Merge sort vs quick sort: which is better and when? |
| dsa.q.stable-sort-meaning | What is a stable sort, and why does it matter? |
| dsa.q.memoization-vs-tabulation-diff | Memoization vs tabulation? |
| dsa.q.greedy-vs-dp-diff | Greedy vs dynamic programming? |
| dsa.q.recursion-vs-iteration-diff | Recursion vs iteration: pros and cons? |
| dsa.q.adjacency-list-vs-matrix-diff | Adjacency list vs adjacency matrix? |
| dsa.q.dijkstra-vs-bfs-diff | When use BFS and when Dijkstra? |
| dsa.q.min-heap-vs-max-heap-diff | Min heap vs max heap? |
| dsa.q.complete-vs-full-vs-perfect-tree | Full vs complete vs perfect binary tree? |
| dsa.q.inplace-algorithm-meaning | What does "in place" mean, and is it the same as O(1) space? |
| dsa.q.why-hashmap-o1 | Why is a hash map lookup O(1) on average but O(n) worst case? |
| dsa.q.singly-vs-doubly-linked-list-diff | Singly vs doubly linked list? |
| dsa.q.stack-overflow-meaning | What causes a stack overflow in recursion? |
| dsa.q.set-vs-list-lookup | Why is `x in set` faster than `x in list`? |
| dsa.q.insert-delete-getrandom | Design a structure with O(1) insert, delete and getRandom. |
| dsa.q.time-based-kv-store | Design a time-based key-value store (hash map plus binary search). |
| dsa.q.sorted-array-search-which-algo | Given a sorted array, which search algorithm do you use and why? |
| dsa.q.kadane-variants | Maximum subarray and its variants (max product, circular). |
| dsa.q.ds-vs-algorithm | What is the difference between a data structure and an algorithm? |
| dsa.q.postfix-evaluation | How do you evaluate a postfix expression with a stack? |
| dsa.q.tail-recursion | What is tail recursion? |
| dsa.q.selection-vs-bubble-sort | Selection sort vs bubble sort: how do they differ? |
| dsa.q.kth-largest-heap-vs-quickselect | Kth largest element: heap vs quickselect? |
| dsa.q.sort-lower-bound | Why can a comparison sort not beat O(n log n)? |
| dsa.q.range-updates-difference-array | How do you apply many range increments efficiently (difference array)? |
| dsa.q.which-technique | Sorted array and a pair target: which technique? Contiguous subarray: which technique? |
| dsa.q.build-tree-from-traversals | Build a tree from preorder and inorder traversals. |
| dsa.q.bipartite-check | How do you check whether a graph is bipartite (two-colouring)? |
| dsa.q.dijkstra-vs-bellman-ford | Dijkstra vs Bellman-Ford: which handles negative edges? |
| dsa.q.jump-game | Can you reach the last index (jump game)? Why does greedy work? |
| dsa.q.word-break | Word break: how would you solve it with DP? |
| dsa.q.implement-hashmap | Implement a HashMap from scratch (array of buckets). |
| dsa.q.range-query-structures | When is a prefix sum not enough (Fenwick tree, segment tree idea)? |
| dsa.q.types-of-data-structures | What are linear vs non-linear data structures? Name examples of each. |
| dsa.q.array-vs-list-python-java | Array vs list (Python) / array vs ArrayList (Java)? |
| dsa.q.sort-complexities | Time and space complexity of bubble, insertion, merge, quick and heap sort? |
| dsa.q.palindrome-check | How do you check whether a string is a palindrome (two pointers)? |
| dsa.q.reverse-string-or-array | Reverse a string or array in place. |
| dsa.q.fibonacci-approaches | Fibonacci: recursive vs memoised vs iterative, and their costs? |
| dsa.q.stack-memory-vs-heap-memory | Stack memory vs heap memory? |
| dsa.q.anagram-check | How do you check whether two strings are anagrams? |
| dsa.q.find-duplicates-in-array | How do you find duplicates in an array (set, sort, or O(1) space)? |
| dsa.q.dfs-vs-bfs-which-structure | Which data structure does BFS use? DFS? Why? |

## Review notes
Final counts: 103 concepts (B 42 / I 59 / A 2); anim yes 58 (56%). Questions-only items: 52. Draft was 145 concepts (B 54 / I 75 / A 16) with 122 animated (84%).
- Merged (one idea each, near-duplicates folded): insert-delete-shifting into array-basics; string-building into string-basics; char-codes-and-frequency-array into frequency-counting; load-factor-and-rehash into hash-collisions; group-by-key into hash-map-patterns; linked-list-traversal into linked-list-basics; dummy-node into linked-list-insert-delete; circular-queue into queue; recursion-on-structures into recursion; sort-builtin-and-comparators into sorting-comparison; big-o-vs-theta-omega into best-avg-worst-case; recurrence-and-recursion-cost into recursion-tree; priority-queue into heap; visited-set into graph-bfs; union-find-optimizations into union-find; pruning into backtracking; duplicates-in-backtracking into subsets-and-combinations; greedy-failure-cases into greedy; dp-space-optimization into dp-fundamentals.
- Demoted to question-only (definition/comparison with no moving parts, or senior-only): what-is-algorithm, hash-map-vs-array-vs-tree, hash-worst-case, array-vs-linked-list, stack-expression-evaluation, stack-vs-queue-usage, recursion-vs-iteration, tail-recursion, selection-sort, quickselect, sort-lower-bound, difference-array, pattern-recognition, tree-construction, heap-vs-bst-vs-sorted, bipartite-check, bellman-ford, shortest-path-chooser, jump-game-greedy, dp-string-partition, dp-vs-greedy-vs-backtracking, design-hashmap-set, fenwick-segment-intro.
- Added: 10 fresher question items (types of data structures, array vs list, sort complexities, palindrome, reverse, Fibonacci approaches, stack vs heap memory, anagram, duplicates in an array, which structure BFS/DFS use). Checked the 30 most common fresher DSA questions (DS vs algorithm, linear vs non-linear, array vs linked list, stack vs queue, Big-O, bubble/insertion/merge/quick sort, binary search, reverse a list/string, palindrome, anagram, Fibonacci, recursion, hash table internals, tree traversals, BST, heap, BFS vs DFS, cycle detection, Dijkstra, Two Sum, LRU cache, sliding window, DP basics); all map to a concept or question item.
- Reordering: amortized-analysis moved into the arrays module (needs dynamic-array); sorting-then-scanning moved to after the sorting module (it needs sorting). heap now depends on queue instead of the removed priority-queue row.
- Fresher fit: every B and I row has at least one (F or F/M) seed; M-only seeds for union-find, sliding-window, subsets, matrix-traversal and others were rewritten or supplemented. Only 2 rows remain A (the rest of the draft A rows were cut or demoted); A is deliberately small for this audience.
- Animation: reduced from 84% to the 45-60% band. Definition/vocabulary rows (loops, space complexity, best/avg/worst, set, deque, doubly linked list, binary tree, sorting comparison, heap-vs-x, graph terminology, greedy-style rows, DP variants such as knapsack/LIS, 3Sum, Kadane, BST delete/validate, LCA, MST) were flipped to no because a table or short text explains them as well as a motion; core state-over-time rows (pointers, windows, traversals, DP tables, heap sift) stay yes.
- Prerequisites verified as a DAG over ids in this file, all earlier in the list; no external prerequisites. Existing "planned:" ids from CONCEPT_PRIORITIES are preserved in the maps column.
