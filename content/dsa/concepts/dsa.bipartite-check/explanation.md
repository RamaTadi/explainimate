A graph is **bipartite** if you can split its nodes into two groups so that **every edge joins the two groups**: no edge stays inside one group. Think of students and the clubs they join: an edge always links a student to a club, never two students.

Why care: "Is this graph bipartite?" and "can these people be split into two teams with no rivals on the same team?" are common graph questions, and the check is a small twist on breadth-first search (BFS).

**Two-colouring.** Give each node one of two colours, 0 or 1, standing for the two groups. Start anywhere with colour 0. Every neighbour of a node must be in the other group, so it gets the **opposite colour**. If an edge ever joins two nodes of the **same colour**, no split works.

```python
from collections import deque

def is_bipartite(graph):
    color = {}
    for start in graph:                 # every separate piece
        if start in color:
            continue
        color[start] = 0
        q = deque([start])
        while q:
            u = q.popleft()
            for v in graph[u]:
                if v not in color:
                    color[v] = 1 - color[u]   # the other group
                    q.append(v)
                elif color[v] == color[u]:
                    return False              # edge inside one group
    return True

square = {1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [3, 1]}
print(is_bipartite(square))   # True: groups {1, 3} and {2, 4}
```

**Why the colours are forced.** Once the start has colour 0, BFS has no real choices: its neighbours must be 1, their new neighbours must be 0, and so on. So a conflict is never bad luck; it proves no split exists.

**The odd-cycle rule.** Add the edge 1 – 3 to the square. Now 1, 2, 3 form a triangle. Walking around any cycle, the colours must alternate 0, 1, 0, 1. A cycle with an **odd** number of edges comes back to its start needing the other colour. So a graph is bipartite exactly when it has **no odd-length cycle**.

**Separate pieces.** A graph can be split into pieces with no edges between them. The outer loop starts a new BFS from every node not coloured yet, so no piece is skipped.

**Cost.** Each node is coloured once and each edge is checked from both ends: O(V + E) time for V vertices and E edges, O(V) space. Depth-first search works just as well.

> "Two-colour the graph with BFS: give each new neighbour the opposite colour, and if an edge joins two same-coloured nodes it is not bipartite. Equivalent to having no odd cycle. Start from every uncoloured node; O(V + E)."
