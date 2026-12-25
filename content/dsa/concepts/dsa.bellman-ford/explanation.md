**Bellman-Ford** finds the shortest distance from one start node to every node, and unlike Dijkstra it still works when some edges have **negative weights** (think of a refund or a cashback that lowers the total).

Why care: "Dijkstra vs Bellman-Ford?" is a common follow-up, and "cheapest flight with at most k stops" is solved by running a limited number of its rounds.

**Why Dijkstra breaks.** Take S → A (1), S → B (4), B → A (−4) and A → C (1). Dijkstra settles A at 1 because it is the nearest, declares it final, and sets C to 2. Later it finds S → B → A costs 4 − 4 = 0, but A was already final, so C stays wrong. Dijkstra's promise "the nearest node can't get cheaper" assumes no edge lowers a total.

**The fix: no finalising, just repeat.** Bellman-Ford relaxes **every edge** (lowers the far end's distance if going through the edge is shorter), over and over.

```python
def bellman_ford(nodes, edges, start):
    dist = {u: float("inf") for u in nodes}
    dist[start] = 0
    for _ in range(len(nodes) - 1):        # V - 1 rounds
        for u, v, w in edges:              # relax every edge
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    for u, v, w in edges:                  # one extra check
        if dist[u] + w < dist[v]:
            return None                    # negative cycle
    return dist

edges = [("A", "C", 1), ("B", "A", -4), ("S", "A", 1), ("S", "B", 4)]
print(bellman_ford("SABC", edges, "S"))
# {'S': 0, 'A': 0, 'B': 4, 'C': 1}
```

**Why V − 1 rounds.** A shortest path never repeats a node, so it has at most V − 1 edges for V nodes. Each round carries correct distances at least one edge further, so after round k every node whose shortest path uses at most k edges has its right distance. In this example round 1 finds A = 1, B = 4; round 2 finds A = 0, C = 2; round 3 fixes C = 1.

**Negative cycles.** A **negative cycle** is a loop whose weights add up below zero. Going round it again always lowers the cost, so "shortest" has no answer. After V − 1 rounds every true distance is settled, so if one more pass still improves something, a negative cycle exists.

**Cost.** V − 1 rounds over E edges: **O(V · E)** time, O(V) space. That is slower than Dijkstra's O((V + E) log V), so use Bellman-Ford only when negative edges exist or you must detect negative cycles.

> "Bellman-Ford relaxes all edges V − 1 times, since a shortest path has at most V − 1 edges, so it handles negative weights. An improvement in an extra round means a negative cycle. O(V·E), versus Dijkstra's faster O((V + E) log V) for non-negative weights."
