**Prim's algorithm** finds a minimum spanning tree by growing **one tree** outward from any start node. At every step it adds the cheapest edge that leaves the tree and reaches a node not yet in it.

Why care: "Kruskal vs Prim, when is each better?" is the usual follow-up on minimum spanning trees (MSTs).

**The tool: a min-heap of edges.** A min-heap hands back its smallest item in O(log n). Prim keeps every edge that leaves the tree in the heap, keyed by weight, so "the cheapest edge out" is one pop away.

```python
import heapq

def prim(graph, start):        # graph[u] = [(v, weight), ...]
    in_tree = {start}
    heap = [(w, v) for v, w in graph[start]]
    heapq.heapify(heap)
    total = 0
    while heap and len(in_tree) < len(graph):
        w, v = heapq.heappop(heap)
        if v in in_tree:
            continue            # stale edge: both ends already in
        in_tree.add(v)
        total += w
        for nxt, w2 in graph[v]:
            if nxt not in in_tree:
                heapq.heappush(heap, (w2, nxt))
    return total
```

**Walkthrough** (same graph as the Kruskal lesson). Start at A: the heap holds A-C 1 and A-B 3. Pop A-C, add C, push C's edges. Pop C-B 2, add B. Pop A-B 3: B is already in the tree, so this **stale** entry is skipped. Pop B-D 4, add D. Skip C-D 5. Pop D-E 6, add E. All 5 nodes are in: total **13**, the same as Kruskal.

**Why it works.** The tree and the rest of the graph are two sides; the cheapest edge crossing between them is always safe to take. Prim takes exactly that edge each time.

**Cost.** Each edge enters the heap at most once, and each push or pop costs O(log E), which is O(log V): **O(E log V)** in total.

**Kruskal vs Prim.** Both are greedy and give the same total weight (the tree itself can differ when weights tie).
- **Kruskal** sorts a list of edges and uses union-find. Natural for an edge list and **sparse** graphs.
- **Prim** grows from a node using adjacency lists and a heap. Good for **dense** graphs with many edges per node, and it never sorts the whole edge list.

> "Prim grows one tree from a start node, using a min-heap to add the cheapest edge leaving the tree and skipping stale edges into it. O(E log V); good on dense graphs, while Kruskal sorts edges and suits sparse edge lists."
