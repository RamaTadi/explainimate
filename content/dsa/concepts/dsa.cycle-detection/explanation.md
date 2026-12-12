A **cycle** is a path through a graph that leads back to where it started. Depth-first search (DFS) finds one by noticing an edge that points back into the path it is currently walking.

Why care: a cycle in course prerequisites means some courses can never be taken, and a cycle of tasks waiting on each other never finishes. "Detect a cycle" is a classic graph question.

**Directed graphs: three states.** Every edge is one-way. DFS marks each node **new**, **on the current path** (its call is still running), or **finished** (everything reachable from it is explored).

```python
NEW, ON_PATH, DONE = 0, 1, 2

def has_cycle(graph):
    state = {u: NEW for u in graph}

    def dfs(u):
        state[u] = ON_PATH
        for v in graph[u]:
            if state[v] == ON_PATH:            # back to the current path
                return True
            if state[v] == NEW and dfs(v):
                return True
        state[u] = DONE                        # fully explored
        return False

    return any(state[u] == NEW and dfs(u) for u in graph)

diamond = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}
print(has_cycle(diamond))                      # False
diamond["D"].append("A")
print(has_cycle(diamond))                      # True
```

**Why one "visited" flag is not enough.** In the diamond, DFS finishes D through A → B → D. Later C → D reaches D again, but D is finished: two routes simply meet, so there is no cycle. Only an edge to a node **still on the current path** (a back edge) leads back into the chain you are walking. After adding D → A, the edge D → A hits A while A is on the path: a cycle.

**Undirected graphs: skip the parent.** Every edge works both ways, so from node 2 you always see the node you just came from. Each node remembers its **parent** (the node DFS arrived from) and ignores it. Any other neighbour that is already visited means a second way back: a cycle. For the triangle 1 – 2 – 3, DFS goes 1 → 2 → 3, and 3 sees 1, visited and not its parent.

**Cost.** Each node and each edge is handled once: O(V + E) time for V vertices and E edges, and O(V) space for the states and the recursion.

> "Directed: DFS with three states; an edge to a node still on the current path closes a cycle, an edge to a finished node does not. Undirected: a visited neighbour that isn't the parent closes a cycle. Both O(V + E)."
