A **visited set** is a traversal's memory: the vertices it has already reached. Without it, a traversal on a graph with a cycle runs forever.

Why care: forgetting it is the most common graph bug, and "why do graph traversals need a visited set?" is a standard first question.

**Trees never loop; graphs can.** Following a tree's children always moves downward and must end. A graph may have a **cycle**: A joined to B, B to C, and C back to A.

**What goes wrong.** Run BFS on the triangle A, B, C but queue every neighbour, as tree BFS does:

```text
pop A -> queue [B, C]
pop B -> queue [C, A, C]       # A is back
pop C -> queue [A, C, A, B]
pop A -> queue [C, A, B, B, C] # grows by one on every pop
```

The queue never empties.

**The fix: remember what you have reached.** A Python **set** answers "is v in it?" in O(1) on average, like the keys of a dictionary.

```python
from collections import deque

def bfs(graph, start):
    seen = {start}
    q = deque([start])
    while q:
        u = q.popleft()
        for v in graph[u]:
            if v not in seen:   # skip anything already reached
                seen.add(v)
                q.append(v)
    return seen

triangle = {"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B"]}
print(bfs(triangle, "A"))       # {'A', 'B', 'C'} (set order may vary)
```

Now A queues B and C; B and C find only reached neighbours. Three pops, then the queue is empty.

**Mark when you queue, not when you pop.** If you add a vertex to `seen` only when it leaves the queue, it can be queued several times before that: here B would queue C a second time, because C is waiting but not yet marked. The extra copies waste time and can flood the queue on big graphs. Marking on entry means every vertex enters the queue **exactly once**.

**Cost.** Each vertex is processed once and each edge checked from both ends: O(V + E) time, O(V) space for the set.

Depth-first search, which goes deep before wide, needs the same set for the same reason.

> "Graphs can have cycles, so a traversal without memory revisits vertices forever. A visited set skips anything already reached; marking when you queue keeps each vertex to one visit, so the traversal is O(V + E)."
