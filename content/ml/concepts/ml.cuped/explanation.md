**CUPED** (Controlled-experiment Using Pre-Experiment Data) is a way to make an A/B test less noisy by using what you already knew about each user before the test started.

Why care: it can detect the same effect with far fewer users. "How can you detect the same effect with fewer users?" is a common senior experimentation question.

**The problem.** A test measures spend per user. Spend varies hugely between people, so the metric is noisy. In our simulation (2,000 users per group) the feature lifts spend by +$1.25, but the 95% confidence interval is −$0.15 to +$2.65. It crosses zero, so we cannot tell.

**The idea.** Much of that variation is predictable. A user who spent a lot in the 4 weeks **before** the test will probably spend a lot **during** it. That part says who the user is, not what the feature did. So subtract it:

```text
adjusted = during − θ × (before − average before)
θ = how strongly "during" follows "before" (fitted slope, here 0.80)
```

Here the **correlation** between before and during, a number from −1 to 1 for how tightly they move together, is 0.7. After the adjustment the spread between users drops from about $20 to $14.

**Why the lift stays honest.** "Before" spend was recorded before the test began, so the feature cannot change it. Random assignment gives both groups the same average "before". The adjustment therefore removes noise but leaves the expected difference between groups unchanged. Our estimate becomes +$1.42 (true value in the simulation: +$1.50).

**The payoff.** Variance is multiplied by **1 − ρ²**, where ρ is the correlation. With ρ = 0.7 that is about 0.51:

```text
95% CI, raw:    −$0.15 to +$2.65   (crosses zero)
95% CI, CUPED:  +$0.42 to +$2.41   (clear win)
```

Half the variance means about half the users for the same power, or a narrower interval with the same users.

**The rule.** The covariate (the extra variable you adjust with) must come from **before** the test, or the treatment could leak into it and bias the result. The best covariate is usually the same metric from an earlier period. New users with no history gain nothing.

> "CUPED subtracts from each user's metric what their pre-experiment data predicts. That data can't be affected by the treatment, so the lift stays unbiased, but variance drops by the squared correlation, giving narrower intervals and smaller required samples."
