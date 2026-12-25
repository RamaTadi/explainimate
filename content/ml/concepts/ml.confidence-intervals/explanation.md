A **confidence interval** (CI) is a range around an estimate that shows how far off the estimate could be. "Average delivery time is 25 minutes" becomes "25 minutes, 95% CI 21.8 to 29.0".

Why care: a single number hides its own uncertainty. Interviewers ask what "95%" means, and how to get an interval for a metric that has no textbook formula.

**Example (simulated data).** We timed 20 deliveries. Their mean is 25.05 minutes. A different 20 deliveries would give a different mean. How much could it move?

**The bootstrap.** We cannot rerun the world, so we reuse our sample:

1. Draw a **bootstrap resample**: 20 values picked from our 20 **with replacement**, so some repeat and some are left out.
2. Compute the mean of the resample (26.25, then 28.0, then 22.8…).
3. Repeat about 2,000 times. Draw a histogram of the 2,000 means.
4. Cut 2.5% off each end. The middle 95% is the **95% confidence interval**: 21.8 to 29.0 minutes.

```text
interval = [2.5th percentile, 97.5th percentile] of the resampled metric
```

The spread of the resampled means mimics how much the mean would vary if we really collected new samples.

**What "95%" means.** The true average is one fixed number. The interval is what changes from study to study. If many teams each ran this study and built an interval the same way, about 95% of their intervals would contain the true average. About 1 in 20 would miss.

**Why the bootstrap is useful.** It works for **any metric**: the median, the 90th percentile, a conversion rate, a model's accuracy. Just recompute that metric on each resample. It assumes the rows are independent and the sample represents the population.

**Width.** More data gives a narrower interval: the mean wobbles less when it averages more values. A wide interval says "we do not know yet".

> "A 95% confidence interval is a range from a method that captures the true value in 95% of repeated studies. With the bootstrap, I resample the data with replacement, recompute the metric many times, and take the middle 95% of the results."
