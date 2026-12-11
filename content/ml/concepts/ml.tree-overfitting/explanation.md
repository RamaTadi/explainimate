A decision tree that is allowed to keep asking questions will eventually give every training example its own leaf. It then scores perfectly on the training data and worse on new data: it has **overfit**.

Why care: single trees overfit more easily than almost any other model, so "why do trees overfit and how do you stop it?" comes up in nearly every interview about trees.

**The smallest example.** Grow a tree on house data, one level deeper each time, and measure error (illustrative numbers):

```text
depth   train error   test error
  1        0.30          0.32     too simple
  3        0.10          0.15     best on new data
  full     0.00          0.27     one training row per leaf
```

Training error only ever goes down as the tree grows. Test error falls, then rises.

**Why it happens.** Each split divides the rows, so deep nodes are decided by very few examples. A leaf holding one row simply repeats that row's answer, including its **noise**: the random part, such as a mislabelled house or an unusual sale. New houses have different noise, so those last questions help nothing and hurt predictions. The deepest questions describe accidents of this particular sample, not the real pattern.

**How to control it.**
- **Pre-pruning** (stop early): set a **maximum depth**, a **minimum number of rows per leaf**, or a minimum improvement a split must bring. The tree simply stops growing.
- **Post-pruning** (cut back): grow the full tree, then remove branches whose removal does not make validation error worse. The result is often uneven, keeping depth only where it helps.

Either way, choose the limit with a **validation set** or cross-validation, never with training error, which always prefers the deepest tree.

**An experienced view.** A tree with near-zero training error is a warning sign, not a success. Compare training and validation error at several depths and pick the depth where validation error is lowest. Another option is to keep deep trees but average many of them, which is what random forests do.

> "Trees overfit because they can keep splitting until each leaf holds one training row, so they memorise the noise: training error goes to zero while test error rises. I control it with max depth or minimum leaf size, or by pruning, and choose the setting on validation data."
