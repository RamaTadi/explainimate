A **loss function** measures how wrong a model is, as one number. Lower is better, and zero means every prediction is perfect. "Training" a model means adjusting its parameters, the knobs it learns, to make the loss as small as possible.

Why care: the loss is the model's only sense of "better" or "worse". Whatever the loss rewards, the model will chase.

**Example.** A straight-line model predicts `y` from `x`. For each example, the **error** is the truth minus the prediction. A common loss is **mean squared error** (MSE): square every error, then average.

```python
xs = [1, 2, 3, 4, 5]
ys = [2, 4, 5, 4, 6]

def mse(slope, intercept):
    errors = [y - (slope * x + intercept) for x, y in zip(xs, ys)]
    return sum(e ** 2 for e in errors) / len(errors)

print(round(mse(0.2, 2.0), 2))   # 3.76  a poor line
print(round(mse(0.5, 2.0), 2))   # 1.15  better
print(round(mse(0.8, 1.8), 2))   # 0.48  the best straight line
```

**Why square?** Errors above and below the line would cancel out if simply added, so each is made positive. Squaring also makes big misses count much more: an error of 3 costs 9, while an error of 1 costs 1. Another loss, **mean absolute error**, averages the plain sizes of the errors instead and is less pulled by a few huge misses. The choice of loss decides which mistakes the model works hardest to avoid.

**How training uses it.** Try parameters, compute the loss, nudge the parameters in the direction that lowers it, repeat. The loss has to be computable from every example and change smoothly as the knobs turn, so each small nudge shows whether things got better.

**Loss vs metric.** A **metric** is the number people judge the model by: accuracy, or dollars off per house. Sometimes it is the same as the loss, often not. A classifier is trained with a smooth loss but reported in accuracy, because accuracy only changes when a prediction flips, which gives training no signal for small nudges. Pick the metric from the business goal, then a loss that pushes toward it.

> A loss function turns the model's errors into one number that training minimizes by adjusting parameters; MSE averages squared errors, so big misses dominate. A metric is what we report and care about, and it need not be the loss being optimized.
