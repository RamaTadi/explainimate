A **minimum spanning tree** (MST) is the cheapest set of edges that connects every node of a weighted graph, with no cycles. Think of laying cable between 5 offices: you need every office reachable, and you want the least total cable.

Why care: "what is an MST?" and "Kruskal vs Prim?" are standard graph interview questions.

**The words.** In a **weighted** graph every edge carries a number, its cost. A **spanning tree** keeps all n nodes connected using only some edges and no cycle, so it always has exactly **n - 1** edges. The **minimum** one has the smallest total weight.

**Kruskal's algorithm.** Look at the edges from cheapest to most expensive. Take an edge if its two ends are not yet connected; skip it if they are, because it would close a cycle. Stop after n - 1 edges.

```python
def kruskal(n, edges):            # edges: (weight, u, v)
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x
    total, taken = 0, 0
    for w, u, v in sorted(edges):
        ru, rv = find(u), find(v)
        if ru == rv:
            continue              # same group: would make a cycle
        parent[ru] = rv           # union the two groups
        total += w
        taken += 1
        if taken == n - 1:
            break
    return total
```

**Worked example** (the lesson's graph, nodes A to E). Sorted edges: A-C 1, B-C 2, A-B 3, B-D 4, C-D 5, D-E 6, C-E 7. Take A-C and B-C. A-B is skipped: A and B are already joined through C. Take B-D, skip C-D, take D-E. That is 4 edges, n - 1, so stop. Total weight **13**.

**Why the cycle test is cheap.** Union-find keeps one group per connected piece. "Are u and v connected?" is just `find(u) == find(v)`, nearly O(1).

**Why it works.** The cheapest edge that joins two separate pieces is always safe to take: some minimum tree contains it. Kruskal takes exactly those edges. This is a **greedy** choice, one that never needs undoing.

**Cost.** Sorting dominates: **O(E log E)** for E edges. Instead of sorting you can pop edges from a min-heap, which also gives O(E log E).

> "An MST connects all nodes with n - 1 edges, no cycles and minimum total weight. Kruskal sorts edges and adds each one unless union-find shows its ends are already connected: O(E log E)."
