A **topological order** lists the nodes of a directed graph so that **every edge points forward**. If an edge X → Y means "X must happen before Y", it is an order in which you can do every task without breaking a dependency.

Why care: build systems, course schedules and spreadsheet recalculation all need it. "Course Schedule" (can you finish all courses?) is a staple interview question.

**Kahn's algorithm.** A node's **in-degree** is the number of edges coming into it: how many prerequisites it is still waiting for. A node with in-degree 0 can go now.

```python
from collections import deque

def topo_order(graph):
    indeg = {u: 0 for u in graph}
    for u in graph:
        for v in graph[u]:
            indeg[v] += 1
    q = deque(u for u in graph if indeg[u] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in graph[u]:          # u is done: v waits for one less
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    if len(order) < len(graph):
        return None                 # cycle: some nodes never reached 0
    return order

g = {"A": ["C", "D"], "B": ["D"], "C": ["E"],
     "D": ["F"], "E": [], "F": ["E"]}
print(topo_order(g))   # ['A', 'B', 'C', 'D', 'F', 'E']
```

**Why it works.** A node enters the queue only when everything pointing at it is already in the output. So every edge X → Y has X placed before Y.

**Cycles.** Add the edge E → D. Now D waits for E, E waits for F, and F waits for D: none of them ever reaches in-degree 0. The output stops at A, B, C, shorter than the graph. A short output **proves a cycle**, so the same code answers "can all courses be finished?".

**The DFS version.** Run depth-first search and append each node when it **finishes** (after all its descendants). Every node finishes after everything it points to, so the **reversed** finishing list is a topological order. It must also check for cycles.

**Things to know.** There can be many valid orders: B could come before A. Topological order only exists for a **directed acyclic graph** (DAG): directed, with no cycles. Each node and edge is handled once: O(V + E) time, O(V) space.

> "Topological sort orders a DAG so every edge points forward. Kahn's: count in-degrees, queue the zeros, pop, output, decrement neighbours. If fewer than V nodes come out, there's a cycle. O(V + E)."
