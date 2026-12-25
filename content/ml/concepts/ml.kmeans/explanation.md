**k-means** is a clustering method: it splits data with no labels into **k** groups of points that sit close together. You choose k; the algorithm finds the groups.

Why care: it is the first clustering method most teams try (customer segments, grouping documents), and "how does k-means work?" is a standard fresher question.

**Example.** Fifteen customers, each a point with two features (two numbers, so it sits on a 2D plot). Ask for k = 3:

```text
start:   3 centroids placed on random points
round 1: assign points -> move centroids     total squared distance 125.7
round 2: assign points -> move centroids     total squared distance  23.5
round 3: assign points -> nobody switches    total squared distance  11.7  (stop)
```

**How it works.** A **centroid** is the centre of a group: the average position of its points.
1. Place k centroids, usually on k randomly chosen data points.
2. **Assign**: give every point to its nearest centroid, using straight-line distance.
3. **Update**: move each centroid to the average of the points assigned to it.
4. Repeat steps 2 and 3 until no point changes group.

Each round can only lower the **total squared distance** from points to their centroids (often called inertia), so the loop always stops. It may stop at a decent answer rather than the best one, which is why k-means is usually run several times from different starts.

**k-means is not kNN.** The names look alike but the jobs differ:
- **k-means** is unsupervised. k is the number of groups, and there are no labels.
- **kNN** (k-nearest neighbours) is supervised. k is the number of labelled neighbours that vote on a prediction.

**Practical points.** Distance mixes features together, so scale them first. You must pick k yourself, and k-means likes round groups of similar size.

> "k-means picks k centroids, assigns each point to the nearest one, moves each centroid to the mean of its points, and repeats until assignments stop changing. It minimises the total squared distance to the centroids; you choose k and scale features first."
