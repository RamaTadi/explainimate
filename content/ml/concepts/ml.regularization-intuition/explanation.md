**Regularization** means changing what a model is trained to minimise so that it prefers simpler answers. The usual way is to add a **penalty** for large weights (the numbers the model learns) to the loss:

```text
total loss = fit error + λ × (size of the weights)
```

**λ** (the Greek letter lambda) is the penalty strength, a knob you set before training.

Why care: regularization is the standard fix for overfitting, and "what is regularization and why is it used?" is a core fresher interview question.

**Example (illustrative).** Fit a very flexible curve, with 10 adjustable weights, to 10 noisy points that follow a gentle wave. Then score it on fresh points it never saw:

| penalty λ | the curve | training error | test error |
|---|---|---|---|
| none | wiggles through every point | 0.01 | 0.21 |
| small | a smooth wave | 0.03 | **0.06** |
| very large | almost a flat line | 0.18 | 0.30 |

With no penalty the curve **memorises the noise**: near-perfect on the training points, poor on new ones. A small penalty gives up a little training error and cuts the test error by more than two thirds.

**Why it works.** To bend sharply through every noisy point, the curve needs enormous weights that cancel each other out. The penalty makes large weights expensive. Training now balances two goals, fitting the points and keeping the weights small, and the cheapest compromise is a smoother curve that follows the real pattern instead of the noise.

**The knob cuts both ways.** Too little penalty and the model still overfits. Too much and it cannot bend at all: it **underfits**, missing the real pattern. λ is a hyperparameter, so pick it by trying several values and keeping the one with the lowest error on a **validation set** (data held back from training), not the test set.

The two most common penalties, the sum of squared weights (L2) and the sum of absolute weights (L1), come later. Other techniques that limit complexity, such as stopping training early, are also called regularization.

> Regularization adds a complexity penalty, usually on weight size, to the loss, so the model trades a little training error for a simpler fit that generalises better. Its strength λ is tuned on validation data: too small still overfits, too large underfits.
