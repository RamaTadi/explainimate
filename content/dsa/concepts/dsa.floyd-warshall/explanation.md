**Floyd-Warshall** computes the shortest distance between **every pair** of nodes at once, filling a V × V table (a matrix) where `d[i][j]` is the shortest distance from i to j.

Why care: a distance table between all cities, or "which node can reach every other node cheaply?", needs all pairs. Running a single-source algorithm from every node works too, but Floyd-Warshall is three short loops.

**The idea: allow one more stop at a time.** Start with only direct edges: `d[i][j]` is the edge weight, 0 on the diagonal, infinity where there is no edge. Then take each node k in turn and ask, for every pair: is going **through k** shorter?

```python
INF = float("inf")

def floyd_warshall(n, edges):
    d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for u, v, w in edges:
        d[u][v] = w
    for k in range(n):                     # allow k as a stop
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d

A, B, C, D = range(4)
edges = [(A, B, 3), (A, D, 7), (B, A, 8), (B, C, 2),
         (C, A, 5), (C, D, 1), (D, A, 2)]
for row in floyd_warshall(4, edges):
    print(row)
# [0, 3, 5, 6]
# [5, 0, 2, 3]
# [3, 6, 0, 1]
# [2, 5, 7, 0]
```

**Why it works.** After the round for k, `d[i][j]` is the shortest path from i to j that only stops at nodes from the first k. A new path through k is made of two halves, i to k and k to j, and both halves were already solved with the earlier stops. So each round reuses the previous table. That is **dynamic programming**: building answers from smaller answers already stored.

In the example, A → C starts as infinity. When B becomes allowed, A → B → C = 3 + 2 = 5. When C becomes allowed, A → D drops from 7 to 6 by reusing that 5: d[A][C] + d[C][D] = 5 + 1.

**The order matters.** k must be the **outer** loop. Each round needs the whole table from the previous round.

**Cost and limits.** Three nested loops over V nodes: **O(V³)** time and O(V²) space, so it suits graphs up to a few hundred nodes. Negative edges are fine. A **negative cycle** (a loop whose weights sum below zero) shows up as a negative number on the diagonal.

> "Floyd-Warshall gives all-pairs shortest paths: for each k, d[i][j] = min(d[i][j], d[i][k] + d[k][j]), with k as the outer loop. O(V³) time, O(V²) space; handles negative edges, and a negative diagonal means a negative cycle."
