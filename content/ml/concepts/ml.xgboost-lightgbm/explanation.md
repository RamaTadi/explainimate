**XGBoost**, **LightGBM** and **CatBoost** are three popular libraries for gradient-boosted decision trees. They run the same core algorithm, adding small trees one at a time with each fixing the remaining errors, and they are usually the strongest choice for **tabular data**: rows and columns, like a spreadsheet.

Why care: "why do boosted trees win on tabular data?" and "which hyperparameters matter?" come up in almost every applied ML interview.

**Why they win on tables.**
- A split only compares one value with a threshold, so features need **no scaling**, and numbers and categories mix freely.
- **Missing values** are handled: each split learns which branch missing values should follow.
- A path of splits captures **interactions**, such as "young *and* high income".
- Boosting keeps reducing bias, while built-in regularization and sampling keep variance in check.

**How the trees grow.**
- **Level-wise** (XGBoost's default): split every node at one depth before going deeper. Trees stay balanced.
- **Leaf-wise** (LightGBM): always split the single leaf that reduces the loss most. For the same number of leaves it reaches lower training error, but trees grow deep and lopsided and can overfit small datasets.
- **Symmetric** (CatBoost): every node at a level asks the same question. CatBoost also encodes categorical columns for you.

**The dials.** Names differ slightly per library.

```text
n_estimators         number of trees
learning_rate        how much of each tree is added
max_depth/num_leaves size of each tree
min_child_samples    fewest rows allowed in a leaf
subsample/colsample  random fraction of rows/columns per tree
reg_lambda           penalty on large leaf values
```

**A practical recipe.**
1. Set a small learning rate, such as 0.05, and many trees.
2. Use **early stopping**: stop adding trees when the score on a validation set stops improving.
3. Tune tree size next. If the model overfits (training score much better than validation), make trees smaller, raise the minimum rows per leaf, add sampling or regularization.

Raising the learning rate or the tree size makes each tree do more and overfits faster. Lowering them needs more trees but usually generalises better.

> "Gradient-boosted trees win on tables because splits need no scaling, handle missing values and capture interactions. XGBoost grows level-wise, LightGBM leaf-wise, CatBoost symmetric trees. Tune learning rate with early stopping, then tree size, sampling and regularization."
