Union-find keeps each group as a tree of **parent pointers**. `find(x)` follows parents up to the root, the node that is its own parent, and the root names the group. `union(a, b)` links one root under the other. Two small changes stop these trees from growing tall.

Why care: "why is union-find nearly O(1)?" is the follow-up interviewers ask once you use it.

**The problem.** Link roots carelessly and `union(1, 2)`, `union(2, 3)`, `union(3, 4)`, `union(4, 5)` build a chain 1 → 2 → 3 → 4 → 5. Now `find(1)` takes 4 hops, and on n items a find can take O(n).

```python
def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])   # path compression
    return parent[x]

def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb:
        return
    if rank[ra] < rank[rb]:
        ra, rb = rb, ra
    parent[rb] = ra                    # shorter tree under taller
    if rank[ra] == rank[rb]:
        rank[ra] += 1
```

**Path compression.** While `find` returns from the root, it points every node it passed **straight at the root**. On the chain, one `find(1)` re-points 1, 2 and 3 to 5. The next `find(1)` takes one hop.

**Union by rank.** A node's **rank** is an upper bound on its tree's height. `union` hangs the root with the smaller rank under the one with the larger rank, so the tall tree does not get taller. Rank goes up only when two equal ranks meet. A tree of height h therefore holds at least 2^h nodes, so height stays at most log₂ n. Replaying the same four unions with ranks gives one root with four children: height 1, not 4.

**Together.** With both tricks, any long sequence of operations averages nearly constant time per operation: O(α(n)) **amortized**, meaning averaged over the whole sequence. α (alpha) is the inverse Ackermann function, which grows so slowly that it stays at most 4 for any input you could ever store. With only one of the two tricks you get about O(log n).

> "Path compression makes every node on a find path point at the root; union by rank attaches the shorter tree under the taller, keeping height at most log n. Together each operation is O(α(n)) amortized, effectively constant."
