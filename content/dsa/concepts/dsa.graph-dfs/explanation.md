**Depth-first search (DFS)** explores a graph by following one path as far as it can go. At a dead end it **backtracks**: it steps back to the most recent vertex that still has an unexplored neighbour and goes deep again from there.

Why care: DFS powers "can I reach X?", flood fill and cycle detection, and "BFS vs DFS?" is a standard first question.

**Recursion does the backtracking for you.**

```python
def dfs(graph, u, seen, order):
    seen.add(u)                  # mark before going deeper
    order.append(u)
    for v in graph[u]:           # graph is an adjacency list
        if v not in seen:
            dfs(graph, v, seen, order)   # go deep
    # loop finished: return = backtrack to the caller

graph = {"A": ["B", "C"], "B": ["A", "D", "E"], "C": ["A", "F"],
         "D": ["B"], "E": ["B", "F"], "F": ["C", "E"]}
order = []
dfs(graph, "A", set(), order)
print(order)   # ['A', 'B', 'D', 'E', 'F', 'C']
```

**How it runs.** A, then B, then D. D's only neighbour B is already seen: a dead end, so `dfs(D)` returns and we are back in B. B's next neighbour is E; from E go to F, from F to C. C's neighbours are all seen, so the calls return one by one and DFS ends.

The **call stack** (the pile of unfinished function calls) always holds the current path from the start: A, B, E, F, C at the deepest point. Returning from a call is the backtrack. The `seen` set plays the same role as in BFS: without it, the cycle A, B, E, F, C, A would be walked forever.

**BFS vs DFS.** Both visit every reachable vertex once in **O(V + E)** time. BFS spreads out in rings with a queue, so it finds **shortest paths** in unweighted graphs. DFS dives along paths with a stack, so the first route it finds to a vertex can be long. Use DFS to explore everything or reason about paths: reachability, cycles, connected pieces.

**Watch the depth.** The call stack can grow to V calls and hit Python's recursion limit on huge graphs; an explicit stack (a list you push and pop) avoids that.

> "DFS goes as deep as possible along one path, then backtracks to the last vertex with an unvisited neighbour. Recursion's call stack holds the current path and a visited set stops cycles. O(V + E); unlike BFS it does not find shortest paths."
