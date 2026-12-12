In a directed graph (edges are one-way arrows), a **strongly connected component** (SCC) is a largest group of nodes where **every node can reach every other** by following arrows. Every node is in exactly one SCC.

Why care: SCCs reveal cycles of mutual dependency (services, accounts, modules). "Kosaraju vs Tarjan?" is the senior follow-up.

**Example.** Edges A→B, B→C, C→A, C→D, D→E, E→D, E→F. The SCCs are **{A, B, C}**, **{D, E}** and **{F}**. From A you can reach every node, but nothing leads from D back to A, so D is not in A's group.

**Kosaraju's algorithm: two passes.**
A single DFS (depth-first search) from A visits everything and cannot tell the groups apart, so:
1. Run DFS on the graph. When a node **finishes** (all its outgoing arrows are explored), append it to a list. Here: F, E, D, C, B, A.
2. **Reverse every edge.** A group stays a group: its cycles still work backwards.
3. Take nodes from the end of the finish list (A first). For each one not yet assigned, run DFS on the reversed graph. Everything it reaches is **one SCC**.

From A, the reversed edges reach C and B and nothing else: {A, B, C}. Next, D reaches E (C is taken): {D, E}. Then F alone.

```python
def kosaraju(graph, rev):          # adjacency lists, normal and reversed
    order, seen = [], set()
    def dfs1(u):
        seen.add(u)
        for v in graph[u]:
            if v not in seen:
                dfs1(v)
        order.append(u)            # u finishes
    for u in graph:
        if u not in seen:
            dfs1(u)
    comps, done = [], set()
    def dfs2(u, comp):
        done.add(u); comp.append(u)
        for v in rev[u]:
            if v not in done:
                dfs2(v, comp)
    for u in reversed(order):
        if u not in done:
            comp = []; dfs2(u, comp); comps.append(comp)
    return comps
```

**Why it works.** The node that finishes last lies in a group that **no other group points into**. After reversing, that group has no arrows leading out, so the second search is trapped inside it. The same holds for each next group.

**Cost.** Two DFS passes plus a reversal: **O(V + E)**. **Tarjan's algorithm** does it in a single DFS pass; Kosaraju is easier to explain.

> "An SCC is a maximal set where every node reaches every other. Kosaraju: DFS to record finish order, reverse the edges, then DFS in reverse finish order; each search is one SCC. O(V + E)."
