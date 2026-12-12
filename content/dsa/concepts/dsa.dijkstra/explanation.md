**Dijkstra's algorithm** finds the shortest distance from one start node to every other node in a graph whose edges have **non-negative weights** (lengths, times, costs).

Why care: maps, network routing and "Network Delay Time" all reduce to it. Breadth-first search (BFS) only counts edges, so it fails once edges have different lengths.

**The idea.** Keep a best-known distance for every node: 0 for the start, infinity for the rest. A **min-heap** (a priority queue that always hands out its smallest item) holds (distance, node) pairs. Repeatedly pop the nearest node not yet **settled** (finalised), and **relax** each of its edges: if reaching a neighbour through this node is shorter, lower the neighbour's distance and push the new pair.

```python
import heapq

def dijkstra(graph, start):
    dist = {u: float("inf") for u in graph}
    dist[start] = 0
    heap = [(0, start)]                    # (distance, node)
    while heap:
        d, u = heapq.heappop(heap)         # nearest unsettled node
        if d > dist[u]:
            continue                       # stale entry: skip it
        for v, w in graph[u]:
            if d + w < dist[v]:            # relax the edge u -> v
                dist[v] = d + w
                heapq.heappush(heap, (dist[v], v))
    return dist

graph = {"S": [("A", 4), ("B", 1)], "B": [("A", 2), ("C", 5)],
         "A": [("C", 1)], "C": [("D", 3)], "D": []}
print(dijkstra(graph, "S"))
# {'S': 0, 'B': 1, 'A': 3, 'C': 4, 'D': 7}
```

**Why popping settles a node.** Here A first gets 4 through the direct edge. B pops first at distance 1, and S → B → A costs 1 + 2 = 3, so A improves to 3. When a node is the smallest in the heap, every other route to it passes through a node that is at least as far away. With no negative edges, a route can only get longer, so the popped distance is **final**.

**Stale entries.** A was pushed twice, as (4, A) and (3, A). Python's heap cannot update an item, so the old (4, A) stays and later pops. Its distance is bigger than the recorded one, so it is skipped.

**Negative edges break it.** A negative edge could make a route through a later node cheaper than a distance already called final. Use Bellman-Ford then.

**Cost.** Each edge can push one heap entry, and each push or pop costs O(log V): **O((V + E) log V)** time, O(V + E) space.

> "Dijkstra: a min-heap pops the nearest unsettled node, its distance is final because weights are non-negative, then relax its edges. Skip stale entries. O((V + E) log V). Negative weights break it."
