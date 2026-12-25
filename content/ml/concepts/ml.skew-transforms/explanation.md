Some features are **right-skewed**: most values are small, and a long tail of rare, huge values stretches to the right. Income, house prices, website visits and purchase amounts all look like this. A **log transform** pulls that tail in.

Why care: "why log-transform a skewed feature?" is a common interview question, and skew quietly hurts models that care about the size of numbers.

**Example.** 1,000 incomes (illustrative):

```text
median 39,000   mean 51,500   largest 426,000
the few huge incomes pull the mean far above the typical value
after log10: values run from about 3.4 to 5.6, roughly bell-shaped
```

**Why skew is a problem.** The tail values dominate. In a straight-line model fitted by squared error, a handful of huge incomes pull the line toward themselves. In a distance-based model they swamp every difference between ordinary people. And after min-max scaling, all the ordinary values get squashed into a thin band near 0.

**What the log does.** The logarithm turns multiplying into adding. With base-10 logs:

```text
10,000    -> 4
100,000   -> 5
1,000,000 -> 6
```

Every **×10 becomes the same +1 step**. The huge values move much closer to the rest, while the crowded small values spread out. The histogram becomes roughly symmetric, much closer to a bell curve. The model now sees ratios ("twice the income") instead of raw gaps, which usually matches reality better: an extra 10,000 means far more at 20,000 than at 400,000.

**Practical points.**
- The log of 0 or a negative number is undefined. For counts with zeros, use **`log(1 + x)`**. Only apply it to features that cannot go negative.
- If you log the **label** (the value being predicted), convert predictions back by undoing the log.
- **Tree models do not need it.** A tree only asks "is income above some threshold?", and the log keeps the order of values, so the same splits exist.
- Do the log before scaling. It has no fitted numbers, so it cannot leak test data.

> "A right-skewed feature has a long tail of huge values that dominate linear and distance-based models. A log transform turns each ×10 into the same step, pulling the tail in so the distribution is closer to a bell curve. Use log(1 + x) with zeros; trees don't need it."
