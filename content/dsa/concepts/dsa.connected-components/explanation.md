A **connected component** is one separate piece of a graph: a group of vertices that can all reach each other along edges, with no edge leading to anything outside the group. A vertex with no edges at all is a component on its own.

Why care: "how many separate networks, friend circles or islands are there?" and "are these two vertices connected?" are component questions.

**One DFS finds one component.** Depth-first search from a vertex reaches exactly the vertices connected to it, and nothing else. So a single DFS is not enough when the graph is in pieces: it never crosses to the others.

**The fix: an outer loop over every vertex.**

```python
def count_components(n, edges):
    graph = {v: [] for v in range(n)}
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    seen = set()

    def dfs(u):
        seen.add(u)
        for v in graph[u]:
            if v not in seen:
                dfs(v)

    count = 0
    for v in range(n):          # try every vertex as a start
        if v not in seen:       # no earlier DFS reached it
            count += 1          # so it starts a new component
            dfs(v)              # mark the whole component
    return count

print(count_components(7, [(0, 1), (1, 2), (0, 3), (4, 5)]))   # 3
```

**How it runs.** Vertex 0 is unseen: count becomes 1 and DFS marks 0, 1, 2 and 3. The loop then reaches 1, 2 and 3, finds them already seen, and skips them. Vertex 4 is unseen: count 2, DFS marks 4 and 5. Vertex 6 has no edges but is unseen: count 3, and its DFS marks just itself. The answer is 3.

The `seen` set is shared by all the searches. That is what stops a component from being counted twice.

**Cost.** Each vertex is marked once and each edge is checked from both ends: **O(V + E)** time and O(V) space. BFS works just as well as DFS for the inner search; only the outer loop matters.

**Labelling.** Instead of only counting, store a component number for each vertex while you mark it. Then "are u and v connected?" is one comparison: same number, same component.

> "A connected component is a separate piece of the graph: vertices that can all reach each other. Loop over all vertices; each unseen one starts a new component, and a DFS or BFS from it marks the whole group. Shared seen set, O(V + E)."
