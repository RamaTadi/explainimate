A **stratified split** divides the data so that every part keeps the same mix of classes as the whole. It splits each class separately: 20% of the fraud rows go to the test set, and 20% of the normal rows do too.

Why care: when one class is rare, a plain random split can leave the test set with almost none of it, or none at all. Then you cannot measure the very thing the model is for. Rare classes are the norm in fraud, disease screening and failure prediction.

**Example.** 100 card transactions, 5 of them fraud (5%). Cut 20 rows for the test set.

```python
from sklearn.model_selection import train_test_split
X = list(range(100))
y = [1] * 5 + [0] * 95          # 5 fraud cases (5%)

_, _, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=1)
print(sum(y_tr), sum(y_te))     # 5 0   <- plain split: no fraud to test on

_, _, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=1)
print(sum(y_tr), sum(y_te))     # 4 1   <- stratified: 5% in both
```

**Why random is risky.** A random 20-row test set drawn from these 100 rows contains **zero** fraud cases about **1 time in 3** (about 32%). With no fraud in the test set, "how much fraud does it catch?" has no answer. Even when one or two fraud rows do land there, the fraud share swings from split to split, so the scores swing too.

**How stratifying fixes it.** Passing `stratify=y` tells the split to use the labels: it splits the 5 fraud rows 4 to 1 and the 95 normal rows 76 to 19. Both sets end up at 5% fraud, and every split you make looks like the real data.

**When to use it.**

- Always for classification with a rare class; it costs nothing otherwise.
- Also for **cross-validation**, which splits data into several parts called folds: each fold should keep the class mix.
- Not for time-ordered data, which is split by date instead.

Stratifying only fixes the split. Training on a rare class has its own problems, handled separately.

> A stratified split keeps the class proportions the same in train and test by splitting each class separately. With rare classes, such as 5% fraud, a random split can leave the test set with no positives at all, so the evaluation becomes meaningless.
