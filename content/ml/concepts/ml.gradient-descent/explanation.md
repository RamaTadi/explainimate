**Gradient descent** is how most models learn: start with some weights, find which way the loss goes **downhill**, take a small step that way, and repeat.

Why care: it trains almost every model, and "what is gradient descent, and why does it need the gradient?" is a standard fresher question.

**The problem.** The loss is a landscape over the weights, and we want its lowest point. But the model cannot see the landscape. At its current weights it can only compute the **slope** of the loss there. With many weights, the list of slopes is the **gradient**.

**The rule.** Move each weight against its slope:

```text
w  ←  w − learning_rate × slope
```

A negative slope means the loss falls to the right, so `w` grows; a positive slope means `w` shrinks. The **learning rate** is a small number that sets how far each step goes.

**Example.** Fit `score = w × hours + 1.8` to five students by mean squared error, starting at `w = 0`:

```python
x = [1, 2, 3, 4, 5]; y = [2, 4, 5, 4, 6]
w, lr = 0.0, 0.02
for step in range(6):
    slope = sum(-2 * xi * (yi - w * xi - 1.8) for xi, yi in zip(x, y)) / 5
    w = w - lr * slope
    print(round(w, 3))
# 0.352  0.549  0.66  0.721  0.756  0.775
```

At `w = 0` the slope is −17.6, so the first step is +0.352 and the loss drops from 7.52 to 2.69. Then the steps shrink: 0.197, 0.111, 0.062… The weight closes in on 0.8, where the loss is lowest, 0.48.

**Why the steps shrink by themselves.** Each step is proportional to the slope. Near the bottom the curve flattens, the slope approaches zero, and so do the steps. You stop when the loss stops improving, or after a fixed number of steps.

**Why not just solve it?** For linear regression a formula exists. For most models, such as neural networks with millions of weights, there is none, but the gradient can always be computed, and the same rule updates every weight at once.

> Gradient descent repeatedly computes the gradient of the loss at the current weights and moves each weight a small step against it, scaled by the learning rate. Steps are large where the loss is steep and shrink as it flattens toward a minimum.
