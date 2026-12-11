The **chain rule** says: when a change passes through several steps, the total effect is the **product** of each step's own effect.

Why care: gradient descent needs the slope of the loss for every weight. In a neural network the loss sits many steps away from each weight, and the chain rule is how those slopes are found. "What role does the chain rule play in neural networks?" is a common fresher question.

**A computation graph.** Write the calculation as a chain of small steps, each a node. One weight `w`, one input `x = 3`, one target `y = 4`:

```text
p = w × x        prediction
e = p − y        error
L = e²           loss
```

At `w = 2`: `p = 6`, `e = 2`, `L = 4`.

**Each node knows its own local slope**, how much its output moves per small move of its input:

- `p = w × 3` moves 3 for each 1 of `w`: slope **3**.
- `e = p − 4` moves exactly with `p`: slope **1**.
- `L = e²` has slope `2e`, which is **4** at `e = 2`.

**Follow a small nudge.** Raise `w` by 0.01. Then `p` rises 0.03, `e` rises 0.03, and `L` rises 4 × 0.03 = 0.12. Check: at `w = 2.01` the loss is 4.1209, up 0.1209. So the slope of the loss with respect to `w` is about **12**:

```text
dL/dw = dL/de × de/dp × dp/dw = 4 × 1 × 3 = 12
```

Here `dL/dw` just means "the slope of `L` when `w` changes". Each factor is one local slope, read along the path from the weight to the loss.

**Several paths.** If a weight reaches the loss along more than one path, work out the product for each path and **add** them.

**Why this scales.** A neural network is one huge computation graph built from simple steps: multiply, add, activation. Each step has an easy local slope. Multiplying them along the paths gives the gradient of every weight. Backpropagation is the efficient way to do this for all weights at once, reusing the shared products.

> The chain rule says the derivative of a composed function is the product of the local derivatives along the path. A network is a computation graph, so each weight's gradient is the product of local slopes from that weight to the loss, summed over paths; backpropagation computes this efficiently.
