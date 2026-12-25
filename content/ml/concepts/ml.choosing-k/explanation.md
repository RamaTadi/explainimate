k-means needs you to choose **k**, the number of groups, before it runs. The **elbow method** helps: run k-means for several values of k, plot the score for each, and pick the k where the curve bends.

Why care: "how do you choose k?" follows almost every k-means question, and the naive answer, "pick the k with the lowest score", is wrong.

**The score.** k-means measures a clustering by its **total squared distance**: for every point, square its distance to its centroid (the centre of its group), then add them all up. Lower means tighter groups.

**Example.** Fifteen points that form three blobs. The best k-means result for each k:

```text
k = 1   168.0
k = 2    80.4   (big drop)
k = 3    11.7   (big drop)
k = 4     9.6   (small drop)  <- splitting a real blob barely helps
k = 5     7.7
k = 6     6.0
```

**Why lowest is wrong.** More centroids always sit closer to the points, so the score keeps falling as k grows. With one centroid per point it reaches zero, which is useless. You are looking for the point of diminishing returns instead.

**The elbow.** Plot the score against k. The curve drops steeply while each new group captures a real blob, then flattens once new groups only split blobs. The bend, the **elbow**, is a good k: here, 3.

**When the elbow is unclear.** Real data often gives a smooth curve with no obvious bend. Then use other checks:
- **Silhouette score**: for each point, compare how close it is to its own group with how close it is to the next nearest group. Higher on average means better separated groups.
- **Usefulness**: can the business act on 3 segments, or does it need 5?
- **Stability**: rerun on fresh samples and see if the same groups come back.

One limit to remember: k-means always returns exactly k groups, even if the data has no real groups at all. The elbow plot is a sanity check that the groups exist.

> "The k-means score always drops as k grows, so I plot it against k and look for the elbow, where extra clusters stop paying off. I confirm with silhouette scores, stability and whether the clusters are useful."
