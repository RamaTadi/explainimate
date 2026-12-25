# DSA content priorities for Backward Propagation (`dsa.` domain)


## Review (2026-11-28, audience: 20–50 LPA)

- **Tier 1 is now 25** (was 24): `dsa.lru-cache` promoted from Tier 2 (very common SDE-2 product-company question; the only "design a data structure" lesson). Nothing else in Tier 1 was too advanced; `dsa.dp-knapsack`, `dsa.topological-sort` and `dsa.bst` stay because Coin Change, Course Schedule and Validate BST are routine at this level.
- **Tier 2 is now 16**: `dsa.graph-modeling` demoted to Tier 3 (Word Ladder already lives in `dsa.graph-bfs`). `dsa.greedy` stays Tier 2 but its lesson must lead with Kadane (Maximum Subarray) and Jump Game, which are asked very often.
- **Tier 3 is now 7**: `dsa.dp-bitmask`, `dsa.dp-intervals`, `dsa.bridges-articulation`, `dsa.eulerian-path` moved to Skip (research-/hard-round level); `dsa.graph-modeling` joined.
- All `[judgment]` tags reviewed and replaced with `[judgment → confirmed]` or `[judgment → revised: ...]`. No tag was `[src thin]`.
- **Coverage check:** no missing essentials found; strings/arrays basics are covered by hash-map, two-pointers, sliding-window and prefix-sums. Suggest `dsa.q.*` question items for: Insert Delete GetRandom O(1), Time-Based Key-Value Store, Min Stack, Kadane variants, and Python/Java collection complexities.
- **Facts:** NeetCode 150 per-topic counts **Verified** (they sum to 150). Blind 75 per-topic split in brackets **Unverified** (sums to 75 but individual cells not confidently recalled; check neetcode.io). LeetCode tag counts (DP 383, Sorting 253, Greedy 248, DFS 250, Array 1142, String 549) **Unverified** (catalogue figures change constantly; do not show in the UI). Python recursion limit ~1000, Java 8+ HashMap bucket treeification, Timsort (Python, Java objects) and dual-pivot quicksort (Java primitives) **Verified**. The "50–60% of FAANG solutions use hash maps" figure is **Unverified** and should not be quoted.
- Flagships unchanged.

> Researched 2026-11-28. No `dsa.*` IDs exist in `content/ids.json` yet; every ID below is a proposal.
> **Evidence labels.** **[src]** means the claim comes from a source in the Sources section. **[list]** means it is a problem count from Blind 75 or NeetCode 150. **[judgment]** means it is my own expert ranking.
> **Research limits.** WebFetch was blocked for teamblind.com and techinterviewhandbook.org in this session, and the shared web-search budget ran out after 19 searches. Reddit threads never showed up directly in results; the Reddit/Blind sentiment here comes through Blind posts, LeetCode Discuss and aggregator summaries. Per-category counts for Blind 75 and NeetCode 150 use NeetCode's grouping, from memory, and partly confirmed by search (Trees 15 vs 11, 1-D DP 12 vs 10, Arrays & Hashing 9). Re-check them on neetcode.io/roadmap before quoting them in the UI. (Review 2026-11-28: the NeetCode 150 counts are Verified; the Blind 75 per-topic splits and LeetCode tag counts are Unverified.)

## 1. Summary

- Interview DSA is dominated by **~20 reusable patterns, not problems**. Every source agrees on the core: hashing, two pointers, sliding window, binary search, trees (DFS/BFS), graphs (BFS/DFS/topological sort), heaps/top-k, backtracking, DP, intervals and linked-list tricks. They give 14, 16, 20 or 28 patterns depending on how finely they split. [src]
- By problem count, **trees (~15% of NeetCode 150), DP (~15%), graphs (~13%) and arrays/hashing** are the biggest buckets. A Blind poster also reports trees as the most common topic, followed by DP. [list][src]
- Candidates struggle most with **DP (state definition), binary search boundaries, and when to shrink a sliding window**. These are exactly where an animated, invariant-first lesson pays off. [src]
- **Union-find and Dijkstra** are "secondary but they do show up" (Google onsite anecdotes). **Segment trees, red-black/AVL implementation and max-flow** are rare, and an interviewer who asks them "probably wants to fail you". [src]
- The proposal is **25 Tier 1 + 16 Tier 2 + 7 Tier 3 = 48 concepts (after the 2026-11-28 review)**. Individual problems are only worked examples inside a concept, never concepts of their own.
- Build the pattern concepts first (two pointers → sliding window → binary search on answer → BFS/DFS → heaps). Analysis concepts (`dsa.big-o-analysis`) are short, standalone, and referenced by all others.

### Frequency backbone [list]

NeetCode 150 categories (NeetCode grouping; Blind 75 count in brackets): Arrays & Hashing 9 [8], Two Pointers 5 [3], Sliding Window 6 [4], Stack 7 [1], Binary Search 7 [2], Linked List 11 [6], Trees 15 [11], Tries 3 [3], Heap/PQ 7 [1], Backtracking 9 [2], Graphs 13 [6], Advanced Graphs 6 [1], 1-D DP 12 [10], 2-D DP 11 [2], Greedy 8 [2], Intervals 6 [5], Math & Geometry 8 [3], Bit Manipulation 7 [5].

The Blind article ranking LeetCode tags by problem count puts DP (383), Sorting (253), Greedy (248) and DFS (250) at the top, after Array (1142) and String (549). Tag counts measure the site's catalogue, not how often a topic is asked in interviews, so treat them as a weak signal. [src]

---

## 2. Tier 1: must-have (25)

### `dsa.big-o-analysis` — Big-O, space and amortized analysis
- **Why:** Every interview ends with "what's the time/space complexity?". The amortized argument ("each element pushed and popped once") is what proves monotonic stacks, sliding windows and union-find are fast. Universal. [judgment → confirmed]
- **Interviewers probe:** whether you can derive complexity rather than recite it; recursion stack space; amortized vs worst case (dynamic-array append); input-sensitive bounds (O(n log k), O(V+E)); why a hash map is "O(1) average".
- **Misconceptions:** "two nested loops ⇒ O(n²)", which is false for two-pointer and sliding-window loops where the inner pointer never resets; forgetting the output size (subsets are O(n·2ⁿ), not O(2ⁿ)); ignoring recursion depth in space; treating string concatenation in a loop as O(1) (it is O(n) per concatenation in many languages); thinking hash maps are always O(1) (the worst case is O(n), and Java 8+ HashMap treeifies large buckets for an O(log n) bucket worst case).
- **Animation:** (1) Step a cost counter while an inner pointer advances; a "total moves ≤ 2n" bar fills. (2) Dynamic-array doubling: capacity boxes copy over; a banker's coin per append pays for the next copy. (3) A recursion-tree drawing for T(n)=2T(n/2)+n, one level per row with its cost summed on the right. Examples: append into a dynamic array; merge sort recursion tree; the shrink loop of sliding window max-sum (LC 209).
- **Prereqs:** none.

### `dsa.hash-map-patterns` — Hashing: lookup, counting, grouping
- **Why:** The single most versatile tool. One source claims hash maps appear in ~50–60% of FAANG solutions (an unaudited figure), and igotanoffer calls the hash map "the most versatile data structure". Arrays & Hashing is NeetCode's first category (9 problems, Blind 8). [src][list]
- **Interviewers probe:** trading space for time from a brute-force O(n²); choosing a key (sorted string vs a 26-count tuple for anagrams); set vs map; how collisions work and the worst case; mutable keys.
- **Misconceptions:** checking for the complement *after* inserting yourself (Two Sum then pairs an element with itself); using a mutable list as a key (Python forbids it; Java lets you, but mutating a key after insertion breaks lookup); assuming iteration order; Counter-subtraction edge cases.
- **Animation:** An array pointer scans left to right while a hash-table panel shows buckets. Each step looks up `target - x` (hit or miss) and then inserts `x → i`. For grouping, a key-computation side panel (sort the letters → bucket). Examples: Two Sum (LC 1), Group Anagrams (49), Longest Consecutive Sequence (128: only start counting at a number whose `x-1` is absent, which makes it O(n)).
- **Prereqs:** `dsa.big-o-analysis`.

### `dsa.two-pointers` — Two pointers (opposite ends and same direction)
- **Why:** A named pattern in every list: Grokking's 14, NeetCode (5 problems; Blind 3), and the Blind article. One DEV synthesis ranks it the highest-ROI pattern. Planned first. [src][list]
- **Interviewers probe:** *why* moving the smaller/larger pointer is safe (the elimination argument); doing it in place in O(1) space; dedup in 3Sum; the sorted-input precondition, or whether sorting first is allowed.
- **Misconceptions:** using it on unsorted input for pair sums; off-by-one with `while l < r` vs `l <= r`; forgetting to skip duplicates *after* recording a 3Sum triplet; in Container With Most Water, moving the taller line, when it must be the shorter one because the area is capped by `min(h)`.
- **Animation:** Two coloured pointer flags on a sorted array, with a running-sum badge. Each step greys out the column or row of the implicit n×n pair matrix that has just been eliminated, which is the visual proof. A same-direction variant shows read/write pointers for in-place dedup. Examples: Two Sum II (167), 3Sum (15), Container With Most Water (11); same direction: Remove Duplicates (26) or Move Zeroes (283).
- **Prereqs:** `dsa.big-o-analysis`.

### `dsa.sliding-window` — Sliding window (fixed and variable)
- **Why:** Grokking pattern #1; NeetCode 6 (Blind 4); heavily used for substring problems. Planned first. [src][list]
- **Interviewers probe:** stating the window invariant; when to shrink; why it is O(n) despite nested loops; the "at most K" trick (exactly K = atMost(K) − atMost(K−1)); why it fails with negative numbers.
- **Misconceptions** [src]: forgetting to shrink at all; updating the answer before shrinking back to validity; the wrong shrink trigger (for "longest", shrink while the window is invalid; for "shortest", shrink while it is valid); stale state when the left element leaves (not decrementing its count, or not deleting a zero-count key); window length computed as `r - l` instead of `r - l + 1`; using a window when values can be negative, where prefix sums are needed instead.
- **Animation:** A bracket over the array or string, a frequency-map panel and a validity light (green/red). `r` advances and adds a character; while the light is red, `l` advances and removes one. A best-so-far bar updates only at the correct moment. Show an "illegal" run on an array with negative numbers where the invariant breaks. Examples: Longest Substring Without Repeating (3), Longest Repeating Character Replacement (424: why `maxFreq` never needs to decrease), Minimum Window Substring (76).
- **Prereqs:** `dsa.two-pointers`, `dsa.hash-map-patterns`.

### `dsa.prefix-sums` — Prefix sums (and prefix sum + hash map)
- **Why:** This is the standard fallback when a sliding window fails because values can be negative. Subarray Sum Equals K (560) and Product of Array Except Self (238, in Blind 75) are canonical. A separate list category is rare, so the importance is [judgment → confirmed], but the pattern is ubiquitous inside "array" problems.
- **Interviewers probe:** O(1) range queries; the `count[prefix - k]` trick; seeding the map with `{0: 1}`; the 2-D prefix sum (inclusion–exclusion); the difference array for range updates.
- **Misconceptions:** forgetting the `{0:1}` seed, which misses subarrays that start at index 0; off-by-one between `P[i]` and `P[i+1]` conventions; inserting the current prefix before querying; 2-D inclusion–exclusion sign errors.
- **Animation:** An array row with a prefix row filling beneath it. A "range sum = P[r+1] − P[l]" highlight spans two cells. For 560, a hash-map panel tallies prefixes; at each step an arrow looks back for `P - k`, and every match lights up the subarray it represents. Examples: Range Sum Query (303), Subarray Sum Equals K (560), Product of Array Except Self (238: prefix and suffix products).
- **Prereqs:** `dsa.hash-map-patterns`.

### `dsa.binary-search` — Binary search: invariants and boundaries
- **Why:** NeetCode 7 (Blind 2: rotated-array search and rotated-array minimum). Repeatedly cited as an off-by-one minefield, with an entire LeetCode Discuss genre of "bulletproof templates". [src][list]
- **Interviewers probe:** lower_bound/upper_bound (the first index ≥ x); a rotated sorted array; searching a 2-D matrix; termination proof; overflow-safe mid.
- **Misconceptions** [src]: mixing the closed `[lo,hi]` and half-open `[lo,hi)` conventions within one function; infinite loops when `lo = mid` with floor division (round up instead: `mid = lo + (hi-lo+1)//2`); `(lo+hi)/2` overflow in fixed-width integers (not an issue in Python); returning `lo` vs `hi` vs `-1` inconsistently; rotated array: deciding which half is sorted with `<` vs `<=` when duplicates exist.
- **Animation:** An array with `lo`/`hi` brackets and a mid probe. The discarded half fades, and an invariant banner ("answer ∈ [lo, hi)") stays visible every step. Show the FFFFTTTT predicate view with a boundary marker, and the same search under both conventions side by side. Examples: Binary Search (704), Search Insert Position (35 = lower_bound), Search in Rotated Sorted Array (33), Find Minimum in Rotated Sorted Array (153).
- **Prereqs:** `dsa.big-o-analysis`.

### `dsa.binary-search-on-answer` — Binary search on the answer (parametric search)
- **Why:** It unlocks a family of medium/hard problems: "minimise the max" and "maximise the min". It has its own guides and templates on LeetCode Discuss and DEV. Planned first. [src]
- **Interviewers probe:** proving the feasibility predicate is monotone; choosing tight bounds (`lo = max(piles)` vs `1`; `hi = sum`); the complexity O(n log range); writing `feasible()` greedily.
- **Misconceptions** [src]: applying it to a non-monotone predicate; for minimisation, `hi` holds the answer, for maximisation, `lo` does (mixing these up is the classic bug); not rounding mid up for maximisation; integer ceil-division bugs in `feasible` (`(p + k - 1)//k`); bounds that exclude the answer.
- **Animation:** Two linked panels. Top: the answer axis (1…max) with `lo`/`hi`/`mid`. Bottom: a simulation of `feasible(mid)` on the real data (Koko eating hours per pile, ships filling by day). It returns ✓/✗, and the axis turns into a coloured FFFFTTTT strip. Examples: Koko Eating Bananas (875), Capacity To Ship Packages (1011), Split Array Largest Sum (410).
- **Prereqs:** `dsa.binary-search`.

### `dsa.stack` — Stack for matching and simulation
- **Why:** Valid Parentheses (20) is among the most-asked easy problems; NeetCode has 7 stack problems (Blind 1). It is also the gateway to the monotonic stack and iterative DFS. [list]
- **Interviewers probe:** using a stack whenever the most recent unmatched item matters; evaluating RPN; Min Stack in O(1) (a pairs stack); simulating recursion iteratively.
- **Misconceptions:** popping an empty stack; forgetting the final "stack must be empty" check; Min Stack keeping only one global min, when the min must be restored after a pop.
- **Animation:** A vertical stack column and an input tape. Each char pushes or pops, a match flashes, and a mismatch shows a red X. Min Stack: a twin column holding the min-so-far. Examples: Valid Parentheses (20), Min Stack (155), Evaluate RPN (150).
- **Prereqs:** `dsa.big-o-analysis`.

### `dsa.monotonic-stack` — Monotonic stack (next greater/smaller)
- **Why:** It is the standard O(n) answer to next-greater/previous-smaller problems, with a large LeetCode Discuss guide genre. Daily Temperatures (739) and Largest Rectangle (84) are frequent. [src]
- **Interviewers probe:** why it is O(n) amortized; which monotonic direction to keep; storing indices, not values; strict vs non-strict comparisons (equal elements, double counting in Sum of Subarray Minimums); circular arrays (iterate 2n).
- **Misconceptions** [src]: strict vs non-strict (next greater needs a non-increasing stack; next greater-or-equal needs a strictly decreasing one); storing values when the distance is needed; forgetting the leftover-stack flush (the sentinel trick in 84); off-by-one widths `i - stack[-1] - 1`.
- **Animation:** A bar chart of the array and a stack of index tokens. A new bar "knocks out" shorter tokens; each popped token draws an arrow to its next-greater element (the answer revealed at the pop). For 84, each pop draws the maximal rectangle for the popped bar, bounded by the new top and `i`. Examples: Daily Temperatures (739), Next Greater Element II (503), Largest Rectangle in Histogram (84).
- **Prereqs:** `dsa.stack`, `dsa.big-o-analysis`.

### `dsa.linked-list-techniques` — Linked lists: dummy head, reversal, merge
- **Why:** NeetCode 11 (Blind 6). Reverse List (206), Merge Two Lists (21) and Reorder List (143) are perennial, and LRU Cache builds on it. [list][src]
- **Interviewers probe:** iterative and recursive in-place reversal; using a dummy/sentinel to remove the head special case; removing the Nth node from the end in one pass; recursion space O(n).
- **Misconceptions:** losing the `next` reference before re-linking; returning the old head; not terminating the new tail (creating a cycle); null-pointer errors on `fast.next.next`.
- **Animation:** Nodes as boxes with arrows; the `prev/cur/next` pointer labels move; each re-link animates the arrow swinging. The dummy node appears in a muted tone. Examples: Reverse Linked List (206), Merge Two Sorted Lists (21), Remove Nth Node From End (19).
- **Prereqs:** `dsa.two-pointers`.

### `dsa.fast-slow-pointers` — Fast and slow pointers (Floyd)
- **Why:** A named Grokking pattern. Linked List Cycle (141), Middle of List (876), Find the Duplicate Number (287) and Happy Number (202) all use it. [src]
- **Interviewers probe:** *proving* that the pointers meet and why resetting one to the head finds the cycle entry (the distance argument: `a = k·c − b`); the O(1)-space alternative to a hash set; mapping array values to a "linked list" (287).
- **Misconceptions:** an incorrect loop guard (`while fast and fast.next`); moving both pointers at the same speed in phase 2 versus continuing at 2×; the even-length middle convention (first or second middle).
- **Animation:** A ρ-shaped list. A tortoise and a hare tick forward, with a distance-gap counter that shrinks by 1 per step inside the cycle. Phase 2 resets the tortoise to the head and both walk to the entry; labelled segments a, b, c show the equation. Examples: Linked List Cycle II (142), Middle of the Linked List (876), Find the Duplicate Number (287).
- **Prereqs:** `dsa.linked-list-techniques`.

### `dsa.recursion` — Recursion and the call stack
- **Why:** A prerequisite for trees, backtracking and memoised DP. Candidates who can't trace the call stack fail all three. [judgment → confirmed]
- **Interviewers probe:** base cases; returning values versus mutating shared state; stack depth (Python's default limit is ~1000); converting to iteration.
- **Misconceptions:** a missing or incorrect base case; recomputing overlapping subproblems (naive Fibonacci); mutating a shared list without copying when recording results.
- **Animation:** The call-stack column grows and shrinks alongside a recursion tree; return values flow back up the edges. Duplicate subtrees in Fibonacci are highlighted, foreshadowing memoisation. Examples: Fibonacci, Pow(x,n) (50: fast exponentiation), Maximum Depth of Binary Tree (104).
- **Prereqs:** `dsa.big-o-analysis`.

### `dsa.tree-dfs` — Binary tree DFS: traversals and "return info up"
- **Why:** Trees are the largest category in both lists (NeetCode 15, Blind 11), and a Blind poster reports trees as the most-seen topic. [list][src]
- **Interviewers probe:** pre-, in- and post-order and when to use each; a recursive helper that returns a tuple (height, balanced); the global-max pattern (Diameter, Max Path Sum, LC 124 in Blind 75); LCA; iterative traversal with a stack.
- **Misconceptions:** confusing "the path through a node" (which updates the global answer) with "the path returned to the parent" (one branch only) in 124/543; clamping negative gains to 0; counting nodes vs edges in diameter; null handling.
- **Animation:** Tree nodes light up in visit order with a traversal-order ribbon below. In post-order, each node displays the value returned to its parent and a separate global-best badge. Max Path Sum shows the "bend here" candidate vs the "return one arm" value. Examples: Invert Tree (226), Diameter of Binary Tree (543), Binary Tree Maximum Path Sum (124), LCA of Binary Tree (236).
- **Prereqs:** `dsa.recursion`.

### `dsa.tree-bfs` — Level-order traversal (tree BFS)
- **Why:** A named Grokking pattern. Level Order (102), Right Side View (199) and Serialize/Deserialize (297, in Blind 75) all use it. [src][list]
- **Interviewers probe:** level separation (snapshotting the queue size); zigzag order; right side view; min depth with early exit.
- **Misconceptions:** not freezing `len(queue)` before the inner loop, which mixes levels; using a Python list `pop(0)` (O(n)) instead of a deque; enqueueing null children.
- **Animation:** A queue strip under the tree. Each level is shaded as one band, a "level size = k" counter is frozen, and children flow into the back of the queue. Examples: Binary Tree Level Order Traversal (102), Right Side View (199), Zigzag Level Order (103).
- **Prereqs:** `dsa.tree-dfs` (or parallel with it).

### `dsa.bst` — Binary search tree properties
- **Why:** Validate BST (98), Kth Smallest (230) and LCA of a BST (235) are all in Blind 75. Interviewers test the global ordering invariant. [list]
- **Interviewers probe:** that in-order traversal yields sorted order; validating with (low, high) bounds; O(h) operations and that h can be O(n) when unbalanced; deletion with a successor; *conceptual* balancing (what AVL/RB trees guarantee, not code).
- **Misconceptions:** validating only `left < node < right` locally (the classic bug); duplicates policy; assuming O(log n) without balance; integer-min sentinel bugs (use `None`/±∞).
- **Animation:** A BST with an interval label `(lo, hi)` attached to each node as DFS descends. A node that violates its *ancestor's* bound flashes even though it satisfies its parent. Kth smallest: an in-order cursor with a counter. Examples: Validate BST (98), Kth Smallest in BST (230), LCA of BST (235).
- **Prereqs:** `dsa.tree-dfs`, `dsa.binary-search`.

### `dsa.heap-top-k` — Heaps and top-k
- **Why:** NeetCode 7 (Blind 1 + Merge k Lists + Find Median). It is the standard for "k largest/most frequent/closest", and LeetCode Discuss names Merge k Lists among the most frequent Meta problems. Planned first. [list][src]
- **Interviewers probe:** a min-heap of size k for the k *largest* (counter-intuitive); O(n log k) vs sort O(n log n) vs quickselect O(n) average; heapify is O(n), not O(n log n); the language API (Python `heapq` is a min-heap only, so negate for a max-heap; tuple tie-breaking).
- **Misconceptions:** using a max-heap of all n elements and popping k (correct but O(n + k log n)); comparing non-comparable objects in tuples (add a counter tie-breaker); thinking a heap is sorted; forgetting that bucket sort gives O(n) for Top K Frequent.
- **Animation:** An array-backed tree with a twin array view; sift-up and sift-down swaps animate along a path, and the heap invariant (parent ≤ child) is checked per edge. For top-k, a bounded "k-slot" heap evicts its min as larger items arrive. Bottom-up heapify shows why the work is O(n) (most nodes are near the leaves). Examples: Kth Largest Element (215), Top K Frequent Elements (347), K Closest Points (973).
- **Prereqs:** `dsa.big-o-analysis`, `dsa.tree-dfs` (tree shape only).

### `dsa.graph-bfs` — Graph BFS and shortest path in unweighted graphs and grids
- **Why:** Graphs make up NeetCode 13 (+6 advanced; Blind 6+1); BFS and DFS are agreed to matter most among graph topics. Number of Islands (200) and Rotting Oranges (994) are staples. Planned first. [list][src]
- **Interviewers probe:** BFS gives the shortest path in *unweighted* graphs (and why); multi-source BFS; grid neighbours; visited timing; when BFS beats DFS (shortest, level-by-level); implicit graphs (Word Ladder, 127).
- **Misconceptions:** marking a node visited on *dequeue* rather than *enqueue*, which lets duplicates flood the queue; forgetting bounds checks; using DFS for shortest path; not counting levels correctly in multi-source BFS (minute counting in 994).
- **Animation:** A grid or graph with a wavefront colouring by distance layer; the queue strip shows nodes with their distance labels. Multi-source: all sources light at t=0 and the waves merge. Examples: Number of Islands (200), Rotting Oranges (994), Word Ladder (127), Pacific Atlantic (417: BFS from the borders).
- **Prereqs:** `dsa.tree-bfs`, `dsa.hash-map-patterns`.

### `dsa.graph-dfs` — Graph DFS: components, flood fill, cycle detection
- **Why:** DFS is the largest graph tag in the Blind ROI article (250 problems), and Clone Graph (133) and Course Schedule (207) are in Blind 75. Could ship merged with `dsa.graph-bfs` as one "BFS/DFS" lesson, but the two invariants differ. [src][list]
- **Interviewers probe:** adjacency list vs matrix; recursive vs iterative DFS; three-colour (white/grey/black) cycle detection in *directed* graphs vs parent tracking in *undirected* graphs; deep copy with a map (Clone Graph); recursion depth on big grids.
- **Misconceptions:** using a plain visited set for directed cycle detection (it gives false positives on cross edges; the on-stack state is needed); forgetting disconnected components (the outer loop over all nodes); stack overflow on 10⁶-cell grids.
- **Animation:** A graph with node colours white→grey→black and a call-stack column. A back edge to a grey node flashes as a "cycle". Clone Graph: an old→new map panel fills as nodes are copied. Examples: Clone Graph (133), Number of Connected Components (323), Course Schedule (207, DFS version).
- **Prereqs:** `dsa.recursion`, `dsa.graph-bfs` (graph representation).

### `dsa.topological-sort` — Topological sort (Kahn's and DFS)
- **Why:** Grokking pattern #14; Course Schedule I/II (207/210) and Alien Dictionary (269, Blind 75) all use it. A Blind thread asks whether Meta needs it (the answer: it shows up via the course-schedule family). [src][list]
- **Interviewers probe:** detecting a cycle (processed count < V); the order's non-uniqueness; DFS reverse post-order; building edges from implicit constraints (comparing adjacent words in Alien Dictionary); the prefix edge case (`"abc"` before `"ab"` is invalid).
- **Misconceptions:** reversing the edge direction; forgetting nodes with no edges; in Alien Dictionary, adding edges beyond the first differing character, or missing the invalid-prefix case; thinking topological sort applies to undirected graphs.
- **Animation:** A DAG with in-degree badges, a zero-in-degree queue, and an output ribbon. Each pop decrements its neighbours' badges, and new zeros slide into the queue. A cycle variant ends with stuck nodes still holding in-degree > 0. Examples: Course Schedule II (210), Alien Dictionary (269), Parallel Courses / min semesters (1136, levelled Kahn's).
- **Prereqs:** `dsa.graph-dfs`, `dsa.graph-bfs`.

### `dsa.backtracking` — Backtracking: subsets, permutations, combinations
- **Why:** NeetCode 9 (Blind 2: Combination Sum, Word Search). Universally listed, and its exponential complexity is a classic probe. [list][src]
- **Interviewers probe:** the choose → explore → un-choose template; pruning; duplicates (sort, then skip `i > start and nums[i]==nums[i-1]`); complexity (subsets O(n·2ⁿ), permutations O(n·n!)); reusing elements (passing `i` vs `i+1`).
- **Misconceptions:** appending a reference to the mutable path instead of a copy; forgetting to undo (pop or unmark) the choice; the skip-duplicates condition placed at the wrong depth (`i > start`, not `i > 0`); Word Search not restoring the cell.
- **Animation:** A decision tree grows depth-first next to a "path" chip row. Each choose/un-choose animates a chip on and off; pruned branches are cut in grey; recorded results drop into a results tray. Examples: Subsets (78), Permutations (46), Combination Sum (39), Word Search (79).
- **Prereqs:** `dsa.recursion`.

### `dsa.dp-fundamentals` — DP fundamentals: state, transition, memo vs tabulation (1-D)
- **Why:** DP is the largest technique tag on LeetCode (383 per the Blind article) and makes up NeetCode 1-D 12 (Blind 10). It is the topic candidates report struggling with most; the advice is "recursion first, then memoise, then tabulate", plus "understand, don't memorise recurrences". [src][list]
- **Interviewers probe:** defining the state in words; the recurrence; base cases; the evaluation order; space optimisation to O(1) rolling variables; top-down vs bottom-up trade-offs.
- **Misconceptions:** jumping straight to a table without a state definition; wrong base cases (dp[0] meaning); iterating in the wrong order so dependencies are not ready; in House Robber, thinking you must alternate houses.
- **Animation:** Side by side: the recursion tree with memo hits greying out duplicate subtrees, and a 1-D table filling left to right. Dependency arrows from `dp[i-1]`, `dp[i-2]` light up per cell. Finally, the table collapses to two rolling variables. Examples: Climbing Stairs (70), House Robber (198), Decode Ways (91).
- **Prereqs:** `dsa.recursion`.

### `dsa.dp-knapsack` — Knapsack family: 0/1, unbounded and counting
- **Why:** Coin Change (322) is in Blind 75, Partition Equal Subset Sum (416) and Target Sum (494) are frequent, and Combination Sum IV is in Blind 75. Codeforces/LeetCode writers describe "seeing a new problem as knapsack" as the breakthrough. [src][list]
- **Interviewers probe:** 0/1 vs unbounded; the 1-D optimisation (iterate capacity **descending** for 0/1, **ascending** for unbounded); counting combinations vs permutations (the loop-order swap: Coin Change II (518) vs Combination Sum IV (377)); min-coins initialised to ∞.
- **Misconceptions:** the wrong iteration direction, which silently turns 0/1 into unbounded; initialising min-coins with 0 instead of ∞; mixing up combination and permutation counts; Target Sum: forgetting the `(sum+target)` parity and range checks.
- **Animation:** An items × capacity 2-D table filling row by row with "take / skip" arrows. Then the 1-D compression, showing *why* descending order reads the previous row's values (unchanged cells are highlighted). The loop-order swap demo shows the 518 and 377 counts diverging on the same coins. Examples: Coin Change (322), Partition Equal Subset Sum (416), Coin Change II (518) vs Combination Sum IV (377).
- **Prereqs:** `dsa.dp-fundamentals`.

### `dsa.dp-two-sequences` — 2-D DP: grids and two-sequence DP (LCS, edit distance)
- **Why:** NeetCode 2-D DP has 11 problems (Blind 2: Unique Paths and LCS); Edit Distance (72) and Word Break (139, in Blind 75) are classics. [list]
- **Interviewers probe:** defining `dp[i][j]` over prefixes; the three transitions in edit distance; reconstructing the actual answer; O(min(m,n)) space with rolling rows; grid-path DP with obstacles.
- **Misconceptions:** confusing the index offset (`dp` is (m+1)×(n+1) and `s[i-1]`); an incorrect first row/column initialisation; rolling-row optimisation overwriting the diagonal value still needed (save `prev_diag`).
- **Animation:** A grid with string A along the top and string B down the side; cells fill row-major. Each cell shows arrows from its three neighbours (diagonal = match/replace, up = delete, left = insert), with the chosen one bold. The backtrace path lights up at the end. Examples: Unique Paths (62), Longest Common Subsequence (1143), Edit Distance (72).
- **Prereqs:** `dsa.dp-fundamentals`.

### `dsa.intervals` — Intervals: sort, merge and sweep
- **Why:** NeetCode 6 (Blind 5: Insert, Merge, Non-overlapping, Meeting Rooms I/II). A 2025 LeetCode Discuss recap lists Merge Intervals as repeated at Amazon, Meta and Stripe. [list][src]
- **Interviewers probe:** sort by start (merge) vs by end (max non-overlapping, greedy); the overlap condition `a.start <= b.end` (are touching intervals overlapping?); Meeting Rooms II via a min-heap of end times or a sweep line of +1/−1 events; Insert Interval in O(n) without re-sorting.
- **Misconceptions:** sorting by the wrong key; extending with `b.end` instead of `max(a.end, b.end)` (nested intervals); the end-equals-start convention, which is problem-specific; in the sweep line, process end events before start events at equal times when touching intervals don't conflict.
- **Animation:** A timeline with horizontal bars sorted by start; a "current merged" bar stretches or closes. A sweep-line cursor moves with a live "rooms in use" counter and the min-heap of end times beside it. Examples: Merge Intervals (56), Non-overlapping Intervals (435), Meeting Rooms II (253).
- **Prereqs:** `dsa.heap-top-k` (for rooms), `dsa.big-o-analysis`.

### `dsa.lru-cache` — LRU cache (hash map + doubly linked list)
- **Why:** 1point3acres names LRU Cache among the most common Meta SDE onsite questions; it is the archetypal "design a data structure" question. [src][judgment → revised: promoted from Tier 2; LRU Cache is among the most common product-company coding/LLD-lite questions for SDE-2, and it is the only 'design a data structure' lesson]
- **Probes:** O(1) get/put; why a doubly linked list (O(1) unlink); sentinels; LFU as a follow-up; thread-safety talk; language shortcuts (`OrderedDict.move_to_end`), which interviewers often disallow.
- **Misconceptions:** a singly linked list (O(n) removal); not updating recency on `get`; evicting before checking for an existing key on `put`; forgetting to delete the evicted key from the map.
- **Animation:** A hash-map panel whose arrows point into a DLL between head and tail sentinels; a get moves its node to the front; a capacity overflow evicts the node at the tail and deletes its map key. Examples: LRU Cache (146); a stretch walk-through of LFU Cache (460).
- **Prereqs:** `dsa.linked-list-techniques`, `dsa.hash-map-patterns`.

---

## 3. Tier 2: strong (16)

### `dsa.greedy` — Greedy choice and exchange arguments
- **Why:** NeetCode 8 (Blind 2: Jump Game, Maximum Subarray). Greedy is the third-largest LeetCode tag (248), though AlgoMonster calls it "low ROI" because its correctness needs proofs. [list][src]
- **Probes:** justifying greedy (exchange argument / "stays ahead"), counterexamples where greedy fails (coin change with arbitrary denominations), Kadane's algorithm as greedy/DP.
- **Misconceptions:** assuming greedy works without proof; Kadane with all-negative arrays (initialise to `nums[0]`, not 0).
- **Animation:** Jump Game: a "farthest reachable" frontier sweeps right; Kadane: a running sum that resets, with a best-so-far marker. Examples: Maximum Subarray (53), Jump Game (55), Gas Station (134).
- **Prereqs:** `dsa.dp-fundamentals`, `dsa.intervals`.

### `dsa.union-find` — Union-find (disjoint set union)
- **Why:** Opinions are mixed: one Blind commenter says it is "rare, BFS/DFS can do it", but others report it in Google onsites, where interviewers dig into path compression and union by rank. AlgoMonster calls it secondary but real. Number of Connected Components (323) and Graph Valid Tree (261) are in Blind 75 and solvable with it. [src][list]
- **Probes:** the complexity, near-constant O(α(n)) amortized with *both* path compression and union by rank or size (O(log n) with only one); dynamic connectivity (edges arriving online) as the reason to prefer it over BFS; Redundant Connection.
- **Misconceptions:** comparing `x == y` instead of `find(x) == find(y)`; union by attaching nodes instead of roots; claiming O(1) without stating amortized/α.
- **Animation:** A forest of parent arrows. `find` walks up to the root, then path compression re-points every visited node directly to the root; rank badges decide which root gets attached. A components counter decrements on each successful union. Examples: Number of Connected Components (323), Redundant Connection (684), Accounts Merge (721).
- **Prereqs:** `dsa.graph-dfs`, `dsa.big-o-analysis`.

### `dsa.dijkstra` — Dijkstra's shortest paths
- **Why:** The core of NeetCode's "Advanced Graphs" (Network Delay Time, 743; Swim in Rising Water, 778; Cheapest Flights, 787 is a variant). Mixed frequency reports, but cited in Google interviews. [src][list]
- **Probes:** why negative edges break it; lazy deletion (skipping stale heap entries) and the complexity O((V+E) log V) with a binary heap; BFS vs 0-1 BFS vs Dijkstra; Cheapest Flights with K stops needs a modified state (node, stops) or Bellman-Ford.
- **Misconceptions:** not skipping stale entries (`if d > dist[u]: continue`); marking visited at push time; using it with negative weights; on 787, plain Dijkstra pruning by distance alone gives wrong answers.
- **Animation:** A weighted graph with tentative-distance badges and the heap strip beside it. Relaxations animate an edge and the badge decreasing; a settled node locks. Stale heap entries appear and are discarded on pop. Examples: Network Delay Time (743), Path With Minimum Effort (1631), Swim in Rising Water (778).
- **Prereqs:** `dsa.graph-bfs`, `dsa.heap-top-k`.

### `dsa.trie` — Trie (prefix tree)
- **Why:** NeetCode Tries 3 = Blind 3 (Implement Trie, Add & Search Words, Word Search II). Autocomplete-style questions are common. [list]
- **Probes:** node layout (array[26] vs hash map); an `isEnd` flag vs a terminal word; complexity O(L) per op; Word Search II pruning (removing found words, pruning empty nodes).
- **Misconceptions:** treating "prefix exists" as "word exists"; wildcard `.` search not backtracking over all children; memory blow-up with fixed 26-arrays for Unicode input.
- **Animation:** Characters insert as a path of nodes with an end-flag ring; search walks the path with a cursor; wildcard search fans out into branches. Examples: Implement Trie (208), Design Add and Search Words (211), Word Search II (212).
- **Prereqs:** `dsa.tree-dfs`, `dsa.hash-map-patterns`.

### `dsa.two-heaps` — Two heaps (running median)
- **Why:** A Grokking pattern; Find Median from Data Stream (295) is in Blind 75. [src][list]
- **Probes:** the balancing invariant (sizes differ by ≤ 1, max(low) ≤ min(high)); sliding window median (lazy deletion); IPO (502).
- **Misconceptions:** adding to one heap without cross-transferring; Python max-heap negation sign errors; mishandling even counts.
- **Animation:** Two triangles facing each other (a max-heap for the low half, a min-heap for the high half), with each number routed in and balanced; a median pointer shows between the tops. Examples: Find Median from Data Stream (295), IPO (502).
- **Prereqs:** `dsa.heap-top-k`.

### `dsa.k-way-merge` — K-way merge
- **Why:** A Grokking pattern; Merge k Sorted Lists (23) is in Blind 75 and is a frequent Meta question. [list][src]
- **Probes:** a heap of k heads for O(N log k) vs divide-and-conquer pairwise merging; Kth Smallest in a Sorted Matrix; Smallest Range Covering K Lists.
- **Misconceptions:** pushing all N elements (O(N log N)); tie-breaking crashes when comparing ListNodes in Python; sequential merging, which is O(N·k).
- **Animation:** k sorted lanes feed a heap of their front elements; the min pops to the output ribbon and its lane advances. Examples: Merge k Sorted Lists (23), Kth Smallest Element in Sorted Matrix (378).
- **Prereqs:** `dsa.heap-top-k`, `dsa.linked-list-techniques`.

### `dsa.quickselect` — Quickselect and partitioning
- **Why:** A frequent follow-up on Kth Largest (215) and K Closest Points (973) ("can you beat O(n log k)?"). Partitioning also underpins Sort Colors (75, Dutch flag). [judgment → confirmed: keep Tier 2 as a short lesson; usually a follow-up, not a lead question]
- **Probes:** average O(n) vs worst O(n²); random pivots; Lomuto vs Hoare; three-way partition for duplicates.
- **Misconceptions:** infinite recursion on all-equal arrays with two-way partitioning; k vs n−k index conversion; using a fixed first-element pivot on sorted input.
- **Animation:** Partition pointers sweep with the pivot highlighted; "≤ pivot | unknown | > pivot" zones grow; recursion continues on only one side, the other fades. Examples: Kth Largest Element (215), Sort Colors (75), K Closest Points (973).
- **Prereqs:** `dsa.two-pointers`, `dsa.heap-top-k`.

### `dsa.sorting-fundamentals` — Sorting: merge sort, stability, counting/bucket
- **Why:** Sorting is the second-largest technique tag (253 problems). Merge sort underlies inversion counting and Sort List (148), and bucket sort gives O(n) Top K Frequent. Interviewers rarely ask you to implement quicksort from scratch, but ask about the trade-offs. [src][judgment → confirmed]
- **Probes:** the O(n log n) comparison lower bound; stability; built-in sort algorithms (Timsort in Python and for Java objects; dual-pivot quicksort for Java primitives); custom comparators (Largest Number, 179).
- **Misconceptions:** a comparator that violates transitivity; thinking any sort is in place and stable; believing counting sort beats O(n log n) for an unbounded key range.
- **Animation:** Merge sort's split tree and merging two runs with two pointers; a counting-sort histogram fill. Examples: Sort an Array (912), Sort List (148), Largest Number (179).
- **Prereqs:** `dsa.recursion`, `dsa.two-pointers`.

### `dsa.monotonic-deque` — Monotonic deque (sliding window max/min)
- **Why:** Sliding Window Maximum (239) is in NeetCode 150. The deque combines the window and monotonic-stack ideas. [list]
- **Probes:** O(n) amortized; storing indices; evicting expired indices from the front; Shortest Subarray with Sum ≥ K (862: a deque over prefix sums, for when negatives break a plain window).
- **Misconceptions:** forgetting front expiry (`dq[0] <= i - k`); storing values instead of indices; outputting before the window is full.
- **Animation:** A window bracket over bars, with a deque strip of indices that pops from the back when a taller bar arrives and from the front when an index leaves the window. Examples: Sliding Window Maximum (239), Shortest Subarray with Sum at Least K (862).
- **Prereqs:** `dsa.sliding-window`, `dsa.monotonic-stack`.

### `dsa.dp-lis` — Longest increasing subsequence (O(n²) and O(n log n))
- **Why:** LIS (300) is in Blind 75; Russian Doll Envelopes (354) is the classic follow-up. [list]
- **Probes:** O(n²) DP vs patience sorting with binary search; that `tails` is *not* the LIS itself; strict vs non-strict (bisect_left vs bisect_right); reconstructing the sequence.
- **Misconceptions:** returning `tails` as the subsequence; in Russian Doll, sorting the second key ascending instead of descending.
- **Animation:** A `tails` array whose cells get overwritten via binary search (piles of cards), compared with the O(n²) table. Examples: LIS (300), Russian Doll Envelopes (354).
- **Prereqs:** `dsa.dp-fundamentals`, `dsa.binary-search`.

### `dsa.dp-state-machine` — State-machine DP (stock problems)
- **Why:** Best Time to Buy and Sell Stock (121) is the most iconic Blind 75 easy question; the cooldown/fee/k-transactions variants are a family. [list][judgment → confirmed: very common at Indian product companies]
- **Probes:** modelling hold/sold/rest states; transitions per day; generalising to k transactions.
- **Misconceptions:** using today's updated state inside the same day's transition; "min so far" being enough for multi-transaction variants.
- **Animation:** State nodes (hold, sold, rest) with transition arrows, plus a day-by-day table of values per state. Examples: Best Time to Buy and Sell Stock (121), with Cooldown (309), with Fee (714).
- **Prereqs:** `dsa.dp-fundamentals`.

### `dsa.palindromes` — Palindromes: expand around centre and interval DP
- **Why:** Longest Palindromic Substring (5) and Palindromic Substrings (647) are in Blind 75; Palindrome Partitioning (131) is in NeetCode 150. [list]
- **Probes:** 2n−1 centres (odd and even); O(n²) expansion vs O(n²) DP `isPal[i][j]` with fill order by length; Manacher's is O(n) but rarely expected.
- **Misconceptions:** missing even-length centres; filling the interval DP row-major instead of by length or bottom-up `i`.
- **Animation:** Two pointers expanding outward from each centre; an upper-triangular table filling diagonal by diagonal. Examples: Longest Palindromic Substring (5), Palindromic Substrings (647).
- **Prereqs:** `dsa.two-pointers`, `dsa.dp-two-sequences`.

### `dsa.bit-manipulation` — Bit manipulation essentials
- **Why:** NeetCode 7 (Blind 5: Sum of Two Integers, Number of 1 Bits, Counting Bits, Missing Number, Reverse Bits). These are small and low-cost, but frequent as easy warm-ups. [list]
- **Probes:** XOR cancellation; `n & (n-1)` clears the lowest set bit; `x & -x`; masks; Python's unbounded ints (masking with `0xFFFFFFFF` for 32-bit semantics).
- **Misconceptions:** sign handling in Sum of Two Integers in Python (infinite loop without a mask); operator precedence (`&` vs `==` in C/Java).
- **Animation:** 8- or 32-bit rows with each operation animated bitwise; `n & (n-1)` erasing bits one per step with a counter. Examples: Single Number (136), Number of 1 Bits (191), Counting Bits (338), Missing Number (268).
- **Prereqs:** `dsa.big-o-analysis`.

### `dsa.matrix-traversal` — Matrix manipulation: spiral, rotate, in-place marking
- **Why:** Blind 75 has a "Matrix" group of 4 (Set Matrix Zeroes, Spiral Matrix, Rotate Image, Word Search); NeetCode places it under Math & Geometry (8). [list]
- **Probes:** boundary shrinking in spiral order; rotation = transpose + reverse rows; O(1)-space marking using the first row/column.
- **Misconceptions:** double-visiting the last row or column in spiral order for non-square matrices; overwriting the first-row markers before reading them (Set Matrix Zeroes).
- **Animation:** A boundary box (top/bottom/left/right) shrinking as a cursor spirals; rotation shown as a transpose flip then a mirror. Examples: Spiral Matrix (54), Rotate Image (48), Set Matrix Zeroes (73).
- **Prereqs:** `dsa.two-pointers`.

### `dsa.tree-construction` — Building and serializing trees
- **Why:** Construct from Preorder+Inorder (105) and Serialize/Deserialize (297) are both in Blind 75. [list]
- **Probes:** why pre+in determines the tree uniquely (with unique values) but pre+post does not; an index map for O(n); a null-marker encoding.
- **Misconceptions:** O(n²) from slicing arrays or using `index()`; mismatched subtree-size arithmetic.
- **Animation:** A preorder cursor picks the root; inorder splits into left and right ranges; the tree assembles recursively. Examples: Construct Binary Tree from Preorder and Inorder (105), Serialize and Deserialize Binary Tree (297).
- **Prereqs:** `dsa.tree-dfs`, `dsa.hash-map-patterns`.

### `dsa.cyclic-sort` — Cyclic sort / index-as-hash
- **Why:** A Grokking pattern for the "1..n missing/duplicate" family (First Missing Positive, 41, is a hard classic). It overlaps with Missing Number in bit manipulation. [src]
- **Probes:** O(n) time with O(1) space by swapping each value to its home index; negation marking.
- **Misconceptions:** an infinite swap loop on duplicates (check `nums[nums[i]-1] != nums[i]`); off-by-one between 0- and 1-based home indices.
- **Animation:** Values hop to their home slots with swap arcs; a misplaced slot reveals the answer. Examples: Missing Number (268), Find All Duplicates (442), First Missing Positive (41).
- **Prereqs:** `dsa.hash-map-patterns`.

---

## 4. Tier 3: niche/optional (7)

Teach these at concept level (what, when and the complexity), with shorter lessons. They come up in harder Google rounds or as "do you know X?" checks.

| ID | Title | Why it is niche | Animation angle / example |
|---|---|---|---|
| `dsa.graph-modeling` | Modelling problems as graphs (implicit graphs, state-space BFS) | [judgment → revised: demoted from Tier 2; Word Ladder is already inside `dsa.graph-bfs`, so this is a short chapter-style lesson, not a standalone must-learn] Open the Lock (752), Bus Routes (815); bidirectional BFS and (position, mask) state are the extras. | A real puzzle morphs into nodes and edges, then BFS layers; two wavefronts meeting. |
| `dsa.segment-tree` | Segment tree | Blind threads: "rarely asked… the interviewer probably wants to fail you", but reported at Google, Amazon and Indeed; often the interviewer only asks for the interface and complexity. [src] | Range-split tree, query covering O(log n) nodes, point update path; Range Sum Query – Mutable (307). |
| `dsa.fenwick-tree` | Fenwick / binary indexed tree | The lighter alternative for prefix sums with updates; `i & -i` jumps. [judgment → confirmed] | Index-jump arrows; Count of Smaller Numbers After Self (315). |
| `dsa.mst` | Minimum spanning tree (Kruskal / Prim) | Blind threads ask "ever had Prim's in an interview?", and the answers are mostly no; Kruskal reuses union-find. [src] | Edges sorted, union-find accept/reject; Min Cost to Connect All Points (1584). |
| `dsa.shortest-paths-advanced` | Bellman-Ford, Floyd-Warshall, 0-1 BFS | Blind: Floyd-Warshall is "not as common as DFS/BFS and Dijkstra/Bellman-Ford". Bellman-Ford with k rounds solves Cheapest Flights (787). [src] | Relaxation rounds table; the 0-1 BFS deque; LC 787, 1368. |
| `dsa.string-matching` | KMP / Rabin-Karp rolling hash | Usually `indexOf` is acceptable; a rolling hash shows up in Repeated DNA (187) and Longest Duplicate Substring (1044). [judgment → confirmed: KMP shows up mainly in service-company/campus-style rounds] | Failure-function array; a sliding hash window. |
| `dsa.randomized-algorithms` | Reservoir sampling, Fisher–Yates, rejection sampling | Occasional at Google and Meta (Random Pick with Weight, 528, is fairly common; it uses prefix sums and binary search). [judgment → confirmed: reservoir sampling is the realistic one] | A probability bar per item as the stream advances. |

---

## 5. Fluff / skip list

- **Moved to Skip in the 2026-11-28 review (too advanced for the 20-50 LPA audience):** `dsa.dp-bitmask` (hard-round only), `dsa.dp-intervals` (burst balloons / matrix chain; Hard-tier), `dsa.bridges-articulation` (Tarjan; rare), `dsa.eulerian-path` (Hierholzer; one problem, 332). These IDs were only proposals, none published.

- **Implementing red-black or AVL trees:** Blind anecdotes say they are almost never asked to code; know the guarantees (O(log n) height) and that TreeMap/`std::map` are red-black trees, and nothing more. [src]
- **B-tree / B+-tree implementation:** this belongs in the SQL/DB domain (`sql.b-tree-index`), not DSA coding.
- **Max-flow / min-cut, bipartite matching (Hopcroft–Karp):** a Blind thread exists asking if they are ever asked; essentially never in SWE interviews. [src]
- **Skip lists, splay trees, treaps, Fibonacci heaps:** a theory curiosity; zero interview ROI.
- **Suffix arrays/trees, Aho-Corasick, Manacher:** competitive-programming territory; mention Manacher only as the O(n) footnote in `dsa.palindromes`.
- **Heavy-light decomposition, binary-lifting LCA, Mo's algorithm, persistent segment trees, lazy-propagation depth:** competitive programming only.
- **Computational geometry (convex hull, line sweep intersection):** rare outside niche companies.
- **Sprague-Grundy / game theory, number theory beyond GCD/modular exponentiation:** rare; Pow(x,n) is covered under recursion.
- **A memorised zoo of sorting algorithms (shell, comb, cocktail, radix internals):** explain the trade-offs in `dsa.sorting-fundamentals`, but don't make separate concepts.
- **Hundreds of individual LeetCode problems as concepts:** problems are worked examples inside pattern concepts, plus optional `dsa.q.*` recall questions; never top-level concepts.
- **"Linked list implementation from scratch" / "array basics" as standalone lessons:** too basic; fold them into `dsa.linked-list-techniques` and `dsa.big-o-analysis`.

---

## 6. Recommended learning order

Each item appears after all of its prerequisites; the five patterns marked * are the planned first builds.

1. `dsa.big-o-analysis`
2. `dsa.hash-map-patterns`
3. `dsa.two-pointers` *
4. `dsa.sliding-window` *
5. `dsa.prefix-sums`
6. `dsa.binary-search`
7. `dsa.binary-search-on-answer` *
8. `dsa.stack`
9. `dsa.monotonic-stack`
10. `dsa.linked-list-techniques`
11. `dsa.fast-slow-pointers`
12. `dsa.recursion`
13. `dsa.tree-dfs`
14. `dsa.tree-bfs`
15. `dsa.bst`
16. `dsa.heap-top-k` *
17. `dsa.intervals`
18. `dsa.graph-bfs` *
19. `dsa.graph-dfs` *
20. `dsa.topological-sort`
21. `dsa.backtracking`
22. `dsa.dp-fundamentals`
23. `dsa.dp-knapsack`
24. `dsa.dp-two-sequences`
25. `dsa.lru-cache`
— Tier 2 —
26. `dsa.greedy`
27. `dsa.two-heaps`
28. `dsa.k-way-merge`
29. `dsa.quickselect`
30. `dsa.monotonic-deque`
31. `dsa.trie`
32. `dsa.union-find`
33. `dsa.dijkstra`
34. `dsa.tree-construction`
35. `dsa.dp-lis`
36. `dsa.dp-state-machine`
37. `dsa.palindromes`
38. `dsa.sorting-fundamentals`
39. `dsa.bit-manipulation`
40. `dsa.matrix-traversal`
41. `dsa.cyclic-sort`
— Tier 3 (any order) — `dsa.graph-modeling`, `dsa.shortest-paths-advanced`, `dsa.mst`, `dsa.segment-tree`, `dsa.fenwick-tree`, `dsa.string-matching`, `dsa.randomized-algorithms`.

**Build-order note.** The planned first set is two pointers, sliding window, binary search on answer, BFS/DFS and heaps. Those lessons reference `dsa.big-o-analysis`, `dsa.hash-map-patterns`, `dsa.binary-search`, `dsa.recursion` and `dsa.tree-bfs` as prerequisites, so author at least short versions of those first.

**Primitive needs (inferred).** The engine will likely need these primitives: array-with-pointers, bracket/window, hash-table panel, stack/queue/deque strips, tree (with an array twin for heaps), graph with node states, DP grid with dependency arrows, timeline bars, and a decision tree.

---

## 7. Sources

Consulted through WebSearch result summaries. WebFetch was blocked for teamblind.com and techinterviewhandbook.org; the URLs below are where each claim comes from.

- https://www.teamblind.com/blog/top-leetcode-patterns-coding-interview-questions/ — the "14 patterns" (Grokking/Fahim ul Haq) framing; Sliding Window #1 … Topological Sort #14.
- https://leetcode.com/discuss/post/4039411/14-Patterns-to-Ace-Any-Coding-Interview-Question/ — LeetCode Discuss mirror of the 14 patterns.
- https://www.educative.io/blog/coding-interview-leetcode-patterns — Grokking's pattern count has grown to 28, so counts vary by edition.
- https://www.teamblind.com/blog/top-leetcode-patterns-to-use-for-faang-coding-interviews// (also https://hackernoon.com/top-leetcode-patterns-for-faang-coding-interviews) — LeetCode tag counts: DP 383, Sorting 253, Greedy 248, DFS 250, Array 1142, String 549.
- https://www.teamblind.com/post/most-frequently-asked-leetcode-patterns-swxk3fey — anecdote: trees seen most, then DP.
- https://www.teamblind.com/blog/the-blind-75-guide-the-ultimate-coding-interview-prep-resource/ — the origin of Blind 75 (Yangshun Tay, 2018).
- https://www.scribd.com/document/894381025/75 — Blind 75 topic grouping (Arrays & Hashing … Intervals).
- https://www.techinterviewhandbook.org/grind75/about — Grind 75 is selected from 169 questions by popularity, frequency, topic and rating.
- https://www.techinterview.org/post/3233474682/leetcode-patterns-by-frequency/ — compares Top 75, Blind 75 and NeetCode 150; the per-topic counts Trees 15 vs 11 and DP-1D 12 vs 10 came through it.
- https://waggertron.github.io/tech-learning/topics/cs/leetcode-150/ and https://www.finalroundai.com/blog/neetcode-150 — NeetCode 150 structure (~18 categories; difficulty mix).
- https://dev.to/codeintuition/i-mapped-450-faang-problems-amazon-google-and-meta-dont-test-the-same-dsa-patterns-38df — 7 patterns are universal across 6+ companies; company mixes differ.
- https://leetcode.com/discuss/post/7417074/ — 2025 recap: Merge Intervals is repeated at Amazon, Meta and Stripe.
- https://www.1point3acres.com/interview/problems/post/7130777 — common Meta SDE questions include LRU Cache and Merge k Lists.
- https://www.educative.io/blog/grind-75-vs-leetcode-patterns-for-meta-coding-interviews — none of Meta's top-10 tagged problems are in Grind 75 (company tags matter).
- https://dglearning.substack.com/p/the-12-coding-patterns-that-cover — the hash-map "50–60% of solutions" claim (unaudited).
- https://igotanoffer.com/en/advice/last-minute-coding-interview-prep — "hash maps are the most versatile data structure".
- https://www.teamblind.com/post/are-segment-trees-fair-game-for-interviews-0ovrfxzg, https://www.teamblind.com/post/is-it-worth-learning-segment-trees-for-interviews-zkgykjg4, https://www.teamblind.com/post/segment-trees-in-g-interviews-kuri8uoe — segment trees: rare, but reported at Google and Amazon; often interface-level only.
- https://www.teamblind.com/post/ever-had-segment-trees-prims-bbst-in-an-interview-jeawpyy1 — Prim's and BBSTs rarely asked.
- https://www.teamblind.com/post/how-often-do-you-get-asked-maxflow-min-cut-union-find-algos-in-interviews-4yzqcnew — union-find "multiple times recently" vs "very rare".
- https://www.teamblind.com/post/do-i-need-union-find-for-google-interview-ovjjdizt — union-find in a Google onsite.
- https://leetcode.com/discuss/post/8546037/google-2026-interviews-8-leetcode-proble-6c8a/ — Google interviewers probe path compression and union by rank.
- https://algo.monster/problems/stats — union-find and weighted graphs are rare but real; greedy is low ROI because it needs proofs.
- https://www.teamblind.com/post/floyd-warshall-union-find-etc-jdjoctqe — Floyd-Warshall is less common than BFS/DFS and Dijkstra/Bellman-Ford.
- https://www.teamblind.com/post/have-you-ever-gotten-a-self-balancing-tree-question-in-an-interview-izwwaix6 and https://www.teamblind.com/post/red-black-trees-for-interviews-lu5rrbwu — RB/AVL: concepts yes, implementation almost never.
- https://leetcode.com/discuss/post/2371234/an-opinionated-guide-to-binary-search-co-1yfw/ — binary search template; min → hi holds the answer, max → lo.
- https://dev.to/alex_hunter_44f4c9ed6671e/binary-search-on-answer-the-pattern-that-unlocks-hard-problems-iil — the monotone-feasibility requirement; Koko (875) and Ship (1011).
- https://leetcode.com/discuss/study-guide/2347639/A-comprehensive-guide-and-template-for-monotonic-stack-based-problems — monotonic stack types (strict vs non-strict), with a problem list.
- https://leetcode.com/discuss/study-guide/2703748/Monotonic-stack-study-summary/ — the 456 / 853 recommendations.
- https://interviewing.io/sliding-window-interview-questions and https://dev.to/alex_hunter_44f4c9ed6671e/sliding-window-keeps-breaking-use-this-debug-checklist-122e — sliding-window mistakes (forgetting to shrink, stale state, `r-l+1`).
- https://techinterview.org/sliding-window-two-pointer-patterns/ — the shrink rule: "shortest" shrinks while valid, "longest" shrinks while invalid; confusing the two patterns.
- https://leetcode.com/discuss/general-discussion/712010/The-ART-of-Dynamic-Programming-An-Intuitive-Approach — DP pedagogy: recursion, then memoisation, then tabulation.
- https://www.teamblind.com/post/what-finally-made-dynamic-programming-click-for-you-vjahxsyy — DP as the commonly reported struggle.
- https://leetcode.com/discuss/study-guide/1490172/dynamic-programming-is-simple — "understand, don't memorise recurrences".
- https://github.com/seanprashad/leetcode-patterns (via https://ossinsight.io/analyze/seanprashad/leetcode-patterns) — a pattern list derived from Blind 75 plus the 14 patterns.
