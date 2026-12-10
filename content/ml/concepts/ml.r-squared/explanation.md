**R-squared** (written R²) tells you how much better a regression model is than the laziest possible guess: predicting the **mean**, the average of the target, for everyone.

Why care: it is the most quoted regression score, and interviewers like to ask what it means and whether it can be negative.

**Example.** Five students' test scores (out of 10) against hours studied are 2, 4, 5, 4, 6. Their mean is 4.2.

```python
from sklearn.metrics import r2_score
y = [2, 4, 5, 4, 6]
print(r2_score(y, [4.2] * 5))                  # 0.0    always guess the mean
print(r2_score(y, [2.6, 3.4, 4.2, 5.0, 5.8]))  # 0.727  a fitted line
print(r2_score(y, [2.2, 2.4, 2.6, 2.8, 3.0]))  # -1.136 a bad line
```

**How it is built.** Draw each error as a square, as in MSE, and add up the areas.

- Guessing the mean leaves a total of **8.8**. This is all the variation in the scores.
- The fitted line leaves **2.4**.
- R² = 1 − 2.4 ÷ 8.8 = **0.73**. The line removes 73% of the squared error the mean leaves, often phrased as "explains 73% of the variance" (variance: how spread out the values are).

**Reading it.**
- **1**: perfect, every square has vanished.
- **0**: no better than guessing the mean.
- **Below 0**: worse than the mean. The bad line leaves 18.8, more than 8.8, so R² = 1 − 18.8 ÷ 8.8 = −1.14. There is no lower limit.

On the data a line was fitted to, R² cannot go below 0. On new test data it can, and a negative test R² is a loud warning: the model has learned noise, or something in the pipeline is broken.

**What it does not tell you.**
- Whether the errors are small enough. R² has no units, so report it next to RMSE, which is in points or dollars.
- Whether the model generalizes. Adding more features never lowers R² on the training data, even useless ones, so judge it on held-out data.
- Whether hours *cause* higher scores.

> R² = 1 − (model's squared error ÷ squared error of always predicting the mean). 1 is perfect, 0 is no better than the mean, and it is negative when the model is worse than the mean, which can happen on test data.
