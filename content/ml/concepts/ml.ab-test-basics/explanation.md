An **A/B test** is a controlled experiment on real users: show some the old version, some the new one, at the same time, and compare a metric.

Why care: it is how product teams decide whether a change actually helps. "What is an A/B test and why randomize?" opens most experimentation interviews.

**The trap it avoids.** We ship a new "Buy" button and the purchase rate rises from 10% to 11.5%. But a holiday sale started that same week. A **before/after** comparison cannot tell which one caused the rise.

**How it works.**

1. **Randomize**: each new user gets a coin flip. One side goes to **control** (A, the old button), the other to **treatment** (B, the new button).
2. Keep each user in their group for the whole test, so nobody sees both versions.
3. Run both versions **at the same time**, so the sale, the weather and the news hit both groups equally.
4. Measure one metric chosen in advance, for example **conversion rate**: the share of users who buy.

**Why randomization matters.** A coin flip ignores everything about a user. So the groups end up alike on average in device, age, habits and things you never measured. The button becomes the **only systematic difference**, and a real gap between the groups can be blamed on it. That is what lets an A/B test show cause, not just correlation.

**Reading the result (illustrative).**

```text
A: 1,000 / 10,000 = 10.0%      B: 1,100 / 10,000 = 11.0%
lift = +1.0 point   chance alone: about ±0.85 points
p ≈ 0.02   95% CI for the lift: +0.15 to +1.85 points
```

Two identical groups still differ a little by chance. A significance test asks whether the gap is bigger than that noise. Here p is below 0.05 and the interval excludes zero, so the new button helps.

**Ground rules.** Fix the metric, sample size and duration before starting. Randomize per user. Let the test decide, not a glance at the bars.

> "An A/B test randomly assigns users to control and treatment and runs both at once. Randomization makes the change the only systematic difference, so a statistically significant gap in the pre-chosen metric is caused by the change."
