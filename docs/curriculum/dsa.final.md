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
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.big-o-analysis | Big-O: counting steps as input grows | B | — | yes | What does O(n) mean? (F); Why do we ignore constants in Big-O? (F) | planned: dsa.big-o-analysis | Step counts for a function tick up on a chart as input n grows, constants fade out leaving the growth shape [M] |
| dsa.common-growth-rates | O(1), O(log n), O(n), O(n log n), O(n^2) side by side | B | dsa.big-o-analysis | yes | Order these complexities from fastest to slowest (F); Give an example of O(log n) and O(n^2) (F) | — | Curves for 1, log n, n, n log n, n^2 race on one chart with table rows of operation counts at n = 10, 100, 1000 [M] |
| dsa.analyzing-loops | Reading complexity off loops and nested loops | B | dsa.common-growth-rates | yes | What is the time complexity of two nested loops? (F); Two sequential loops vs nested: what changes? (F) | — | Code with one loop, two loops and nested loops highlights how many times the inner body runs on a grid [S] |
| dsa.space-complexity | Space complexity and auxiliary space | B | dsa.big-o-analysis | yes | What is space complexity? (F); Does recursion use extra space? (M) | — | Memory boxes appear as an algorithm runs: an in-place swap uses a constant few, a copy builds n more [S] |
| dsa.best-avg-worst-case | Best, average and worst case | B | dsa.big-o-analysis | yes | Difference between best, average and worst case? (F); Worst case of linear search? (F) | — | Linear search for a target at position 1, middle and absent, with the step count for each case [S] |
| dsa.big-o-vs-theta-omega | Big-O vs Big-Theta vs Big-Omega | I | dsa.best-avg-worst-case | yes | Difference between O, Theta and Omega? (F); Is Big-O the worst case? (F) | — | Three bounds drawn as curves: upper, lower and tight around a function, labelled O, Omega, Theta [S] |
| dsa.what-is-algorithm | Data structure vs algorithm | B | dsa.big-o-analysis | yes | What is the difference between a data structure and an algorithm? (F) | q:dsa.q.ds-vs-algorithm (promoted) | A shelf (data structure) holds items; a recipe (algorithm) acts on them step by step, shown on a sorted list and a search [S] |

### M2 Arrays & strings
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.array-basics | Arrays: contiguous memory and O(1) indexing | B | dsa.big-o-analysis | yes | Why is array access O(1)? (F); Cost of insert at the start vs the end? (F) | — | Memory cells in a row with addresses; index i jumps straight to base + i in one step [M] |
| dsa.insert-delete-shifting | Insert and delete in the middle: shifting cost | B | dsa.array-basics | yes | Why is deleting from the middle of an array O(n)? (F); Insert at the start vs end? (F) | — | Inserting at the front pushes every element right one by one; inserting at the end moves nothing [S] |
| dsa.array-traversal-and-in-place | Traversal and in-place updates | B | dsa.array-basics | yes | What does "in place" mean? (F); Reverse an array in place (F) | — | A pointer walks the array; reverse in place swaps ends towards the middle without a second array [S] |
| dsa.dynamic-array | Dynamic arrays: resizing by doubling | B | dsa.array-basics | yes | How does a dynamic array grow? (F); Array vs list in Python/Java? (F) | — | Array fills, then a double-size block is allocated and old items are copied over [M] |
| dsa.amortized-analysis | Amortized cost (why dynamic array append is O(1)) | I | dsa.dynamic-array | yes | Why is append to a dynamic array O(1) amortized? (F/M); Amortized vs average case? (M) | — | Cost bar for each append: mostly 1 with occasional large spikes; the spikes average out to about 3 per append [M] |
| dsa.matrix-traversal | 2D arrays: row/column and diagonal traversal | B | dsa.array-basics | yes | How do you traverse a 2D array row by row and column by column? (F); Print a matrix in spiral order (M) | — | A grid lights up row by row, column by column and along diagonals, with index formulas shown [M] |
| dsa.string-basics | Strings: characters, indexing, immutability | B | dsa.array-basics | yes | Why are strings immutable in Java/Python? (F); Cost of concatenating in a loop? (M) | — | Characters in indexed cells; changing one makes a whole new string object; building in a loop costs copies [S] |
| dsa.char-codes-and-frequency-array | Characters as numbers: a 26-slot count array | B | dsa.array-basics | yes | How do you check if two strings are anagrams? (F) | — | Letters map to codes and bump a slot in a 26-cell count array as a string is scanned [S] |
| dsa.string-building | Building strings efficiently (join / builder) | I | dsa.string-basics, dsa.amortized-analysis | yes | Why is s += c in a loop O(n^2)? (F/M); StringBuilder vs String? (F) | — | s += c in a loop copies a growing string each time while a builder collects pieces and builds once, with step counters [S] |

### M3 Hashing
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.hash-function | Hash functions: key to bucket index | B | dsa.array-basics | yes | What is a hash function? (F); What makes a good hash function? (F) | — | Keys feed a machine that outputs a bucket number; same key always the same number, spread shown across buckets [S] |
| dsa.hash-map | Hash map: how get/put achieve O(1) | B | dsa.hash-function | yes | How does a HashMap work internally? (F); Time complexity of get/put? (F) | — | put and get: key hashed to a bucket and the value stored or fetched without scanning the rest [M] |
| dsa.hash-collisions | Collisions: chaining and open addressing | I | dsa.hash-map | yes | What is a collision and how is it handled? (F); Chaining vs open addressing? (M); What is load factor and why resize? (M) | — | Two keys land in the same bucket; chaining hangs a list there while open addressing probes the next slot [M] |
| dsa.load-factor-and-rehash | Load factor and rehashing | I | dsa.hash-collisions | yes | What is load factor and why resize? (F/M) | — | A table fills and chains lengthen; at the load threshold it doubles in size and every key re-hashes [M] |
| dsa.hash-worst-case | Why hash maps can degrade to O(n) | A | dsa.hash-collisions | yes | When is a hash map lookup O(n)? (F/M); Why must keys be immutable? (M) | q:dsa.q.why-hashmap-o1 (promoted) | All keys crammed in one bucket make lookup a linear scan; poor hash or mutable keys cause it [S] |
| dsa.design-hashmap-set | Implementing a hash map yourself | I | dsa.hash-collisions, dsa.load-factor-and-rehash | yes | Implement a HashMap from scratch (F/M) | q:dsa.q.implement-hashmap (promoted) | Build a tiny HashMap live: an array of buckets, a hash index, put/get/remove steps on sample keys [M] |
| dsa.hash-set | Hash set: membership and de-duplication | B | dsa.hash-map | yes | Difference between a set and a list? (F); Remove duplicates from an array (F) | — | Adding a duplicate does nothing; membership test jumps to a bucket; duplicates removed from an array [S] |
| dsa.bloom-filter | Bloom filter: a tiny maybe-set | A | dsa.hash-set, dsa.hash-function | yes | What is a Bloom filter and why can it give false positives? (M/S) | — | Items set several bits in a bit array through multiple hashes; a query reports "maybe" or "definitely not", showing a false positive [M] |
| dsa.frequency-counting | Frequency counting (and a 26-slot count array) | B | dsa.hash-map | yes | Find the first non-repeating character (F); Are two strings anagrams? (F) | — | A string scanned left to right while counts grow in a map; first count of 1 is the answer [S] |
| dsa.hash-map-patterns | Complement lookup (the Two Sum pattern) | B | dsa.hash-map | yes | Two Sum in O(n)? (F); Why is a map faster than nested loops here? (F) | planned: dsa.hash-map-patterns | Two Sum: for each number, check whether target minus it was seen before, versus nested loops [M] |
| dsa.group-by-key | Grouping by a canonical key | I | dsa.hash-map | yes | Group anagrams (F/M); Group words by their sorted letters (F) | — | Words each get a sorted-letters key and drop into the same bucket, grouping anagrams [S] |

### M4 Linked lists
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.linked-list-basics | Singly linked list: nodes and pointers | B | dsa.array-basics | yes | What is a linked list? (F); Array vs linked list? (F) | — | Nodes as boxes with next arrows; traversal moves a pointer along them [S] |
| dsa.linked-list-traversal | Traversing and searching a linked list | B | dsa.linked-list-basics | yes | Find the length of a linked list (F); Get the nth node (F) | — | A pointer walks the list counting length and stopping at the nth node [S] |
| dsa.array-vs-linked-list | Array vs linked list trade-offs | B | dsa.linked-list-basics, dsa.dynamic-array | yes | When do you prefer a linked list over an array? (F); Why are arrays more cache friendly? (M) | q:dsa.q.array-vs-linked-list-diff (promoted) | Insert in the middle on both: array shifts everything, list rewires two pointers; access by index reversed [M] |
| dsa.linked-list-insert-delete | Insert and delete nodes (pointer rewiring) | B | dsa.linked-list-basics | yes | Delete a node given only the node (M); Insert at head vs tail cost? (F) | — | Arrows are redrawn step by step to insert after a node and to unlink one [M] |
| dsa.dummy-node | The dummy (sentinel) head trick | I | dsa.linked-list-insert-delete | yes | Why use a dummy node? (F/M); Remove all nodes with value X (F) | — | A dummy head makes deleting the first node behave like any other delete [S] |
| dsa.linked-list-reverse | Reversing a linked list | B | dsa.linked-list-insert-delete | yes | Reverse a linked list iteratively (F); Reverse it recursively (M) | — | Three pointers prev, curr, next march along flipping each arrow [M] |
| dsa.fast-slow-pointers | Fast and slow pointers: middle and cycle | I | dsa.linked-list-basics | yes | Find the middle of a list (F); Detect a cycle (F); Find where the cycle starts (M) | planned: dsa.fast-slow-pointers | A hare moving two steps and a tortoise one: the middle appears when the hare ends, a meeting proves a cycle [M] |
| dsa.merge-sorted-lists | Merging two sorted lists | I | dsa.linked-list-insert-delete | yes | Merge two sorted linked lists (F) | — | Two sorted chains are spliced into one by repeatedly taking the smaller head [S] |
| dsa.doubly-linked-list | Doubly linked list | I | dsa.linked-list-insert-delete | yes | Singly vs doubly linked list? (F); Why does LRU use a doubly linked list? (M) | — | Nodes have next and prev arrows; deleting a node given only itself rewires both neighbours [S] |
| dsa.linked-list-techniques | Remove nth from end, palindrome list (two-pass vs gap pointer) | I | dsa.fast-slow-pointers, dsa.linked-list-reverse | yes | Remove the nth node from the end (F/M); Is a linked list a palindrome? (M) | planned: dsa.linked-list-techniques | A gap pointer keeps n nodes ahead so the target appears at the end; palindrome check reverses the second half [M] |

### M5 Stacks & queues
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.stack | Stack: LIFO, push/pop/peek | B | dsa.dynamic-array | yes | What is a stack? Real examples? (F); Difference between stack and queue? (F) | planned: dsa.stack | Plates push on and pop off the top of a vertical pile; peek reads the top [S] |
| dsa.queue | Queue: FIFO, enqueue/dequeue | B | dsa.linked-list-basics | yes | What is a queue? (F); Implement a queue with an array (F) | — | People join at the back and leave from the front of a line; a circular array reuses freed slots [S] |
| dsa.circular-queue | Circular buffer queue | I | dsa.queue | yes | How does a circular queue avoid wasted space? (F) | — | Head and tail indices wrap around a fixed array with modulo, filling and emptying cells [S] |
| dsa.deque | Deque (double-ended queue) | I | dsa.queue | yes | What is a deque and when is it used? (F) | — | Items are added and removed from both ends of a row [S] |
| dsa.stack-vs-queue-usage | Where stacks and queues appear (undo, BFS, call stack) | B | dsa.stack, dsa.queue | yes | Which structure for undo? BFS? DFS? (F) | — | Undo, call stack and DFS light up on a stack side; print queue, BFS and task line on a queue side [S] |
| dsa.stack-matching | Matching brackets with a stack | B | dsa.stack | yes | Valid parentheses (F); Why a stack for nested structure? (F) | — | A bracket string scanned: opens are pushed, a close pops its partner, a mismatch or leftover fails [M] |
| dsa.stack-expression-evaluation | Postfix evaluation and infix-to-postfix | I | dsa.stack | yes | Evaluate a postfix expression (F); Why use postfix notation? (M) | q:dsa.q.postfix-evaluation (promoted) | A postfix expression is read left to right, operands pushed and operators combine the top two, ending in one result [M] |
| dsa.monotonic-stack | Monotonic stack: next greater element | I | dsa.stack | yes | Next greater element (F/M); Daily temperatures (M); Largest rectangle in histogram (S) | planned: dsa.monotonic-stack | For each day the stack pops colder days when a warmer one arrives, assigning their next greater element [M] |
| dsa.queue-via-stacks | Queue from two stacks, and stack from queues | I | dsa.stack, dsa.queue, dsa.amortized-analysis | yes | Implement a queue using two stacks (F) | — | Two stacks: items pour from the input stack into the output stack, reversing order into FIFO [M] |
| dsa.min-stack | Stack that returns the minimum in O(1) | I | dsa.stack | yes | Design a stack that returns the minimum in O(1) (F/M) | — | Each push also records the running minimum beside it so the minimum is always at the top [S] |

### M6 Recursion
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.recursion | Recursion: base case and recursive case | B | dsa.stack | yes | What is recursion? (F); What happens without a base case? (F) | planned: dsa.recursion | A factorial call stacks calls down to the base case then multiplies results on the way back [M] |
| dsa.recursion-on-structures | Recursion on lists, arrays and strings | B | dsa.recursion | yes | Sum a list recursively (F); Compute x^n fast (M) | — | Sum of a list as head + sum(rest) shrinking the list each call; fast power halves the exponent [S] |
| dsa.call-stack | The call stack and stack overflow | B | dsa.recursion | yes | What is a stack overflow? (F); How does the computer track recursive calls? (F) | — | Stack frames pile up as calls nest; without a base case they overflow the stack limit [M] |
| dsa.recursion-vs-iteration | Recursion vs iteration | B | dsa.recursion, dsa.call-stack | yes | Recursion vs loop: trade-offs? (F); Convert recursion to iteration with a stack (M) | q:dsa.q.recursion-vs-iteration-diff (promoted) | The same sum written as a recursive call chain with frames and as a loop with one variable [S] |
| dsa.tail-recursion | Tail recursion (the idea) | A | dsa.call-stack | yes | What is tail recursion? (F/M); Does Python optimise it? (M) | q:dsa.q.tail-recursion (promoted) | A tail call reuses its frame instead of stacking a new one, drawn against normal recursion [S] |
| dsa.recursion-tree | Recursion tree: seeing repeated work | B | dsa.recursion | yes | Draw the call tree for fib(5) (F); Why is naive Fibonacci slow? (F) | — | The fib(5) call tree is drawn, duplicate subtrees get highlighted and counted [M] |
| dsa.divide-and-conquer | Divide and conquer | I | dsa.recursion-tree | yes | What is divide and conquer? (F); Examples besides merge sort? (M) | — | A problem splits into halves, each solved, then combined back, shown on a max-of-array example [M] |
| dsa.recurrence-and-recursion-cost | Cost of recursive functions (recurrences, intuitively) | I | dsa.recursion-tree, dsa.big-o-analysis | yes | Time complexity of recursive Fibonacci? (F); Why is merge sort O(n log n)? (M) | — | Merge sort's tree: n work per level times log n levels adds up to n log n; fib's tree doubles each level [M] |

### M7 Searching & sorting
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.linear-search | Linear search | B | dsa.array-traversal-and-in-place | yes | Linear vs binary search? (F) | — | A pointer checks cells one at a time until a match or the end [S] |
| dsa.binary-search | Binary search: halve the range | B | dsa.linear-search, dsa.common-growth-rates | yes | How does binary search work? (F); Why must the array be sorted? (F) | planned: dsa.binary-search | Range [lo,hi] halves each step by comparing the middle until the target is found [M] |
| dsa.binary-search-boundaries | First/last occurrence, lower/upper bound | I | dsa.binary-search | yes | Find the first and last position of a value (M); Why can mid = (lo+hi)/2 overflow? (F/M) | — | Duplicates in the array: search keeps going left to find the first and right for the last position [M] |
| dsa.binary-search-rotated | Searching a rotated sorted array | I | dsa.binary-search-boundaries | yes | Search in a rotated sorted array (M); What changes in binary search if the array is rotated? (F/M) | — | A rotated array with one sorted half identified each step to decide which side to discard [M] |
| dsa.binary-search-on-answer | Binary search on the answer | I | dsa.binary-search-boundaries | yes | Square root via binary search (F); Minimum capacity to ship in D days (M); Koko eating bananas (M) | planned: dsa.binary-search-on-answer | A range of candidate answers (eating speed) is halved by testing feasibility at the midpoint [M] |
| dsa.skip-list | Skip lists: linked lists with express lanes | A | dsa.linked-list-insert-delete, dsa.binary-search | yes | What is a skip list and what does it replace? (M); Skip list vs balanced tree? (S) | — | A linked list gains express lanes on top; a search drops down a level when the next jump overshoots [M] |
| dsa.bubble-sort | Bubble sort | B | dsa.array-traversal-and-in-place | yes | How does bubble sort work? Complexity? (F) | — | Adjacent bars are compared and swapped, the largest bubbling to the end each pass [M] |
| dsa.selection-sort | Selection sort | B | dsa.array-traversal-and-in-place | yes | Selection sort vs bubble sort? (F) | q:dsa.q.selection-vs-bubble-sort (promoted) | The minimum of the unsorted part is found and swapped to the front each pass [S] |
| dsa.insertion-sort | Insertion sort | B | dsa.array-traversal-and-in-place | yes | When is insertion sort good? (F) | — | Each new card slides left into its place within the sorted part like sorting a hand of cards [S] |
| dsa.merge-sort | Merge sort | I | dsa.divide-and-conquer | yes | How does merge sort work? Complexity? (F); Why O(n) extra space? (M) | — | Array splits to single items then merges sorted halves back with two pointers [M] |
| dsa.quick-sort | Quick sort and partitioning | I | dsa.divide-and-conquer | yes | How does quick sort work? (F); Worst case of quick sort and how to avoid it? (M) | — | A pivot is chosen, items partition around it, and each side is sorted recursively; a bad pivot is shown too [M] |
| dsa.sorting-comparison | Comparing sorts: stability, in-place, complexity | I | dsa.merge-sort, dsa.quick-sort, dsa.insertion-sort | yes | Merge sort vs quick sort? (F); What is a stable sort? (F); Which sort for nearly sorted data? (M) | — | Table race: the same input run through each sort with counts, plus equal-key records showing stable vs unstable output [M] |
| dsa.sort-builtin-and-comparators | Built-in sort and custom comparators | B | dsa.sorting-comparison | yes | How do you sort by two keys? (F); What algorithm does the library sort use? (M) | — | A list of records sorted by key then by a second key via a comparator, with the library sort running [S] |
| dsa.sort-lower-bound | Why comparison sorts cannot beat n log n | A | dsa.sorting-comparison | yes | Why is O(n log n) the limit for comparison sorting? (F/M) | q:dsa.q.sort-lower-bound (promoted) | A decision tree of comparisons: n! leaves force a depth of at least log2(n!) which is about n log n [M] |
| dsa.quickselect | Quickselect: kth smallest without a full sort | A | dsa.quick-sort | yes | Kth largest element: heap vs quickselect? (F/M) | q:dsa.q.kth-largest-heap-vs-quickselect (promoted) | Partition around a pivot, then recurse into only the side containing the kth position [M] |
| dsa.counting-sort | Counting sort (non-comparison sorting) | I | dsa.frequency-counting | yes | Can you sort faster than O(n log n)? (F/M); When does counting sort apply? (F) | — | Values tally into count slots then rewrite back in order without any comparisons [S] |
| dsa.radix-bucket-sort | Radix and bucket sort | I | dsa.counting-sort | yes | How does radix sort work? (F/M); When is bucket sort good? (M) | — | Numbers are distributed into buckets by digit, pass by pass, ending sorted [M] |
| dsa.counting-inversions | Counting inversions with merge sort | A | dsa.merge-sort | yes | What is an inversion and how do you count them in O(n log n)? (M) | — | During merge sort each time the right element jumps ahead of left items, inversions are added by the remaining count [M] |
| dsa.sorting-then-scanning | "Sort first, then scan" as a technique | I | dsa.sorting-comparison | yes | Find duplicates in an array after sorting (F); Check if two arrays have the same elements (F) | — | After sorting, equal neighbours sit side by side and a single scan finds duplicates [S] |

### M8 Array & string patterns
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.two-pointers | Two pointers from both ends | B | dsa.array-traversal-and-in-place | yes | Is a string a palindrome? (F); Two sum on a sorted array (F); Container with most water (M) | planned: dsa.two-pointers | Left and right pointers move inward comparing a sum or characters [M] |
| dsa.read-write-pointers | Same-direction pointers: compacting in place | B | dsa.two-pointers | yes | Remove duplicates from a sorted array (F); Move zeroes to the end (F) | — | A fast reader scans and a slow writer places only the kept values, compacting the array [M] |
| dsa.three-sum-pattern | Fix one, two-pointer the rest (3Sum) | I | dsa.two-pointers, dsa.sorting-then-scanning | yes | Two sum on a sorted array (F); 3Sum without duplicate triplets (M) | — | One element fixed while the two-pointer scan runs on the rest, skipping duplicates [M] |
| dsa.dutch-flag-partition | Partitioning in one pass (Dutch national flag) | I | dsa.read-write-pointers | yes | Sort an array of 0s, 1s and 2s in one pass (F/M) | — | Three pointers sweep an array of 0/1/2 sending values to the front, middle or end in a single pass [M] |
| dsa.palindromic-expansion | Expand around centre (palindromes) | I | dsa.two-pointers | yes | Longest palindromic substring (F/M); Is a string a palindrome? (F) | — | From each centre two pointers expand outward while characters match, tracking the longest [S] |
| dsa.sliding-window-fixed | Fixed-size sliding window | B | dsa.array-traversal-and-in-place | yes | Max sum of k consecutive elements (F); Why is it O(n) not O(nk)? (F) | — | A window of size k slides, adding the entering and removing the leaving element [S] |
| dsa.sliding-window | Variable-size window: expand and shrink | I | dsa.sliding-window-fixed, dsa.hash-set | yes | What is a sliding window? (F); Longest substring without repeating characters (M); Smallest subarray with sum >= S (M) | planned: dsa.sliding-window | The right edge expands, the left edge shrinks when a rule breaks, tracking the best window [M] |
| dsa.sliding-window-maximum | Sliding window maximum with a deque | A | dsa.sliding-window, dsa.deque | yes | Sliding window maximum (M); Why store indices in the deque? (M) | — | A deque of indices keeps candidates in decreasing order so each window's max is at the front [M] |
| dsa.prefix-sums | Prefix sums and range queries | I | dsa.array-traversal-and-in-place | yes | Range sum query (F); Subarray sum equals K (M) | planned: dsa.prefix-sums | A running-total array makes any range sum a subtraction of two entries [S] |
| dsa.two-d-prefix-sums | 2D prefix sums | I | dsa.prefix-sums, dsa.matrix-traversal | yes | Sum of a sub-rectangle in O(1) (F/M) | — | A grid of cumulative sums answers a rectangle sum with four lookups, shown by overlapping rectangles [M] |
| dsa.difference-array | Difference array for range updates | A | dsa.prefix-sums | yes | Apply many range increments efficiently (M); Difference array vs prefix sum? (M) | q:dsa.q.range-updates-difference-array (promoted) | Range additions mark +v at the start and -v after the end, and a prefix sum restores final values [M] |
| dsa.fenwick-segment-intro | Why prefix sums are not enough: range query structures | I | dsa.prefix-sums | yes | What if the array is updated between queries? (F/M); When is a prefix sum not enough? (M) | q:dsa.q.range-query-structures (promoted) | A prefix-sum array breaks when values are updated (rebuild cost) which motivates tree-shaped range structures [S] |
| dsa.kadane | Maximum subarray (Kadane) | I | dsa.array-traversal-and-in-place | yes | Maximum subarray sum (F) | — | A running best-ending-here value resets when it drops below zero, tracking the global maximum [M] |
| dsa.boyer-moore-voting | Majority element (Boyer-Moore voting) | I | dsa.array-traversal-and-in-place | yes | Find the majority element in O(1) space (F/M) | — | Candidate and counter: matching values add, others cancel, leaving the majority element [S] |
| dsa.intervals | Merging and overlapping intervals | I | dsa.sorting-then-scanning | yes | Merge overlapping intervals (M); Can a person attend all meetings? (F) | planned: dsa.intervals | Intervals sorted by start are merged when the next start is within the current end [M] |
| dsa.sweep-line | Sweep line over interval events | A | dsa.intervals | yes | Minimum meeting rooms (M); Maximum overlapping intervals (M) | — | Interval start and end events are sorted on a timeline while a counter tracks how many are active at once [M] |
| dsa.bit-manipulation-basics | Bitwise operators and common tricks (XOR, mask) | I | dsa.big-o-analysis | yes | Check if a number is a power of two (F); Find the single non-duplicated number (M); Count set bits (M) | — | Bits of numbers shown with AND, OR, XOR, shifts; XOR cancels duplicate values and n & (n-1) clears the lowest set bit [M] |
| dsa.kmp-string-matching | KMP string matching | A | dsa.string-basics, dsa.prefix-sums | yes | How do you find a pattern in text faster than O(nm)? (M); What is the KMP failure table? (S) | — | A pattern slides along text; on mismatch the failure table jumps it forward instead of restarting [M] |
| dsa.rabin-karp-rolling-hash | Rabin-Karp and rolling hashes | A | dsa.hash-function, dsa.sliding-window | yes | What is a rolling hash? (M); Rabin-Karp vs KMP? (S) | — | A window hash updates by removing the left char and adding the right, only comparing text on hash equality [M] |
| dsa.pattern-recognition | Picking a pattern from the problem's shape | I | dsa.two-pointers, dsa.sliding-window, dsa.binary-search | yes | Sorted array and a pair target: which technique? (F); Contiguous subarray: which technique? (F/M) | q:dsa.q.which-technique (promoted) | Problem statements fall into labelled buckets (sorted pair, contiguous subarray, shortest path) mapping to techniques [M] |

### M9 Trees
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.tree-terminology | Trees: root, leaf, height, depth, level | B | dsa.linked-list-basics | yes | Define root, leaf, height, depth (F); Tree vs graph? (F) | — | A tree diagram with root, parent, child, leaf, depth, height labels lighting up [S] |
| dsa.binary-tree | Binary tree and node structure | B | dsa.tree-terminology | yes | What is a binary tree? (F); Full vs complete vs perfect binary tree? (F) | — | Each node has at most two children; full, complete and perfect shapes drawn side by side [S] |
| dsa.tree-dfs | Preorder, inorder, postorder traversal | B | dsa.binary-tree, dsa.recursion | yes | Name the three DFS traversals (F); Inorder traversal iteratively (M) | planned: dsa.tree-dfs | A marker walks the tree and the node is emitted before, between or after its children for the three orders [M] |
| dsa.tree-iterative-traversal | Iterative tree traversal with a stack | I | dsa.tree-dfs, dsa.stack | yes | Inorder traversal without recursion (F/M) | — | An explicit stack replaces the call stack to do inorder traversal, pushing left spines and popping to visit [M] |
| dsa.morris-traversal | Morris traversal: O(1)-space inorder | A | dsa.tree-iterative-traversal | yes | Can you traverse a tree with O(1) extra space? (S) | — | Temporary threads link a node's predecessor back to it so the walk needs no stack, then are removed [M] |
| dsa.tree-bfs | Level-order traversal (BFS on a tree) | B | dsa.binary-tree, dsa.queue | yes | Level order traversal (F); Right side view of a tree (M) | planned: dsa.tree-bfs | A queue processes the tree level by level, nodes grouped per level [S] |
| dsa.tree-recursion-patterns | Height, size, symmetric, same-tree (return-value recursion) | I | dsa.tree-dfs | yes | Maximum depth of a binary tree (F); Check if two trees are identical (F) | — | Each node returns its subtree's height or answer upward to its parent, combining left and right [M] |
| dsa.tree-path-problems | Path sums and diameter (pass values up) | I | dsa.tree-recursion-patterns | yes | Path sum (F); Diameter of a binary tree (M) | — | Each node computes the best downward path and updates a global diameter using both children [M] |
| dsa.tree-construction | Building a tree from traversals; serialising | A | dsa.tree-dfs | yes | Build a tree from preorder and inorder (F/M); How do you serialise a tree? (M) | q:dsa.q.build-tree-from-traversals (promoted) | Preorder gives the root, inorder splits left and right; the tree is rebuilt recursively; serialisation turns it into a string and back [M] |
| dsa.segment-tree | Segment tree | A | dsa.binary-tree, dsa.prefix-sums | yes | What is a segment tree used for? (M); Segment tree vs prefix sum? (M) | — | A tree of range sums over an array; a range query combines a few nodes and a point update fixes one path [M] |
| dsa.fenwick-tree | Fenwick tree (binary indexed tree) | A | dsa.prefix-sums, dsa.bit-manipulation-basics | yes | Fenwick tree vs segment tree? (M/S) | — | A binary-indexed array where each index covers a power-of-two range, updated and queried by jumping with the lowest bit [M] |
| dsa.bst | Binary search tree: ordering property, search, insert | B | dsa.binary-tree, dsa.binary-search | yes | What is a BST? (F); Search and insert complexity? (F) | planned: dsa.bst | Search and insert go left if smaller and right if larger, descending one path [M] |
| dsa.bst-delete | BST deletion (three cases) | I | dsa.bst | yes | How do you delete a node in a BST? (F/M) | — | Three cases shown: delete leaf, node with one child, node with two children replaced by its successor [M] |
| dsa.bst-validate-and-inorder | BST inorder is sorted; validating a BST | I | dsa.bst, dsa.tree-dfs | yes | Why is the inorder of a BST sorted? (F); Validate a BST (M); Kth smallest in a BST (M) | — | Inorder walk outputs sorted values; validity ranges (min,max) are passed down each node [M] |
| dsa.balanced-trees | Why balance matters (AVL/red-black idea, no code) | I | dsa.bst | yes | Why can a BST degrade to O(n)? (F); What is a self-balancing tree? (M) | — | Inserting sorted values builds a lopsided chain with O(n) search while a balanced tree stays shallow [S] |
| dsa.avl-rotations | AVL rotations | A | dsa.balanced-trees | yes | How does an AVL tree rebalance? (M); AVL vs red-black tree? (M) | — | An imbalance after insert is fixed by a single or double rotation that reattaches subtrees [M] |
| dsa.b-tree-idea | B-trees: wide balanced trees for disks | A | dsa.balanced-trees | yes | Why do databases use B-trees instead of binary trees? (F/M) | — | A wide node holds many keys and children, keeping the tree very shallow so disk reads are few [S] |
| dsa.hash-map-vs-array-vs-tree | Hash map vs array vs balanced tree map | I | dsa.hash-map, dsa.bst | yes | When use a hash map instead of an array? (F); HashMap vs TreeMap? (F/M) | q:dsa.q.hashmap-vs-treemap-diff (promoted) | The same lookup, ordered iteration and range query run on a hash map, array and balanced tree, with costs compared [M] |
| dsa.lowest-common-ancestor | Lowest common ancestor | I | dsa.tree-recursion-patterns, dsa.bst | yes | LCA in a BST (F/M); LCA in a binary tree (M) | — | Two nodes' paths up toward the root merge at the LCA, found by recursion returning found flags [M] |
| dsa.trie | Trie (prefix tree) | I | dsa.tree-terminology, dsa.hash-map | yes | What is a trie and where is it used? (F); Trie vs hash map for prefix search? (M) | — | Words inserted letter by letter share prefix paths; searching a prefix follows one path [M] |
| dsa.priority-queue | Priority queue: the interface | B | dsa.queue | yes | What is a priority queue? (F); Queue vs priority queue? (F) | — | Tasks with priorities enter a line and the highest priority always leaves first [S] |

### M10 Heaps
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.heap | Heap: a complete tree stored in an array | I | dsa.binary-tree, dsa.array-basics, dsa.priority-queue | yes | What is a heap? Min vs max heap? (F); How is a heap stored in an array? (F) | — | A tree drawn with its array layout side by side; parent and child indices computed by 2i+1, 2i+2 [M] |
| dsa.heap-sift | Insert and extract: sift up and sift down | I | dsa.heap | yes | Complexity of heap insert and extract? (F); What are sift up and sift down? (F/M) | — | Insert adds at the end and sifts up; extract moves the last to the root and sifts down [M] |
| dsa.heap-vs-bst-vs-sorted | Heap vs BST vs sorted array | I | dsa.heap, dsa.bst | yes | Heap vs BST? (F/M) | q:dsa.q.heap-vs-bst-diff (promoted) | Insert, find-min and find-any tracked on a heap, a BST and a sorted array with costs [S] |
| dsa.heapify | Building a heap in O(n) and heap sort | I | dsa.heap-sift | yes | How does heap sort work? (F/M); Why is building a heap O(n)? (S) | — | Building from the bottom with sift-down, then repeated extract-max sorts in place [M] |
| dsa.heap-top-k | Top-K with a heap of size K | I | dsa.heap-sift | yes | Kth largest element (F/M); Top K frequent elements (M); Why a min-heap for the K largest? (M) | planned: dsa.heap-top-k | A size-K min-heap scans a stream, replacing the root when a bigger value arrives [M] |
| dsa.two-heaps-median | Two heaps: running median | A | dsa.heap-top-k | yes | Find the median of a data stream (M/S) | — | A max-heap for the lower half and min-heap for the upper half rebalance as numbers stream in, the median on top [M] |
| dsa.k-way-merge | Merging K sorted lists with a heap | I | dsa.heap-top-k, dsa.merge-sorted-lists | yes | Merge K sorted lists (M); Why use a heap here? (F/M) | — | The heap holds the head of each list; the smallest pops out and that list's next element enters [M] |

### M11 Graphs
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.graph-terminology | Graph terms: vertex, edge, directed, weighted | B | dsa.tree-terminology | yes | Tree vs graph? (F); Directed vs undirected? (F) | — | A small graph drawn with vertices and edges toggling between directed/undirected and weighted [S] |
| dsa.graph-representations | Adjacency list vs adjacency matrix | B | dsa.graph-terminology, dsa.hash-map | yes | Adjacency list vs matrix: when each? (F); Space complexity of each? (F) | — | The same graph as an adjacency list and as a matrix, with space and lookup cost [M] |
| dsa.graph-bfs | BFS: level by level, shortest path (unweighted) | B | dsa.graph-representations, dsa.queue, dsa.tree-bfs | yes | How does BFS work? (F); Why does BFS find the shortest path? (M) | planned: dsa.graph-bfs | A frontier expands in rings from the start with a visited set and distances [M] |
| dsa.visited-set | Visited sets and avoiding infinite loops | B | dsa.graph-bfs | yes | Why do graph traversals need a visited set? (F) | — | DFS on a graph with a cycle loops forever without a visited set and ends with one [S] |
| dsa.graph-dfs | DFS: go deep, then backtrack | B | dsa.graph-representations, dsa.recursion | yes | BFS vs DFS? (F); When use DFS? (F) | planned: dsa.graph-dfs | A walker goes as deep as possible then backtracks, with the stack of visited nodes [M] |
| dsa.grid-as-graph | Grids as graphs (flood fill, islands) | I | dsa.graph-bfs, dsa.graph-dfs, dsa.matrix-traversal | yes | Number of islands (M); Flood fill (F) | — | A grid of land and water: cells become nodes with four neighbours and flood fill spreads [M] |
| dsa.multi-source-bfs | Multi-source BFS | I | dsa.graph-bfs, dsa.grid-as-graph | yes | Rotting oranges (F/M); Distance to nearest 0 for every cell (M) | — | Several sources start the BFS wave together (rotting oranges), filling distances in rings [M] |
| dsa.connected-components | Connected components | I | dsa.graph-dfs | yes | What is a connected component? (F); Count connected components (M) | — | DFS from unvisited nodes paints each separate island of the graph in its own colour [S] |
| dsa.cycle-detection | Cycle detection (undirected and directed) | I | dsa.graph-dfs | yes | How do you detect a cycle in an undirected graph? (F/M); Directed graph needs what extra state? (M) | — | A back edge to a node still on the DFS path signals a directed cycle; undirected uses the parent check [M] |
| dsa.bipartite-check | Bipartite check by two-colouring | I | dsa.graph-bfs | yes | Is a graph bipartite? (F/M) | q:dsa.q.bipartite-check (promoted) | BFS alternately colours nodes two colours; an edge joining same colours breaks it [S] |
| dsa.topological-sort | Topological sort (Kahn's algorithm and DFS) | I | dsa.graph-bfs, dsa.cycle-detection | yes | What is topological sort? (F); Course schedule (M) | planned: dsa.topological-sort | Nodes with zero in-degree are removed in turn from a dependency graph, producing a valid order [M] |
| dsa.dijkstra | Dijkstra's shortest path | I | dsa.graph-bfs, dsa.heap-sift | yes | What does Dijkstra find? (F); Why does it fail with negative weights? (M) | — | A priority queue repeatedly finalises the nearest unsettled node and relaxes its neighbours' distances [M] |
| dsa.bellman-ford | Bellman-Ford and negative edges | A | dsa.dijkstra | yes | Dijkstra vs Bellman-Ford? (F/M); How does Bellman-Ford detect a negative cycle? (M) | q:dsa.q.dijkstra-vs-bellman-ford (promoted) | All edges relaxed repeatedly, with a negative edge showing why Dijkstra's finalisation breaks [M] |
| dsa.floyd-warshall | Floyd-Warshall: all-pairs shortest paths | A | dsa.bellman-ford | yes | What does Floyd-Warshall compute and what is its cost? (M) | — | A distance matrix updated for each allowed intermediate node k, filling all-pairs shortest paths [M] |
| dsa.a-star-search | A* search | A | dsa.dijkstra | yes | How does A* differ from Dijkstra? (M) | — | Dijkstra-like search on a grid with a heuristic arrow pulling the frontier toward the goal [M] |
| dsa.bidirectional-bfs | Bidirectional BFS | A | dsa.graph-bfs | yes | How can you speed up BFS for a single source-target pair? (M) | — | Two BFS waves expand from start and goal until they meet, with explored nodes compared to one-way BFS [S] |
| dsa.shortest-path-chooser | Which shortest-path algorithm when | A | dsa.dijkstra, dsa.bellman-ford | yes | BFS vs Dijkstra vs Bellman-Ford: which when? (F/M) | q:dsa.q.dijkstra-vs-bfs-diff | A decision flow (unweighted, non-negative, negative, all-pairs) leads to BFS, Dijkstra, Bellman-Ford, Floyd-Warshall [S] |
| dsa.union-find | Union-find (disjoint set) | I | dsa.array-basics, dsa.connected-components | yes | What is union-find used for? (F/M); Are two nodes connected? (M); Why is it nearly O(1) with path compression? (S) | — | Elements as parent-pointer trees; union links roots, find follows parents to the root [M] |
| dsa.union-find-optimizations | Path compression and union by rank | A | dsa.union-find | yes | Why is union-find nearly O(1)? (M/S) | — | Path compression flattens a long chain on find and union by rank keeps trees shallow, with step counts [M] |
| dsa.minimum-spanning-tree | Minimum spanning tree and Kruskal | A | dsa.union-find, dsa.heap-sift | yes | What is an MST? (M); Kruskal vs Prim? (M) | — | Edges sorted by weight are added if they do not form a cycle (Kruskal), growing a spanning tree [M] |
| dsa.prims-algorithm | Prim's algorithm | A | dsa.minimum-spanning-tree, dsa.heap-sift | yes | Kruskal vs Prim: when is each better? (M) | — | A tree grows from one node by repeatedly adding the cheapest edge leaving it, using a heap [M] |
| dsa.strongly-connected-components | Strongly connected components | A | dsa.graph-dfs | yes | What is a strongly connected component? (M); Kosaraju vs Tarjan? (S) | — | DFS finishing order then a reverse-graph DFS peels out each strongly connected cluster [M] |
| dsa.bridges-articulation | Bridges and articulation points | A | dsa.graph-dfs | yes | Find critical connections in a network (M/S) | — | Discovery and low-link numbers on a DFS tree reveal an edge or node whose removal splits the graph [M] |

### M12 Backtracking
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.backtracking | Backtracking: choose, explore, un-choose | I | dsa.recursion-tree, dsa.recursion | yes | What is backtracking? (F); Backtracking vs brute force? (M) | planned: dsa.backtracking | A decision tree explored: choose, recurse, undo, with a dead branch abandoned early [M] |
| dsa.pruning | Pruning the search tree | I | dsa.backtracking | yes | How can you speed up backtracking? (F/M) | — | The same search with and without an early-exit check, showing how many branches are cut [S] |
| dsa.subsets-and-combinations | Generating subsets and combinations | I | dsa.backtracking | yes | How many subsets does a set of n items have? (F); Generate all subsets (M); Combination sum (M) | — | Include/exclude decisions at each element build the tree of all subsets [M] |
| dsa.duplicates-in-backtracking | Handling duplicates (sort and skip) | I | dsa.subsets-and-combinations | yes | Subsets II with duplicate values (M); How do you avoid duplicate combinations? (F/M) | — | Sorted input and a skip-if-same-as-previous rule remove duplicate branches in a subset tree [S] |
| dsa.bitmask-subsets | Subsets with bitmasks | I | dsa.bit-manipulation-basics, dsa.subsets-and-combinations | yes | Generate subsets using bits (F/M); How many subsets does n items have? (F) | — | Each subset is an n-bit number counting 0 to 2^n - 1, bits showing which items are in [S] |
| dsa.permutations | Generating permutations | I | dsa.backtracking | yes | How many permutations of n items are there? (F); Generate all permutations (M) | — | Each level picks an unused element, producing the tree of orderings with a used-marker [M] |
| dsa.n-queens | N-Queens | I | dsa.pruning, dsa.permutations | yes | What is the N-Queens problem? (F); How does pruning help N-Queens? (M) | — | Queens placed row by row on a board; conflicts shade attacked cells and force backtracking [M] |
| dsa.word-search-backtracking | Word search on a grid (backtracking) | I | dsa.backtracking, dsa.grid-as-graph | yes | Word search in a grid (M); Why unmark the cell on backtrack? (F/M) | — | A path of letters traced on a grid with visited marking and unmarking on backtrack [M] |

### M13 Greedy
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.greedy | Greedy: take the best now | I | dsa.sorting-then-scanning | yes | What is a greedy algorithm? (F); Does greedy always work for coin change? (F); Greedy vs DP? (M) | — | A locally best pick at each step solves an easy case, then coin change [1,3,4] shows the greedy answer losing [M] |
| dsa.greedy-failure-cases | When greedy fails (coin change counterexample) | I | dsa.greedy | yes | Does greedy always work for coin change? (F) | — | Coin change for amount 6 with coins 1,3,4: greedy picks 4+1+1 while the best is 3+3 [S] |
| dsa.activity-selection | Interval scheduling by earliest finish | I | dsa.greedy, dsa.intervals | yes | Can a person attend all meetings? (F); Maximum non-overlapping meetings (M); Minimum meeting rooms (M) | — | Intervals on a timeline sorted by end time; the earliest finisher is picked each round [M] |
| dsa.jump-game-greedy | Reachability greedy (jump game, gas station) | I | dsa.greedy | yes | Can you reach the last index (jump game)? (F/M); Why does greedy work here? (M) | q:dsa.q.jump-game (promoted) | A furthest-reachable marker grows along the array; an index beyond it means failure [S] |
| dsa.huffman-coding | Huffman coding | A | dsa.greedy, dsa.heap-sift | yes | How does Huffman coding build its codes? (M) | — | Two smallest frequencies merge repeatedly through a heap, building the tree that gives shorter codes to common letters [M] |
| dsa.greedy-exchange-argument | Proving greedy works: the exchange argument | A | dsa.greedy, dsa.activity-selection | yes | How do you prove a greedy algorithm is correct? (M/S) | — | An optimal solution is transformed step by step into the greedy one without getting worse, shown on interval scheduling [M] |

### M14 Dynamic programming
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.dp-overlapping-subproblems | Overlapping subproblems and optimal substructure | I | dsa.recursion-tree | yes | When is DP applicable? (F); DP vs divide and conquer? (M) | — | A recursion tree where identical subproblems are coloured the same, and the sub-answers are reused to build the whole [M] |
| dsa.memoization | Memoization: top-down with a cache | I | dsa.dp-overlapping-subproblems, dsa.hash-map | yes | What is memoization? (F); Memoization vs tabulation? (F) | — | Recursive Fibonacci with a cache table filling and repeated calls turning into lookups [M] |
| dsa.tabulation | Tabulation: bottom-up table filling | I | dsa.memoization | yes | Memoization vs tabulation? (F); How do you convert a memoised solution to a table? (M) | — | A table filled from the smallest case upward, each cell computed from earlier cells [M] |
| dsa.dp-fundamentals | Defining state and transition (1D DP: stairs, house robber) | I | dsa.tabulation | yes | Climbing stairs (F); House robber (M); How do you define the DP state? (M) | planned: dsa.dp-fundamentals | Climbing stairs: define dp[i], the transition from two previous values, filled left to right [M] |
| dsa.dp-space-optimization | Rolling variables instead of full tables | I | dsa.dp-fundamentals | yes | How do you reduce DP space from O(n) to O(1)? (F/M) | — | The table collapses into two rolling variables that slide forward as each value is computed [S] |
| dsa.dp-grid | Grid DP (unique paths, min path sum) | I | dsa.dp-fundamentals, dsa.matrix-traversal | yes | Unique paths in a grid (F/M) | — | A grid where each cell is the min or sum of its top and left neighbours, filled row by row [M] |
| dsa.dp-knapsack | 0/1 knapsack | I | dsa.dp-fundamentals | yes | What is the 0/1 knapsack idea? (F/M); Partition equal subset sum (M) | planned: dsa.dp-knapsack | A table of items vs capacity filling with take-or-skip choices and the chosen items traced back [M] |
| dsa.dp-coin-change | Unbounded choices: coin change | I | dsa.dp-knapsack, dsa.greedy | yes | Minimum coins for an amount (F/M); Number of ways to make change (M) | — | A 1-D table of amounts, each cell the best of cell minus coin plus one across coins [M] |
| dsa.dp-lis | Longest increasing subsequence | I | dsa.dp-fundamentals | yes | Longest increasing subsequence in O(n^2) (F/M); O(n log n) idea (S) | — | For each element, best length ending there is built from earlier smaller elements [M] |
| dsa.dp-lis-nlogn | LIS in O(n log n) with binary search | A | dsa.dp-lis, dsa.binary-search | yes | Can LIS be done faster than O(n^2)? (M/S) | — | A tails array maintained with binary search, each new value replacing the first larger tail [M] |
| dsa.dp-two-sequences | Two-sequence DP: LCS and edit distance | I | dsa.dp-grid | yes | Longest common subsequence (F/M); Edit distance (M) | planned: dsa.dp-two-sequences | A grid of two strings filled with match or mismatch rules, then the alignment traced back [M] |
| dsa.dp-string-partition | Word break and palindrome DP | I | dsa.dp-fundamentals | yes | Word break: how do you solve it with DP? (F/M) | q:dsa.q.word-break (promoted) | A string cut positions marked reachable one by one for word break; palindrome table expands from the centre [M] |
| dsa.dp-interval | Interval DP | A | dsa.dp-two-sequences | yes | Matrix chain multiplication / burst balloons idea (M/S) | — | A triangular table of subranges filled by increasing length, trying each split point [M] |
| dsa.dp-bitmask | Bitmask DP | A | dsa.dp-fundamentals, dsa.bit-manipulation-basics | yes | Travelling salesman for small n with DP over subsets (S) | — | State is a bitmask of visited items, shown for a small travelling-salesman style trace [M] |
| dsa.dp-on-trees | DP on trees | A | dsa.dp-fundamentals, dsa.tree-path-problems | yes | House robber on a binary tree (M) | — | Each tree node's DP value is computed from its children's, with a take-or-skip state (house robber on a tree) [M] |
| dsa.dp-stock-state-machine | State-machine DP (buy and sell stock) | A | dsa.dp-fundamentals | yes | Best time to buy and sell stock with cooldown (M) | — | States (holding, sold, cooldown) as nodes with transitions per day, values carried forward [M] |
| dsa.dp-vs-greedy-vs-backtracking | Choosing between DP, greedy and backtracking | I | dsa.dp-fundamentals, dsa.greedy, dsa.backtracking | yes | Greedy vs DP vs backtracking: how do you choose? (F/M) | q:dsa.q.greedy-vs-dp-diff | One problem shown with three different strategies and the traits (choice reversibility, overlap) that pick each [M] |

### M15 Putting it together
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| dsa.lru-cache | LRU cache: hash map plus doubly linked list | I | dsa.hash-map, dsa.doubly-linked-list | yes | Why both a hash map and a doubly linked list in an LRU cache? (F/M); Design an LRU cache (M) | planned: dsa.lru-cache | A hash map points into a linked list; each access moves the node to the front and an insert evicts the tail [M] |
| dsa.lfu-cache | LFU cache | A | dsa.lru-cache | yes | How is LFU different from LRU and how do you get O(1)? (M/S) | — | Frequency buckets of lists: access moves a key up a bucket, eviction removes from the lowest bucket [M] |
| dsa.insert-delete-getrandom | Insert/delete/getRandom in O(1) | I | dsa.hash-map, dsa.dynamic-array | yes | Why does a hash map alone not give O(1) getRandom? (F); Design a structure with O(1) insert, delete and getRandom (M) | q:dsa.q.insert-delete-getrandom (promoted) | A hash map plus an array; delete swaps the target with the last element to stay O(1) [S] |
| dsa.reservoir-sampling | Reservoir sampling | A | dsa.hash-map | yes | Pick a random item from a stream of unknown length (M/S) | — | A stream passes by while a reservoir of size k keeps each item with the right probability [S] |
| dsa.complexity-of-builtins | Complexity cheat-sheet of built-in structures | B | dsa.hash-map, dsa.dynamic-array, dsa.heap | yes | Cost of list.insert(0, x)? (F); Cost of `in` on a list vs a set? (F) | — | A table of operations lighting up on a list, set, dict and heap with their costs [S] |
| dsa.interview-approach | How to tackle an unseen problem (brute force to optimal) | B | dsa.big-o-analysis | yes | How do you approach a new problem? (F) | — | A problem walked through brute force, spotting the waste, then upgrading step by step to the optimal with complexity noted [M] |

## Counts
Total concepts: 182. Level B: 54, I: 90, A: 38. Animated (anim yes): 182 (100%); anim no: 0. Questions-only items: 29. (Revised under the 2026-12-03 owner overrides: no cap, 100% animated.)

## Questions-only items
| id slug | question |
|---|---|
| dsa.q.stack-vs-queue-diff | What is the difference between a stack and a queue? |
| dsa.q.bfs-vs-dfs-diff | What is the difference between BFS and DFS, and when use each? |
| dsa.q.tree-vs-graph-diff | What is the difference between a tree and a graph? |
| dsa.q.binary-tree-vs-bst-diff | What is the difference between a binary tree and a binary search tree? |
| dsa.q.hashmap-vs-hashset-diff | What is the difference between a hash map and a hash set? |
| dsa.q.linear-vs-binary-search-diff | Linear search vs binary search: when is each used? |
| dsa.q.merge-vs-quick-sort-diff | Merge sort vs quick sort: which is better and when? |
| dsa.q.stable-sort-meaning | What is a stable sort, and why does it matter? |
| dsa.q.memoization-vs-tabulation-diff | Memoization vs tabulation? |
| dsa.q.adjacency-list-vs-matrix-diff | Adjacency list vs adjacency matrix? |
| dsa.q.min-heap-vs-max-heap-diff | Min heap vs max heap? |
| dsa.q.complete-vs-full-vs-perfect-tree | Full vs complete vs perfect binary tree? |
| dsa.q.inplace-algorithm-meaning | What does "in place" mean, and is it the same as O(1) space? |
| dsa.q.singly-vs-doubly-linked-list-diff | Singly vs doubly linked list? |
| dsa.q.stack-overflow-meaning | What causes a stack overflow in recursion? |
| dsa.q.set-vs-list-lookup | Why is `x in set` faster than `x in list`? |
| dsa.q.time-based-kv-store | Design a time-based key-value store (hash map plus binary search). |
| dsa.q.sorted-array-search-which-algo | Given a sorted array, which search algorithm do you use and why? |
| dsa.q.kadane-variants | Maximum subarray and its variants (max product, circular). |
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

## Override revision (2026-12-03 owner overrides)
Rules applied: no concept ceiling; anim = yes for every concept with an `animation idea` column and size tag ([S] under 1 min, [M] 1-3 min; no [L] needed, each idea is one mechanism). Level A is rebuilt from the draft cut list plus senior-valued structures and patterns.
- Restored from the draft (merged/demoted only to meet the cap or animation target): what-is-algorithm, big-o-vs-theta-omega, insert-delete-shifting, string-building, char-codes-and-frequency-array, load-factor-and-rehash, hash-worst-case, design-hashmap-set, group-by-key, linked-list-traversal, array-vs-linked-list, dummy-node, circular-queue, stack-vs-queue-usage, stack-expression-evaluation, recursion-on-structures, recursion-vs-iteration, tail-recursion, recurrence-and-recursion-cost, selection-sort, sort-builtin-and-comparators, sort-lower-bound, quickselect, difference-array, fenwick-segment-intro, pattern-recognition, tree-construction, hash-map-vs-array-vs-tree, priority-queue, heap-vs-bst-vs-sorted, visited-set, bipartite-check, bellman-ford, shortest-path-chooser, union-find-optimizations, pruning, duplicates-in-backtracking, greedy-failure-cases, jump-game-greedy, dp-space-optimization, dp-string-partition, dp-vs-greedy-vs-backtracking.
- Added advanced / senior-valued atomic concepts (from the draft cut list and common 2-8 yr interview material): bloom-filter, skip-list, radix-bucket-sort, counting-inversions, palindromic-expansion, sliding-window-maximum, two-d-prefix-sums, boyer-moore-voting, sweep-line, kmp-string-matching, rabin-karp-rolling-hash, tree-iterative-traversal, morris-traversal, avl-rotations, b-tree-idea, segment-tree, fenwick-tree, multi-source-bfs, strongly-connected-components, bridges-articulation, floyd-warshall, a-star-search, bidirectional-bfs, prims-algorithm, bitmask-subsets, n-queens, word-search-backtracking, huffman-coding, greedy-exchange-argument, dp-lis-nlogn, dp-interval, dp-bitmask, dp-on-trees, dp-stock-state-machine, lfu-cache, insert-delete-getrandom, reservoir-sampling. Trie, union-find, topological sort, Dijkstra, MST, LCA were already present.
- Question items promoted to concepts and removed from the Questions-only list: ds-vs-algorithm, tail-recursion, selection-vs-bubble-sort, kth-largest-heap-vs-quickselect, sort-lower-bound, range-updates-difference-array, build-tree-from-traversals, bipartite-check, dijkstra-vs-bellman-ford, jump-game, word-break, implement-hashmap, range-query-structures, postfix-evaluation, insert-delete-getrandom, which-technique, recursion-vs-iteration-diff, array-vs-linked-list-diff, hashmap-vs-treemap-diff, heap-vs-bst-diff, why-hashmap-o1, greedy-vs-dp-diff, dijkstra-vs-bfs-diff. Other pure comparison / definition Q&A stays question-only.
- Retitled (ids unchanged) where merged topics were split back out: best-avg-worst-case, array-basics, string-basics, hash-collisions, hash-map-patterns, linked-list-basics, linked-list-insert-delete, queue, recursion, recursion-tree, sorting-comparison, heap, union-find, backtracking, subsets-and-combinations, greedy, dp-fundamentals, graph-bfs, minimum-spanning-tree. dsa.heap now also requires dsa.priority-queue.
- Prerequisites remain a DAG over ids earlier in the list. Earlier Review notes are superseded where they conflict (exclusions list, animation target, counts).
- Final: 182 concepts (B 54 / I 90 / A 38); anim yes 182.
