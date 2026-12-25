**Least squares** is the rule linear regression uses to pick its line: choose the line whose **squared errors add up to the smallest total**.

Why care: "why squared error?" and "what is the line of best fit?" are standard fresher questions.

**The picture.** For each point, the **error** (also called the **residual**) is the vertical gap from the line to the point. Draw a square on each gap. Least squares picks the line with the smallest total area of squares.

**Example.** Hours studied 1 to 5, scores 2, 4, 5, 4, 6. For any slope, the best line passes through the centre point (3, 4.2), the mean of the hours and the mean of the scores. Turn the slope and watch the total:

```python
import numpy as np
x = np.array([1, 2, 3, 4, 5]); y = np.array([2, 4, 5, 4, 6])
for w in [0, 0.4, 0.8, 1.2, 1.6]:
    total = ((y - (4.2 + w * (x - 3))) ** 2).sum()
    print(w, round(total, 2))
# 0 8.8 · 0.4 4.0 · 0.8 2.4 · 1.2 4.0 · 1.6 8.8
```

The total falls, bottoms out at slope **0.8** with **2.4**, then rises again. Plotted against the slope it is a **bowl** with one lowest point.

**Why squares, not plain errors?**
- Plain errors cancel: points above the line (+) and below (−) can sum to zero for a bad line. Squares are always positive.
- Squaring makes big misses count much more than small ones.
- The total is a smooth bowl with a single bottom, so a formula finds it exactly: slope = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)² = 8 ÷ 10 = 0.8, intercept = ȳ − slope × x̄ = 4.2 − 2.4 = 1.8. Here x̄ and ȳ mean "the average of x" and "the average of y".

At the best fit the line goes through the mean point, and the errors above and below balance: they sum to zero.

**The price.** Because errors are squared, one far-off point (an **outlier**) can pull the whole line toward it. If that matters, minimize absolute errors instead, or deal with the outlier first.

> Least squares picks the line that minimizes the sum of squared vertical errors. Squaring stops positive and negative errors cancelling, punishes big misses, and gives a smooth bowl with one minimum that a formula can solve exactly, at the cost of sensitivity to outliers.
