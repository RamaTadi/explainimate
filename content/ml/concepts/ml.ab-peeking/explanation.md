**Peeking** is checking an experiment's p-value again and again and stopping the moment it looks significant. It quietly turns a 5% false-alarm rate into something much larger.

Why care: dashboards make peeking effortless, and "why is checking the p-value every day a problem?" is a classic experimentation interview question.

**Example (simulated).** Run an **A/A test**: both groups see exactly the same page, so there is no real difference. Recompute the p-value each morning for 30 days.

```text
day 1-8:  p between 0.5 and 0.96
day 11:   p = 0.024   <- "significant!" Stop and ship?
day 30:   p = 0.62    <- the dip was noise
```

**Why it happens.** When there is no real effect, the p-value does not settle near 1. It wanders up and down as data arrives, and any single day has a 5% chance of being below 0.05. A test with one planned look gives you one chance to be fooled. Thirty looks give you thirty chances, and the wander only needs to touch the line once. In 20,000 simulated A/A tests:

| decision rule | false winners |
|---|---|
| one look, at the planned end | 5% |
| stop at the first daily p < 0.05 | about 28% |

Stopping early also exaggerates effects: you stop on a lucky high point, so the measured lift is bigger than the real one.

**Fixes.**
1. **Fixed horizon**: compute the sample size before starting and make the decision once, at the planned end. Watching dashboards for bugs is fine; stopping because of the p-value is not.
2. **Sequential testing**: a method designed for repeated looks. Its threshold is very strict early (about 0.0004 on day 11 of 30 in our example) and loosens near the end. The overall false-alarm rate stays at 5%, and a truly large effect can still stop the test early.

> "If you check the p-value repeatedly and stop the first time it dips below 0.05, every look is another chance for noise to cross the line, so false positives climb well above 5%. Fix the sample size and test once, or use a sequential test designed for continuous monitoring."
