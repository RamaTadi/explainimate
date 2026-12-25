The **curse of dimensionality** is what happens when you give a model many features: the space the data lives in grows so fast that your examples become sparse, and distances between them stop telling near from far. Each feature is one dimension of that space.

Why care: "more features" sounds like "more information", but with limited data it often makes models worse. Interviewers ask why.

**The counting example.** Take 10 data points. Cut each feature's range into 10 slices.
- 1 feature: 10 cells. The 10 points can fill all of them.
- 2 features: a 10 × 10 grid of 100 cells. At most 10% have a point.
- 3 features: 1,000 cells. At most 1%.
- 10 features: ten billion cells.

To keep one point per cell you need 10 to the power of the number of features. Data never grows that fast.

**Distances stop meaning much.** In a small simulation, 100 random points sit in a space with d features, and we compare the nearest and farthest point from a random spot:

| features | nearest ÷ farthest distance |
|---|---|
| 1 | 0.01 |
| 10 | 0.38 |
| 1,000 | 0.92 |

With 1,000 features, the nearest point is 92% as far away as the farthest. Each feature adds a small random difference, and summed over many features all distances pile up around the same value.

**Why it hurts models.**
- Methods that predict from similar examples, such as "find the closest past customers", cannot find truly close ones.
- With many features and few rows, some feature will match the labels **by pure chance**. The model learns that accident and fails on new data.

**What helps.**
- Keep fewer, more useful features; drop ones with no clear link to the target.
- Compress many features into a few with **dimensionality reduction**, which keeps most of the variation.
- Get more data, or penalize complex models.

Real data is often kinder than random points, because features are related and the data lies on fewer effective dimensions. That is why these fixes work.

> "As features are added, the space grows exponentially, so a fixed dataset becomes sparse and distances become nearly equal. Models then find chance patterns. I'd counter it with feature selection, dimensionality reduction, regularization or more data."
