There are four standard shortest-path algorithms, and **three questions about the graph** tell you which one to use.

Why care: "BFS vs Dijkstra vs Bellman-Ford: which when?" is a very common interview question, and picking the wrong one gives wrong answers, not just slow ones.

**The three questions, in order**

1. **Do you need the distance between every pair of nodes, and is the graph small** (up to a few hundred nodes)? Use **Floyd-Warshall**: it fills a whole V × V distance table in O(V³).
2. Otherwise you have one start. **Does every edge cost the same** (or have no weight at all)? Use **breadth-first search (BFS)**: the fewest edges is the shortest path. O(V + E).
3. **Is any edge weight negative?** Yes: use **Bellman-Ford**, O(V · E); it also detects negative cycles. No: use **Dijkstra** with a min-heap, O((V + E) log V).

| situation | algorithm | time |
|---|---|---|
| all pairs, small graph | Floyd-Warshall | O(V³) |
| one start, equal weights | BFS | O(V + E) |
| one start, non-negative weights | Dijkstra | O((V + E) log V) |
| one start, some negative weights | Bellman-Ford | O(V · E) |

**Worked examples**
- Fewest moves to escape a maze: every move costs 1, so **BFS**.
- Fastest drive between cities, with road lengths in km: non-negative weights, so **Dijkstra**.
- Cheapest trip where some legs pay you a refund: negative weights, so **Bellman-Ford**.
- A distance table between 50 warehouses: all pairs, small, so **Floyd-Warshall** (50³ is only 125,000 steps).

**Why the order matters.** Each algorithm relies on an assumption. BFS assumes each edge costs the same: on weighted edges a path with fewer but longer edges wins wrongly. Dijkstra assumes a settled node can never get cheaper: one negative edge breaks that. Bellman-Ford makes no such assumption, which is why it is slower. So always pick the **fastest algorithm whose assumption holds**.

**Two refinements.** For one start and one known goal, **A\*** speeds up Dijkstra with a distance estimate. For all pairs on a large graph with non-negative weights, running Dijkstra from every node beats Floyd-Warshall.

> "Unweighted: BFS, O(V + E). Non-negative weights: Dijkstra, O((V + E) log V). Negative weights: Bellman-Ford, O(V·E), which also detects negative cycles. All pairs on a small graph: Floyd-Warshall, O(V³). Pick the fastest one whose assumption holds."
