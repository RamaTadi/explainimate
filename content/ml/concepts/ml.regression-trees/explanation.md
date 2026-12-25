A **regression tree** is a decision tree that predicts a number. It cuts the data into regions with yes/no questions and predicts one flat value in each region: the average of the training examples inside it.

Why care: this is how every tree-based model, including random forests and gradient boosting, predicts prices, demand or durations. Its step shape also explains a classic interview point: trees cannot extrapolate.

**The smallest example.** Predict ice creams sold from the day's temperature (illustrative data, 24 days):

```text
no question:           predict 55 for every day    (average of all 24 days)
temperature > 17.5?    no  → predict 27            (average of the 10 cooler days)
                       yes → predict 75            (average of the 14 warmer days)
```

**How it picks the question.** The tree tries every possible threshold. For each one, both sides predict their own average, and the tree measures the **squared error**: the sum of each point's squared distance from its side's average. It keeps the threshold with the lowest error. Here that is 17.5 °C, where cool and warm days separate most cleanly.

**Then it repeats.** Each side is split again with the same rule, giving four regions, then eight. Every region predicts a flat number, so the prediction is a **step function**: a staircase that gets closer to the true curve as the tree gets deeper.

**Two consequences.**
- **Too deep overfits.** If the tree keeps splitting until each leaf holds one training day, the staircase passes through every point and copies the noise. Limit the depth, or require a minimum number of rows per leaf.
- **No extrapolation.** Beyond the warmest training day, the tree still predicts the last step's average. On a 40 °C day it predicts the same as on a 34 °C day, even if sales keep rising. A tree can never predict above its highest or below its lowest training average.

**What is the same as classification.** The routing is identical: questions lead to a leaf. Only the leaf value (an average instead of a majority class) and the split score (squared error instead of class mixing) change.

> "A regression tree splits the feature range at the thresholds that most reduce squared error and predicts the average target in each region. Its predictions are a step function, so it approximates curves well but cannot extrapolate beyond the training range."
