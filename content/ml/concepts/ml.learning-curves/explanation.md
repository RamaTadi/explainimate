A **learning curve** is a chart of a model's error against how much training data it was given. It has two lines: training error and validation error, the error on held-out data the model did not train on.

Why care: it answers an expensive question before you spend money on it. "Would more data help?" is a common interview follow-up, and the learning curve is the evidence behind a good answer.

**How to make one.** Train the same model on growing slices of your training data, for example 15, 30, 50, 120 and 300 examples. After each run, record the error on that slice and on a fixed validation set. Plot both against the slice size.

**The normal shape.**
- Training error starts low, because a few examples are easy to fit, and **rises** as there are more to fit.
- Validation error starts high, because a model trained on a few examples generalizes badly, and **falls** as it sees more.
- The two curves approach each other.

**Reading it: two patterns.** Illustrative numbers from a small simulation, goal error 0.10:

| model | at 50 examples (train / val) | at 300 examples | diagnosis |
|---|---|---|---|
| straight line | 0.27 / 0.29 | 0.28 / 0.29 | high bias |
| very flexible curve | 0.07 / 0.11 | 0.09 / 0.09 | high variance |

- **High bias**: both curves flatten close together, above the goal. The model has already learned all it can. Six times the data changed nothing. Fix the model: more flexibility or better features.
- **High variance**: a big gap, with validation error **still falling** as data grows. More data closes the gap. So do regularization and a simpler model.

If both curves already sit near your goal, the model is good enough, and the effort belongs elsewhere.

**Experienced vs inexperienced.** An inexperienced engineer reacts to a weak model with "get more data" or "use a bigger model" by habit. An experienced one draws the learning curve first, because those two fixes help in opposite situations.

> "A learning curve plots training and validation error against training-set size. If they converge at a high error, it's bias and more data won't help; I'd add capacity or features. If there's a large gap that is still closing, it's variance, so more data or regularization will help."
