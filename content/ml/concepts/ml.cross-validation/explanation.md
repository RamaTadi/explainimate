**k-fold cross-validation** scores a model several times on different held-out parts of the data and averages the results, instead of trusting one validation split.

Why care: one validation split can be lucky or unlucky. With a small dataset, two different random splits can give scores that differ by several points, and you may pick the wrong model because of that luck.

**How it works** (k = 5):
1. Cut the training data into 5 equal parts called **folds**.
2. Round 1: train on folds 2–5, score on fold 1.
3. Round 2: train on folds 1, 3, 4, 5, score on fold 2. Continue until every fold has been the validation fold once.
4. Report the **average** of the 5 scores, and their **spread** (how far they differ).

```python
from sklearn.model_selection import cross_val_score

scores = cross_val_score(model, X_train, y_train, cv=5)
print(scores.round(2))  # illustrative: [0.82 0.79 0.85 0.8  0.84]
print(scores.mean())    # about 0.82
```

**Why it is better than one split.** Every row is used for validation exactly once and for training k − 1 times. The average of 5 scores moves less from one random cut to another than a single score does. The spread is useful too: 0.82 ± 0.02 is a trustworthy number; 0.82 ± 0.08 says the model is unstable or the data is too small.

**What you do with it.** Use the cross-validated average to compare models or settings and pick the best. Then train the chosen model once more on **all** the training data. The 5 fold models were only for measuring. The **test set** stays outside this loop and is scored once at the end.

**The cost.** You train k models instead of one, so it takes k times as long. k = 5 or 10 is common. With a huge dataset a single validation split is often enough, because its score is already stable.

> "k-fold cross-validation splits the training data into k folds, trains k times holding out a different fold each time, and averages the scores. Every row is validated once, so the estimate is more stable than one split, at k times the training cost."
