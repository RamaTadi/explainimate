**Backpropagation** is how a neural network finds the gradient of the loss for every one of its weights: it runs the network forward, then sends the error **backward**, layer by layer, using the chain rule.

Why care: "Explain backpropagation" and "forward vs backward pass?" are among the most common deep-learning interview questions. Gradient descent needs these gradients to know which way to move each weight.

**A tiny network.** One input `x = 2`, two hidden units, one output, target `y = 3`. Each hidden unit uses ReLU, an activation that keeps a positive number and turns a negative one into 0.

**Forward pass: compute and remember.**

```text
h1 = ReLU(0.5 × 2) = 1      h2 = ReLU(0.25 × 2) = 0.5
ŷ  = 1.0 × h1 + 2.0 × h2 = 2
L  = (ŷ − y)² = (2 − 3)² = 1
```

Every value is **stored**, because the backward pass needs it.

**Backward pass: send the error back.** Start at the loss. Its slope with respect to the output is `2 × (ŷ − y) = −2`: raising `ŷ` would lower the loss. Then apply one rule at each weight:

```text
gradient of a weight = (error arriving at its output) × (input it saw)
```

- Output weights: `−2 × h1 = −2` and `−2 × h2 = −1`.
- Error reaching each hidden unit: `−2 × its outgoing weight`, so `−2` and `−4`. ReLU passes it unchanged, since its input was positive.
- First-layer weights: `−2 × x = −4` and `−4 × x = −8`.

The weight feeding the unit with the bigger outgoing weight gets the bigger gradient: it has more effect on the loss.

**Update.** Gradient descent moves each weight against its gradient. With a learning rate of 0.01, the weights become 0.54, 0.33, 1.02 and 2.01. The next forward pass gives `ŷ ≈ 2.43` and the loss drops from 1 to about **0.33**.

**Why it is efficient.** Each layer's error is computed once and reused by every weight below it. So one backward pass, costing about as much as a forward pass, yields every gradient, even for millions of weights.

> Backpropagation runs a forward pass that stores each layer's values and the loss, then a backward pass that applies the chain rule from the loss to the input. Each weight's gradient is the error at its output times the input it received; gradient descent then updates the weights.
