**PCA** (principal component analysis) replaces many features with a few new ones. It finds the directions in which the data **spreads out the most**, and describes each point by its position along those directions.

Why care: PCA is the standard way to shrink the number of features, which fights the curse of dimensionality, speeds up models and lets you plot high-dimensional data in 2D.

**Example.** Two features that move together, like a house's floor area and its number of rooms. On a scatter plot the points form a tilted, stretched cloud. Most of the information is *where along the stretch* a point sits.

**How it finds the directions.**
1. **Centre** the data: subtract each feature's mean, so the cloud sits around the origin.
2. Try a line through the centre and drop every point straight onto it (project it). Measure the **variance** of those positions along the line: how spread out they are.
3. The line with the largest variance is the **first principal component (PC1)**: the long side of the cloud.
4. **PC2** is perpendicular to PC1 and captures the most of the spread that remains. With more features, PC3, PC4 and so on follow, each perpendicular to the ones before.

In the lesson's example cloud:

```text
total variance   5.15
along PC1        4.84   -> explains 94% of the variance
along PC2        0.30   -> explains  6%
```

**Explained variance** is the share of the total spread each component keeps. Keep only PC1 and each point becomes one number instead of two, while 94% of the variance survives. The 6% you drop is the small sideways wobble.

**Practical points.**
- **Scale features first.** PCA chases variance, so a feature measured in large units would dominate every component.
- The new features are mixtures of the old ones, so they are harder to explain to people.
- PCA finds straight-line directions only, and it ignores labels: the direction with the most spread is not always the one that predicts best.

> "PCA rotates the data onto new perpendicular axes ordered by how much variance they capture: PC1 along the widest spread, PC2 next, and so on. Keep the first few components that explain most of the variance; scale features first."
