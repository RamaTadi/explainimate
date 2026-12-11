**Bagging** and **boosting** both combine many models, usually decision trees, into one ensemble. They differ in how the trees are built, and so in which kind of error they remove: bagging mainly cuts **variance**, boosting mainly cuts **bias**.

Why care: "bagging vs boosting: which reduces variance, which reduces bias?" is one of the most common ensemble questions.

**Bagging: side by side.** Bagging (bootstrap aggregating) trains each tree **independently**, so they can be trained in parallel.
1. Draw a bootstrap sample: rows picked at random **with replacement** from the training set, so each tree sees a slightly different dataset.
2. Grow a deep tree on it. A deep tree has low bias but high variance: it fits its own sample's noise.
3. Average the trees' predictions, or take a majority vote.

Each tree's noise points a different way, so averaging cancels much of it. Variance falls; bias stays about where one deep tree had it. Adding more trees rarely hurts. **Random forest** is bagging plus a random subset of features at each split.

**Boosting: in a chain.** Boosting trains trees **in sequence**.
1. Start with a shallow tree. Alone it is too simple: high bias.
2. Train the next tree on what the ensemble still gets wrong: the residuals in gradient boosting, or reweighted mistakes in AdaBoost.
3. Add it in, usually scaled down by a learning rate, and repeat.

Each tree fixes part of the remaining error, so the sum of many simple trees becomes a flexible model. Bias falls. But every round keeps chasing the training error, so with too many rounds boosting **overfits**. Use a small learning rate and stop early on validation data.

**Side by side.**

```text
                 bagging              boosting
trees trained    in parallel          in sequence
base trees       deep, overfit alone  shallow, too simple alone
mainly reduces   variance             bias
more trees       rarely hurts         can overfit
example          random forest        gradient boosting, AdaBoost
```

**Rule of thumb.** If one model **overfits** (high variance), bag it. If it **underfits** (high bias), boost it.

> "Bagging trains deep trees independently on bootstrap samples and averages them, which reduces variance. Boosting trains shallow trees in sequence, each fixing the last one's errors, which reduces bias but can overfit without early stopping."
