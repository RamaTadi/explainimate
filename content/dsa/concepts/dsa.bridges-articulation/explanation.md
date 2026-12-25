In an undirected network, a **bridge** is an edge whose removal splits the graph into pieces. An **articulation point** (or cut vertex) is a node whose removal does the same. They are the single points of failure.

Why care: "find the critical connections in a network" is a known interview problem.

**Example.** Two triangles, A-B-C and D-E-F, joined by one edge C-D. Cut C-D and the network falls in two, so **C-D is a bridge**. Remove node C or node D and the same happens, so **C and D are articulation points**. Every other edge sits on a cycle.

Deleting each edge and re-checking costs O(E · (V + E)). One depth-first search (DFS) does it in O(V + E).

**Two numbers per node.**
- `disc[u]`: when the DFS first reaches u (1, 2, 3, …).
- `low[u]`: the smallest `disc` that u's **subtree** (u and everything the DFS reached from it) can reach using **one back edge**. A back edge is a non-tree edge that jumps to a node visited earlier.

Low values are filled in as the DFS returns from each child.

```python
def critical(adj, root):
    disc, low, bridges, timer = {}, {}, [], [1]
    def dfs(u, parent):
        disc[u] = low[u] = timer[0]; timer[0] += 1
        for v in adj[u]:
            if v == parent:
                continue
            if v in disc:                    # back edge
                low[u] = min(low[u], disc[v])
            else:                            # tree edge
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > disc[u]:
                    bridges.append((u, v))
    dfs(root, None)
    return bridges
```

From A: disc is A1 B2 C3 D4 E5 F6. Back edges C-A and F-D give low A1 B1 C1 D4 E4 F4.

**The tests.** For a tree edge u → v:
- **Bridge** if `low[v] > disc[u]`: v's subtree cannot get back to u or above without this edge. C-D: low[D] = 4 > disc[C] = 3.
- u is an **articulation point** if `low[v] >= disc[u]`: v's subtree cannot get above u. This holds for C and for D (low[E] = 4 >= disc[D] = 4). The DFS root is special: it is one only if it has two or more DFS children.

> "Run one DFS, recording discovery time and low, the earliest discovery time reachable from a subtree via one back edge. Edge u-v is a bridge if low[v] > disc[u]; u is an articulation point if low[v] >= disc[u], root if 2+ children. O(V + E)."
