k-means assumes the groups are **round blobs of similar size**, and its answer depends on **where the centres start**. When either assumption breaks, it returns confident but wrong groups.

Why care: "when does k-means fail?" and "why run it several times?" are the standard follow-ups once you have explained how k-means works.

**The root cause.** Every point joins its nearest **centroid** (the centre of a group). So the border between two groups is always a straight line, exactly halfway between their two centroids. k-means can only cut space with straight lines around centres.

**Failure 1: shapes that are not round.** Two interlocking crescents are obvious to your eye. k-means with k = 2 cuts straight across both, putting half of each crescent in each group.

**Failure 2: groups of different sizes.** A big, spread-out group next to a small, tight one: the halfway border falls inside the big group, so the small group steals the big group's edge points.

**Failure 3: a bad start.** k-means only ever improves its current answer, so it can get stuck. On three clear blobs, starting all three centroids in one blob can end like this:

```text
start A (spread out):        3 blobs found         score  11.7
start B (all in one blob):   left blob split in 2,
                             other two merged      score  95.1   (stuck)
```

Here the score is the total squared distance from each point to its centroid. Lower is better.

**What to do.**
- **Run many random starts** and keep the result with the lowest score. Libraries do this by default.
- Use **k-means++**, a smarter start that spreads the first centroids far apart.
- **Scale the features** first, so one feature's units do not stretch the distances.
- For crescents, uneven densities or noise, use a method that follows shape or density, such as DBSCAN (density-based clustering).

> "k-means draws straight borders halfway between centroids, so it assumes round, similar-sized clusters and fails on crescents or uneven sizes. It can also get stuck in a bad answer from a bad start, so I run many starts with k-means++ and keep the lowest score."
