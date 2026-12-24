**Problem.** Places are joined by one-way roads with lengths. Find the shortest distance from `A` to every place that can be reached.

| road | length |
|---|---|
| A → B | 5 |
| A → C | 2 |
| C → B | 1 |
| B → D | 4 |
| C → D | 8 |

Expected output: `{'A': 0, 'C': 2, 'B': 3, 'D': 7}`

```python
from heapq import heappush, heappop

def dijkstra(graph, start):
    dist, heap = {}, [(0, start)]
    while heap:
        d, u = heappop(heap)
        if u in dist:
            continue
        dist[u] = d
        for v, w in graph[u]:
            heappush(heap, (d + w, v))
    return dist

graph = {"A": [("B", 5), ("C", 2)], "B": [("D", 4)],
         "C": [("B", 1), ("D", 8)], "D": []}
print(dijkstra(graph, "A"))   # {'A': 0, 'C': 2, 'B': 3, 'D': 7}
```

**The idea.** A **heap** here is a waiting list that always hands out its smallest item. Each item is a pair: (total distance, place). Take the smallest pair. If the place is new, this is its shortest distance, so write it in `dist`. Then add every place one road further on, with the longer total.

**Why the first pop is the shortest.** Everything still waiting is at least as far away, and adding more road never makes a trip shorter. So no later route can beat it. When B comes out again with 5, it already has 3, and `continue` skips it.

For E roads, at most E + 1 pairs enter the heap and each push or pop takes O(log E), so the time is O(E log E).

**Trap: negative lengths.** If a road could have a negative length, a longer-looking route might end up shorter after all, and a distance already written down would be wrong. The **Bellman-Ford** algorithm handles that case.

**Listed in public interview-prep sources:** Infosys; data scientist roles. Sources: [internshala.com](https://internshala.com/blog/?p=25981), [educative.io](https://www.educative.io/blog/infosys-coding-interview-questions).

> "I keep a min-heap of distance and node. The first time a node is popped, its distance is final because no edge is negative. Then I push its neighbours with the added weight and skip nodes I have already settled."
