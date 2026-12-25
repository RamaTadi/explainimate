A **graph** is a set of points, called **vertices** (or nodes), joined by lines, called **edges**. A road map is a graph: towns are vertices, roads are edges.

Why care: friendships, flight routes, web links and task dependencies are all graphs, and every graph interview question uses these words.

**The smallest example.**

```python
# five vertices, five edges
vertices = ["A", "B", "C", "D", "E"]
edges = [("A", "B"), ("A", "C"), ("B", "D"), ("C", "D"), ("D", "E")]
```

**The words.**
- **Neighbours** of a vertex: the vertices one edge away. D's neighbours are B, C and E.
- **Degree**: how many edges touch a vertex. D has degree 3.
- **Path**: a walk from vertex to vertex along edges, such as A, B, D, E.
- **Cycle**: a path that comes back to where it started without reusing an edge, such as A, B, D, C, A.
- **Connected**: every vertex can reach every other along some path.

**Undirected vs directed.** In an **undirected** graph an edge works both ways, like a friendship: if A is friends with B, B is friends with A. In a **directed** graph each edge is an arrow that goes one way only, like following someone on social media or a one-way street. With arrows A→B, B→D and D→E you can get from A to E, but not from E back to A.

**Weighted.** A **weighted** graph puts a number on each edge: a distance, a price, a travel time. Then "the shortest route" means the smallest total weight, not the fewest edges.

**Tree vs graph.** A tree is a special graph: connected, no cycles, with one vertex chosen as the root. A general graph has **no root**, may contain **cycles**, and may fall into separate pieces that cannot reach each other. Because of cycles, a walk through a graph can come back to a vertex it has already seen, which is why graph algorithms must remember where they have been.

> "A graph is vertices joined by edges. Edges can be undirected or directed (one way), and weighted edges carry a cost. A tree is a connected graph with no cycles and a root; a general graph can have cycles and separate pieces."
