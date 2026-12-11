A **coefficient** is the weight a model learned for one feature. To read it, ask: what happens to the output if this feature goes up by **one unit** and nothing else changes?

Why care: "What does this coefficient mean?" and "How do you read an odds ratio?" come up whenever linear models are discussed.

**Linear regression: the weight adds.** In `score = 0.8 × hours + 1.8`, one more hour adds **0.8 points** to the prediction: from 3 to 4 hours, or from 9 to 10, always 0.8. With several features, each weight is the change for one more unit of **its** feature, with the others held fixed.

**Logistic regression: the weight multiplies the odds.** Here the linear score is the **log-odds**. The **odds** are `p / (1 − p)`: a pass probability of 0.75 means odds of 3, or "3 to 1". The log-odds are the natural log of the odds. Take `log-odds = 0.7 × hours − 3`:

```text
hours   log-odds   odds    probability
  3      -0.9      0.41      0.29
  4      -0.2      0.82      0.45
  5       0.5      1.65      0.62
  6       1.2      3.32      0.77
```

Each hour adds 0.7 to the log-odds. Adding to a log means multiplying, so each hour multiplies the odds by `e^0.7 ≈ 2`. This factor, `e^w`, is the **odds ratio**:
- above 1: the feature raises the odds;
- below 1: it lowers them (`e^-0.7 ≈ 0.5` halves them);
- exactly 1, when `w = 0`: no effect.

Notice the probability does **not** change by a fixed amount. It rises by about 0.16 per hour in the middle, but from 8 to 9 hours only from 0.93 to 0.96, because the S-curve flattens near 0 and 1.

**Read with care.**
- A weight is **per unit**. Measure time in minutes and the number changes. Put features on the same scale before comparing their sizes.
- "Others held fixed" gets shaky when features move together.
- A weight shows an **association** in the data, not a cause.

> In linear regression a coefficient is the change in the prediction for one more unit of its feature, others fixed. In logistic regression it changes the log-odds, so one more unit multiplies the odds by e^w, the odds ratio.
