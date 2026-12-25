**Gradient clipping** puts a cap on how large the gradient can be before the weights are updated. If the gradient is too long, you shrink it to a maximum length and keep its direction.

Why care: one exploding gradient can wreck a training run in a single step. Clipping is the standard guard, especially for recurrent networks, and "what is gradient clipping and when do you need it?" is a common question.

**The problem.** A normal update moves the weights by `learning rate × gradient`. Usually the gradient is modest. But sometimes the loss surface has a "cliff", or gradients **explode** as they are multiplied back through many layers or time steps. Then one gradient can be enormous, and a single update throws the weights far away. The loss spikes, or turns into NaN (not a number).

**Clipping by norm.** The gradient is a vector, one number per weight, and its **norm** is its overall length. Pick a threshold `c`.

```
if length(g) > c:
    g = g × c / length(g)
```

Example with `c = 5`: the gradient `(30, 40)` has length √(30² + 40²) = 50. It is too long, so multiply by 5 / 50 = 0.1, giving `(3, 4)`, length exactly 5. It still points the same way, so the update goes in the same direction, just a safe distance. A normal gradient like `(1.8, 2.4)`, length 3, is below the threshold and passes unchanged.

**Clipping by value** is the cruder alternative: clamp each number separately to the range −c to c. Then `(30, 40)` becomes `(5, 5)`, which points in a different direction. Clipping by norm is usually preferred because it keeps the direction.

**When you need it.** Recurrent networks, where gradients are multiplied through many time steps, and other very deep models such as transformers. Also whenever the loss shows sudden spikes or NaN. A good habit is to log the gradient norm during training: if it occasionally jumps by orders of magnitude, clipping helps. Clipping does not fix vanishing gradients; it only stops the explosion.

> Gradient clipping rescales the gradient whenever its length exceeds a threshold, keeping its direction, so one exploding gradient cannot throw the weights far away or cause NaN. It is standard for RNNs and deep models; clipping by norm is preferred over clipping each value.
