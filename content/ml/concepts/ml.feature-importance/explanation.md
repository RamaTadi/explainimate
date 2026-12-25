**Feature importance** answers "which inputs does this model rely on?" For random forests there are two common measures, and they can disagree.

Why care: stakeholders always ask which features matter, and interviewers like to ask why the default answer can mislead.

**1. Impurity importance (built in).** Every split in every tree reduces impurity, the mixing of classes in a group. Credit that reduction to the feature the split used, add it up over all trees, and scale the totals to sum to 1. It comes free with training.

The pitfall: it is measured on the **training** data. A feature with many distinct values offers many possible split points, so it can always find splits that fit the training rows by accident. Add a random `house_id` column (a unique number per house, meaningless for price) and it may score as high as a real feature (illustrative):

```text
impurity importance:  size 0.34  distance 0.22  house_id 0.20  rooms 0.14  age 0.10
```

**2. Permutation importance (measured on new data).** Take the trained model and a validation set it never saw:
1. Score it: accuracy 0.88.
2. **Shuffle one column**, say `size`, randomly mixing its values between rows. Every other column stays the same. The sizes stay realistic but no longer belong to their houses.
3. Score again: 0.66. The **drop**, 0.22, is size's importance.

Shuffle `house_id` instead and accuracy barely moves (0.88 → 0.87). The model learned nothing from it that holds on new data, so its importance is about zero.

```text
permutation importance:  size 0.22  distance 0.12  rooms 0.05  age 0.02  house_id 0.01
```

**Pitfalls of both.**
- **Correlated features** share credit. If `size` and `rooms` carry the same information, shuffling one lets the model lean on the other, so both look less important than they are. Group or drop near-duplicates before reading the numbers.
- Importance describes the **model**, not the world. A high score means the model uses the feature, not that the feature causes the outcome.

An experienced engineer reports permutation importance on validation data, repeats the shuffle a few times to see the spread, and checks for correlated features.

> "Impurity importance sums how much each feature's splits reduced impurity in training; it is fast but inflated for many-valued features. Permutation importance shuffles one column in validation data and measures the score drop, which shows what the model really relies on. Both get confused by correlated features."
