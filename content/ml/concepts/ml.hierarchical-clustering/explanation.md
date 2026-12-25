**Hierarchical clustering** builds groups bottom-up: every point starts as its own group, and the two closest groups merge, again and again, until only one group is left. The record of those merges is a tree, and you choose the clusters by cutting the tree.

Why care: "k-means vs hierarchical clustering?" is a common follow-up, and the tree is a useful picture of how your data nests.

**How it works.**
1. Start with each point as its own group.
2. Find the two **closest groups** and merge them.
3. Repeat until everything is one group.

For two single points, "closest" is just their distance. For two groups you need a rule, called the **linkage**. **Average linkage** uses the average distance between every point in one group and every point in the other. Other rules use the closest pair or the farthest pair.

**The dendrogram.** Each merge is drawn as a join in a tree called a **dendrogram**. The height of the join is the distance at which the two groups merged. Example with seven points, A to G, using average linkage:

```text
merge D + E          at 0.89
merge A + C          at 1.00
merge F + G          at 1.17
merge B + AC         at 1.37
merge DE + ABC       at 4.01   <- big jump: these were separate groups
merge FG + ABCDE     at 4.83
```

**Cutting the tree.** Draw a horizontal line across the dendrogram. Every branch it crosses is one cluster. Cut at height 2.5 and you get three clusters: ABC, DE and FG. Cut at 4.5 and you get two. A long vertical gap before the next merge means the groups below it are well separated, so cut inside that gap.

**Compared with k-means.**
- You do not pick k before running. The tree holds every possible number of clusters; you pick by cutting.
- It gives the same answer every run; there is no random start.
- It compares every pair of points, so it becomes slow and memory-hungry on large datasets, where k-means stays fast.

> "Agglomerative clustering starts with every point alone and keeps merging the two closest groups, using a linkage rule such as average distance. The merges form a dendrogram; cutting it at a height gives the clusters. No k up front, deterministic, but slow on big data."
