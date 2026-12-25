A graph needs a shape in memory. The two standard ones are the **adjacency list** and the **adjacency matrix**. "Adjacent" just means "joined by an edge".

Why care: almost every graph solution starts by building one, and "list or matrix, and why?" is a classic follow-up.

**Adjacency list: each vertex keeps a list of its neighbours.** In Python that is a dictionary from vertex to list. V is the number of vertices and E the number of edges.

```python
edges = [(0, 1), (0, 2), (1, 2), (2, 3)]
graph = {v: [] for v in range(4)}
for a, b in edges:
    graph[a].append(b)    # undirected: store the edge
    graph[b].append(a)    # at both ends
print(graph)
# {0: [1, 2], 1: [0, 2], 2: [0, 1, 3], 3: [2]}
```

**Adjacency matrix: a V x V grid of 0s and 1s.** Cell `m[i][j]` is 1 when an edge joins i and j. For an undirected graph the grid is symmetric: `m[i][j] == m[j][i]`.

```text
     0  1  2  3
0 [  0  1  1  0 ]
1 [  1  0  1  0 ]
2 [  1  1  0  1 ]
3 [  0  0  1  0 ]
```

**The trade-offs.**
- **Is there an edge from 1 to 3?** Matrix: read one cell, O(1). List: scan 1's neighbours, O(degree), where degree is the number of edges touching the vertex.
- **Visit every neighbour of 2.** List: read exactly its neighbours, O(degree). Matrix: scan the whole row, O(V), even if there is only one.
- **Space.** List: O(V + E), one entry per vertex plus two per undirected edge. Matrix: O(V²), whatever the number of edges.

Most real graphs are **sparse**: each vertex has only a few edges compared with V. A road map with a million junctions needs a matrix of a trillion cells, nearly all 0. So the **adjacency list is the default**. Choose the matrix for small or **dense** graphs (almost every pair connected), or when you need instant edge checks.

Directed graph: store each edge once, in the list of the vertex it leaves. Weighted graph: store `(neighbour, weight)` pairs.

> "An adjacency list maps each vertex to its neighbours: O(V + E) space, fast neighbour loops, best for sparse graphs. A matrix is V x V: O(1) edge checks but O(V²) space and O(V) to list neighbours."
