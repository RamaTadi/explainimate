PCA (principal component analysis) turns d features into d new components, ordered from most to least **explained variance**: the share of the data's total spread each one captures. Choosing how many to keep means reading those shares.

Why care: "how many components do you keep?" is the standard follow-up to any PCA answer, and "PCA vs feature selection?" often comes next.

**Example.** An illustrative dataset with 8 features, scaled so each has the same variance. PCA gives 8 components:

```text
component        PC1   PC2   PC3   PC4   PC5   PC6   PC7   PC8
explained (%)   42.1  30.5  15.8   7.8   1.8   0.9   0.6   0.5
cumulative (%)  42.1  72.6  88.4  96.2  98.1  99.0  99.5 100.0
```

**The scree plot.** Draw the explained variance as bars, one per component; the bars always shrink from left to right. Add a line for the **cumulative explained variance**: the running total, which climbs towards 100%.

**Three ways to choose.**
1. **Variance target.** Keep the fewest components whose cumulative share reaches a target, often 95%. Here that is 4 components: 8 features become 4 while 96.2% of the variance stays.
2. **Elbow.** Look for where the bars suddenly flatten. After PC4 the bars are tiny, so the elbow agrees: 4.
3. **Downstream score.** If PCA feeds a model, try several counts and keep the one with the best validation score. For a 2D plot you simply keep 2.

The tiny components at the end often carry mostly noise, so dropping them can even help a model.

**PCA vs feature selection.** Both reduce the number of features, in different ways.
- **Feature selection** keeps some of the original columns, such as income and age, and drops the rest. The result is easy to explain.
- **PCA** builds new columns, each a weighted mix of *all* the original features. It often keeps more information in fewer columns, but "component 2" is hard to explain to a business user.

**Two habits.** Scale features before PCA. Fit PCA on the training data only, then apply the same transformation to validation and test data, so no information leaks from them.

> "I plot explained variance per component and the cumulative curve, then keep the fewest components that reach about 95%, checking the elbow or a validation score. PCA creates new mixed features; feature selection keeps original, interpretable columns."
