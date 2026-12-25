**Union-find** (also called a **disjoint set**) keeps track of which elements belong to the same group while connections keep arriving. It answers "are a and b connected?" and "connect a and b", both quickly.

Why care: "number of connected components", "does this new edge create a cycle?" (Redundant Connection) and merging accounts all use it. Breadth-first or depth-first search would have to re-run after every new edge; union-find just updates.

**The idea: every group is a tree of parent pointers.** An array `parent` stores, for each element, another element of its group. Following parents upward always ends at the **root**, an element that is its own parent. The root is the group's name.

```python
parent = list(range(6))          # each element starts as its own root

def find(x):
    while parent[x] != x:        # follow parent pointers up
        x = parent[x]
    return x                     # the root names the group

def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb:
        return False             # already in one group
    parent[rb] = ra              # link root under root
    return True

union(0, 1); union(2, 3); union(1, 3)
print(parent)                    # [0, 0, 0, 2, 4, 5]
print(find(3) == find(1))        # True: connected
print(find(0) == find(4))        # False
print(union(1, 2))               # False: would close a cycle
```

**find(x)** walks up from x until it reaches an element that is its own parent: the root.

**union(a, b)** finds both roots. If they differ, it points one **root** at the other, and the two whole groups merge in one step. A common mistake is linking a and b themselves (`parent[b] = a`): that would cut b away from the rest of its group. In the example, `union(1, 3)` sets `parent[2] = 0`, joining 3's root 2 under 1's root 0, so {0, 1} and {2, 3} become one group.

**Connected?** a and b are in the same group exactly when `find(a) == find(b)`. Comparing the elements themselves, or their direct parents, is wrong: 3's parent is 2, yet 3 is connected to 1.

**Cycles.** If `union(a, b)` finds the same root for both, a and b were already connected, so the edge a – b would close a cycle. The number of groups is the number of elements minus the successful unions.

**Cost.** Both operations cost the height of the tree. Linked carelessly, a tree can become a long chain, so one find costs O(n). Two small fixes, path compression and union by rank, make it nearly O(1) on average; they are the next concept.

> "Union-find stores a parent per element; following parents reaches the root, which names the group. find walks to the root, union links one root under the other, and a, b are connected iff find(a) == find(b). With path compression and union by rank it is nearly O(1)."
