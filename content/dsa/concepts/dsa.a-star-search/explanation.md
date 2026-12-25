**A\*** (say "A star") finds a shortest path from a start to **one goal**. It is Dijkstra's algorithm with a sense of direction: it explores the places that look closest to the goal first.

Why care: game characters, map apps and robot planners use it, and "how does A\* differ from Dijkstra?" is a common follow-up.

**Dijkstra spreads in every direction.** It always expands the node with the smallest **g**, the known distance from the start. On a grid that is a growing ring around the start, including the side facing away from the goal.

**A\* adds a guess.** A **heuristic** h(n) is a cheap estimate of the distance still left from n to the goal. On a grid where you move up, down, left or right, the **Manhattan distance** (rows apart plus columns apart, ignoring walls) is a good one. A\* orders its min-heap by

**f(n) = g(n) + h(n)**: steps taken so far plus the estimated steps left.

```python
import heapq

def a_star(grid, start, goal, h):
    g = {start: 0}
    heap = [(h(start), 0, start)]          # (f = g + h, tie-break, cell)
    done = set()
    while heap:
        f, _, u = heapq.heappop(heap)
        if u in done:
            continue
        done.add(u)
        if u == goal:
            return g[u], len(done)         # distance, cells explored
        r, c = u
        for v in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if v in grid and g[u] + 1 < g.get(v, float("inf")):
                g[v] = g[u] + 1            # ties: prefer cells further along
                heapq.heappush(heap, (g[v] + h(v), -g[v], v))

wall = {(r, 4) for r in range(1, 5)}
grid = {(r, c) for r in range(6) for c in range(8)} - wall
S, G = (3, 1), (2, 7)
manhattan = lambda p: abs(p[0] - G[0]) + abs(p[1] - G[1])
print(a_star(grid, S, G, manhattan))       # (11, 21)
print(a_star(grid, S, G, lambda p: 0))     # (11, 44): plain Dijkstra
```

On this 6 × 8 grid with a wall, both find a path of length 11, but Dijkstra explores all 44 open cells and A\* only 21.

**Why the path is still shortest.** The heuristic must never **overestimate**: it may guess too low, never too high (such a heuristic is called **admissible**). Manhattan distance qualifies, because walls can only make the real trip longer. If h overestimated, A\* could skip the true best route because it looked too expensive.

**The family link.** With h = 0 for every node, f = g, and A\* is exactly Dijkstra. A better (larger but still admissible) h focuses the search more.

**Cost.** In the worst case A\* is no better than Dijkstra, O((V + E) log V). In practice a good heuristic explores far fewer nodes. It needs a known goal and a sensible way to estimate distance to it.

> "A\* is Dijkstra ordered by f = g + h, where h estimates the distance to the goal. If h never overestimates, the path is still shortest, and far fewer nodes are explored. With h = 0 it is Dijkstra."
