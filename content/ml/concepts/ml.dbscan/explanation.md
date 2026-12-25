**DBSCAN** (density-based spatial clustering of applications with noise) says a cluster is a **dense region** of points. It grows clusters through crowded areas and labels points in empty areas as **noise**, meaning they belong to no cluster.

Why care: it answers the questions k-means cannot. It finds clusters of any shape, does not need the number of clusters in advance, and flags outliers for free. "DBSCAN vs k-means?" is a common follow-up.

**Two settings.**
- **eps** (epsilon): the radius of a circle drawn around each point.
- **minPts**: how many points that circle must contain, counting the point itself, for the area to count as dense.

**Three kinds of point.** Draw the eps circle around every point and count. Example with minPts = 3:

```text
point in the middle of a blob:  7 points in its circle -> core
point at the blob's edge:       2 points, but a core point is in reach -> border
lonely point:                   1 point (itself), no core nearby -> noise
```

A **core point** has at least minPts points in its circle. A **border point** is not dense itself but lies within eps of a core point. Everything else is **noise**.

**Growing clusters.** Start at any core point. Every point in its circle joins its cluster. Whenever a newly added point is also a core point, its neighbours join too. The cluster spreads like a chain through the dense region and stops where density ends. A long curved crescent becomes one cluster, because each core point hands the cluster on to the next.

**Versus k-means.**
- No k to choose; the number of clusters comes from the data.
- Any shape, not just round blobs.
- Outliers become noise instead of being forced into a group.

**Limits.** You must choose eps and minPts, and results can change a lot with eps. One eps cannot fit clusters of very different densities. Distances drive everything, so scale features first, and in data with many features distances become less meaningful.

> "DBSCAN defines clusters as dense regions: points with at least minPts neighbours within eps are core points, connected cores chain into a cluster, and sparse points are noise. It finds any shape without a k, but is sensitive to eps and to uneven density."
