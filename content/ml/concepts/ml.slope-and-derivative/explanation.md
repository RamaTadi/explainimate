A **derivative** is the slope of a curve at a single point: how fast the output changes when you nudge the input a tiny bit.

Why care: every model is trained by asking "if I change this number slightly, does the error go up or down, and how fast?" That question is a derivative.

**Start with a straight line.** Its **slope** is rise over run: how much `y` goes up for each step to the right. A line has one slope everywhere.

**A curve has a different slope at each point.** Take `f(x) = x²`. To find the slope at `x = 1`, nudge `x` by a small step `h` and divide the change in `f` by `h`:

```python
f = lambda x: x * x
for h in [1, 0.1, 0.001]:
    print(h, (f(1 + h) - f(1)) / h)
# 1 3.0
# 0.1 2.1...
# 0.001 2.0009...
```

As the step shrinks the answer settles on **2**. That limit is the derivative at `x = 1`. On a picture it is the slope of the **tangent**, the straight line that just touches the curve there. For `x²` the derivative is `2x` everywhere: 0 at `x = 0`, −3 at `x = −1.5`.

**Read the sign and the size.**

- Positive: the output rises as the input grows.
- Negative: the output falls as the input grows.
- Zero: flat, as at the bottom of a valley.
- Bigger size: steeper.

**The gradient: many inputs at once.** A model's error depends on many numbers, not one. Take each input in turn, hold the others still, and find its slope. The list of slopes is the **gradient**, a vector (a list of numbers that also has a direction). For `f(x, y) = x² + y²` at the point (1, 0.5) the gradient is `[2x, 2y] = [2, 1]`.

The gradient points in the direction where the output **climbs fastest**. So to make an error smaller, a model takes a small step in the **opposite** direction, downhill, and repeats. That loop is gradient descent, the engine of most training.

> A derivative is the slope at a point: how much the output changes per tiny change in the input. The gradient is the vector of those slopes for every input; it points uphill, so training steps against it to lower the error.
