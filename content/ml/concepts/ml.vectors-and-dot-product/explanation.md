A **vector** is an ordered list of numbers, such as `[3, 1]`. Machine learning (ML) turns every example into one: a house becomes `[size, bedrooms]`, an email becomes a list of word counts. Order matters: the first number always means the same thing.

Why care: nearly every model reads vectors, and the first operation it does on them is the dot product. Interviewers ask what it measures.

**Picture it as an arrow.** With two numbers, a vector is an arrow from the origin: `[3, 1]` goes 3 steps right and 1 step up. With 50 features it is an arrow in 50 dimensions; you cannot draw it, but the arithmetic is the same.

**The dot product** multiplies matching entries and adds the results:

```python
a = [3, 1]
b = [2, 2]
print(sum(x * y for x, y in zip(a, b)))   # 3*2 + 1*2 = 8

import numpy as np
print(np.dot(a, [-1, 3]))   # 0
print(np.dot(a, [-2, -1]))  # -7
```

**What the number means.** Drop the shadow of `b` onto the direction of `a`. The dot product equals the length of `a` times that shadow. So it measures how much two arrows point the same way:

- same direction: large and positive;
- at a right angle: exactly 0 (they share no direction);
- opposite directions: negative.

Longer arrows give bigger numbers too, so the dot product mixes "how aligned" with "how long".

**Where ML uses it.** A linear model gives each feature a **weight**, a number saying how much that feature counts. Its score for one example is the dot product of the weights and the features: with weights `[2, 10]` and a house `[120, 3]`, the score is 2×120 + 10×3 = 270. Measuring how similar two examples are, and every neuron in a neural network, start from the same multiply-and-add.

> A vector is an ordered list of numbers, one per feature. The dot product multiplies matching entries and adds them; it is positive when two vectors point the same way, zero at right angles and negative when opposite. A linear model's score is weights dot features.
