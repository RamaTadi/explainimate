Plain k-fold cross-validation shuffles rows into folds as if every row were independent. When that is not true, pick a splitter that copies **how new data will really arrive**.

Why care: the wrong splitter gives a cross-validated score that looks great and then collapses in production. "Which cross-validation would you use here?" is a common follow-up question.

Recall the assumption behind plain shuffling: rows are **i.i.d.**, independent of each other and drawn from the same population. Three common situations break it.

**1. A rare class: stratified k-fold.** With 3 fraud rows in 12, a random fold can end up with no fraud at all, so its recall cannot be measured and fold scores swing wildly. **Stratified** k-fold splits each class separately, so every fold keeps the same class ratio (here 1 fraud row per fold).

**2. Many rows per person: group k-fold.** A customer, patient or device often has several rows that look alike. If some of customer A's rows train the model and others validate it, the model is partly recognising A, not generalising. **Group** k-fold puts all rows of one group in the same fold, so the score answers the real question: how well does it do on **customers it has never seen**?

**3. Data in time order: time-series split.** Shuffling lets the model train on March to "predict" January: it sees the future. A **time-series split** always trains on earlier rows and validates on the block right after them, then grows the training window and moves forward:

```
round 1: train Jan–Mar        validate Apr–Jun
round 2: train Jan–Jun        validate Jul–Sep
round 3: train Jan–Sep        validate Oct–Dec
```

In code these are drop-in replacements for plain k-fold, for example `StratifiedKFold`, `GroupKFold` and `TimeSeriesSplit` in scikit-learn, the common Python machine learning library.

**Choosing.** Ask how the model will be used: on a rare class (stratify), on new users (group), on future dates (time split). Combinations exist too, such as stratified group k-fold.

> "Match the split to deployment. Stratified k-fold keeps the class ratio in each fold, group k-fold keeps each user's rows together so you measure performance on unseen users, and a time-series split trains on the past and validates on the future."
