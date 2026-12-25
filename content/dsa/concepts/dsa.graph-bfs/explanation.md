**Breadth-first search (BFS)** explores a graph in rings around a start vertex: first the start, then every vertex one edge away, then every vertex two edges away, and so on.

Why care: in an **unweighted** graph (no costs on edges) BFS finds the **shortest path**, the route with the fewest edges. Mazes and "fewest moves" puzzles are BFS.

**It is tree BFS plus one thing.** A graph can loop back, so BFS must remember which vertices it has already reached.

```python
from collections import deque

def bfs(graph, start):
    dist = {start: 0}            # reached vertices and their distance
    q = deque([start])
    while q:
        u = q.popleft()
        for v in graph[u]:       # graph is an adjacency list
            if v not in dist:    # first time we reach v
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

graph = {"S": ["A", "B"], "A": ["S", "C", "D"], "B": ["S", "D"],
         "C": ["A", "E"], "D": ["A", "B", "E"], "E": ["C", "D"]}
print(bfs(graph, "S"))
# {'S': 0, 'A': 1, 'B': 1, 'C': 2, 'D': 2, 'E': 3}
```

**How it runs.** Pop a vertex from the front of the queue. Each neighbour not yet in `dist` gets distance one more than the current vertex and joins the back of the queue. A neighbour already in `dist` is skipped: The `dist` dictionary doubles as the **visited set**. Mark a vertex when you push it, not when you pop it, so nothing enters the queue twice.

**Why the first distance is the shortest.** The queue is first in, first out, so all vertices at distance d leave it before any vertex at distance d + 1. The first time BFS reaches a vertex, then, it came by the fewest possible edges; any other route would have to be at least as long.

**Cost.** Every vertex is pushed and popped once, and every edge is looked at from both ends: **O(V + E)** time, O(V) extra space, where V is the number of vertices and E the number of edges.

With weighted edges the fewest edges may not be the cheapest route, so plain BFS no longer works.

> "BFS uses a queue to explore a graph ring by ring and marks vertices when they are queued. In an unweighted graph the first time it reaches a vertex is by the fewest edges, so it finds shortest paths in O(V + E)."
