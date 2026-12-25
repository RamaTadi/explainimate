When one GPU (graphics processing unit) is too slow, or too small, you train on several at once. The most common way is **data parallelism**, usually combined with **mixed precision**.

Why care: "how do you train on many GPUs?" and "data vs model parallelism?" are standard questions for deep-learning roles.

**Data parallelism: split the batch, average the gradients.**

1. Every GPU holds a **full copy** of the model, with identical weights.
2. Each training step, the mini-batch is split: with 4 GPUs and 8 examples, each GPU gets 2.
3. Each GPU runs the forward and backward pass on its own slice and gets its own gradient, say 0.4, 0.2, 0.6 and 0.0 for one weight.
4. An **all-reduce** step, a group communication in which every GPU sends its gradient and receives the combined result, gives every GPU the **average**: 0.3.
5. Every GPU applies the same update with that average, so all copies stay identical.

This equals training on one GPU with the full batch of 8, only faster. The cost is communication: gradients must be exchanged every step, so fast links between GPUs matter. A bigger total batch may also need a retuned learning rate.

**Model parallelism: split the model.** If the model itself does not fit in one GPU's memory, put different layers (or parts of layers) on different GPUs. The activations, each layer's outputs, flow from one GPU to the next. It is harder to keep every GPU busy, so it is used when needed, often together with data parallelism for very large models.

**Mixed precision: use smaller numbers.** By default weights and activations are 32-bit floating-point numbers. Mixed precision does most of the computation in **16-bit** numbers, which halves memory and runs much faster on modern GPUs. Two safeguards keep accuracy: a **32-bit master copy** of the weights receives the updates, so tiny updates are not rounded away; and **loss scaling** multiplies the loss by a large factor before backpropagation so small gradients do not round to zero in 16 bits, then divides the gradients back.

> Data parallelism copies the model onto every GPU, splits each batch between them, averages the gradients with an all-reduce, and applies the same update so the copies stay in sync. Model parallelism splits a model too big for one GPU. Mixed precision computes in 16-bit numbers while keeping a 32-bit master copy of the weights.
