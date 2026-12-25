When a network won't train, check things **in a fixed order**, cheapest and most informative first, instead of changing random settings.

Why care: "the loss is not decreasing, what do you check?" and "the loss is NaN, what now?" are classic interview questions. A good answer is a method, not a guess.

**1. Overfit one small batch first.** Train on just 10 examples for a few hundred steps. A working network can memorize 10 examples, so the loss should drop **close to zero**. If it can't, the bug is in the code, not in the data size or hyperparameters: a wrong loss, labels misaligned with inputs, a layer not connected, or weights that never update.

**2. Look at the data.** Print a few inputs next to their labels. Are the labels right and in the same order as the inputs? Are the inputs scaled sensibly, with no missing or infinite values? A quick sanity number: a 10-class classifier that guesses evenly has a cross-entropy loss of about 2.3 (the natural log of 10), so that is where training should start.

**3. Read the shape of the loss curve.**

- **Flat**, stuck near its starting value: the learning rate is too small, or gradients are zero (for example, units that output 0 for every input, or weights accidentally frozen). Raise the learning rate and check that the gradients are not zero.
- **Bouncing or rising**: the learning rate is too high; each step overshoots the minimum. Lower it, often by 10×.
- **NaN** (not a number, the result of an invalid calculation such as dividing by zero or a number too large to store): usually exploding values. Lower the learning rate, add **gradient clipping**, and check for log of zero, division by zero or bad input values.

**4. Then tune.** Only once the network can overfit a batch and the training loss falls do you worry about validation performance, regularization and architecture.

Each check rules out a whole class of bugs cheaply, before you spend hours on a full run.

> First I overfit one small batch: if the loss can't reach near zero, there is a bug. Then I check the data and labels. Then I read the curve: flat means the learning rate is too low or gradients are zero, bouncing means too high, NaN means exploding values, so I lower the rate and clip gradients.
