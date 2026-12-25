The **learning rate** is the number that sets how big each gradient-descent step is:

```text
w  ←  w − learning_rate × slope
```

Why care: it is the setting that most often makes training fail, and "what happens if the learning rate is too high or too low?" is a standard question.

**Example.** The same loss curve, the same start at `w = 0` (loss 7.52), eight steps, three learning rates:

```python
lr_runs = {}
for lr in [0.005, 0.02, 0.1]:
    w = 0.0
    for _ in range(8):
        w = w - lr * 22 * (w - 0.8)   # slope of this loss
    lr_runs[lr] = round(0.48 + 11 * (w - 0.8) ** 2, 2)
print(lr_runs)   # {0.005: 1.57, 0.02: 0.48, 0.1: 130.64}
```

- **Too small (0.005):** every step is safe but tiny. After 8 steps the loss is still 1.57. Training crawls and may run out of time first.
- **About right (0.02):** big steps while the curve is steep, shrinking near the bottom. The loss reaches its minimum, 0.48.
- **Too big (0.1):** each step jumps past the bottom and lands higher up the other side. The weight bounces from side to side and the loss **grows**: 7.52, 10.6, 15.1… over 130. In a real network this ends as NaN ("not a number", an overflow).

**How to tell from the loss curve.** Nearly flat but slowly falling: too small. Zig-zagging, rising or NaN: too big. In between, a rate a bit too high still converges but wobbles.

**Schedules: change the rate over time.** In real training each step uses only part of the data, so the slope is **noisy**. A constant rate large enough for fast progress keeps the weights jittering around the bottom. A **learning-rate schedule** shrinks the rate as training goes on: big steps early to cover ground, small steps late to settle. Common shapes are dropping it by 10× at set points, or a smooth decay.

**Picking a value.** Try rates spaced by factors of 10, such as 0.001, 0.01 and 0.1, watch the training loss for a few hundred steps, and keep the largest that falls smoothly.

> The learning rate scales each gradient step. Too low and training crawls; too high and steps overshoot the minimum, so the loss oscillates or explodes. Decaying it over training gives fast early progress and a stable finish despite noisy gradients.
