In mini-batch gradient descent, the **batch size** B is how many training examples each step averages over. One knob, three effects.

Why care: "what happens if you increase the batch size?" is a common interview question.

**1. Gradient noise goes down, slowly.** A batch's gradient is an average of B per-example gradients, so it is a noisy estimate of the true gradient over all the data. Averaging more examples shrinks the noise like **1/√B** (one over the square root of B). So 4× the batch only **halves** the noise: diminishing returns.

**2. Steps per epoch go down.** An epoch is one pass over the data, so steps per epoch = dataset size ÷ B. With 50,000 examples (illustrative):

| batch size | steps per epoch | noise vs one example |
|---|---|---|
| 1 | 50,000 | 1 |
| 32 | 1,563 | 0.18 |
| 256 | 196 | 0.06 |
| 4,096 | 13 | 0.016 |

**3. Memory per step goes up.** The GPU (the chip models train on) must hold the whole batch and its intermediate results, so memory grows with B. That usually sets the upper limit.

**Large batches: fewer, smoother, costlier steps.** Because there are fewer steps and each is more reliable, people usually raise the **learning rate** with the batch size, often roughly in proportion, with a short warm-up (starting small and ramping up).

**Why very large batches can generalise worse.** The noise of small batches acts like random kicks. They tend to knock training out of **sharp, narrow** valleys of the loss and into **wide, flat** ones, and a wide valley still fits when new data shifts the loss a little. With very large batches the kicks almost vanish, training can settle in a sharp valley, and test accuracy can drop. This is a widely reported tendency, not a law; tuning the learning rate often closes the gap.

**Small batches** cost the other way: noisy steps, and a GPU that sits mostly idle. In practice batch sizes of **32 to 512** are the usual compromise.

> A bigger batch gives a less noisy gradient (noise ∝ 1/√B), fewer steps per epoch and more memory per step. Large batches usually need a larger learning rate and can generalise worse, because less noise lets training settle in sharp minima.
