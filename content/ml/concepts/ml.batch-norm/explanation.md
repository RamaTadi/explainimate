**Batch normalization** (batch norm) is a layer that rescales each neuron's outputs, across the examples in a mini-batch, to mean 0 and spread 1. Then it applies a learned scale and shift.

Why care: it is in most image networks, it makes deep nets train faster, and "how does batch norm behave at inference?" is a common follow-up.

**The problem.** Feature scaling puts a model's *inputs* on a common scale. But inside a deep net, each layer's input is the previous layer's output, and that keeps changing as earlier weights update. The next layer chases a moving, oddly scaled target.

**The mechanism, for one neuron.** Take its outputs for a mini-batch of 4 examples: `2, 6, 4, 8`.

1. Batch mean μ = 5, standard deviation σ ≈ 2.24.
2. Subtract the mean and divide by σ: `−1.34, 0.45, −0.45, 1.34`. Now mean 0, spread 1.
3. Multiply by a learned **scale γ** (gamma) and add a learned **shift β** (beta). With γ = 2, β = 1: `−1.68, 1.89, 0.11, 3.68`.

γ and β are ordinary parameters learned by gradient descent. They let the network pick whatever scale works best, even undo the normalization if that helps. Each neuron (each feature) gets its own μ, σ, γ and β.

**Why it helps.** Each layer receives inputs on a steady scale, so gradients behave better. You can use a higher learning rate and train in fewer steps, and the net is less sensitive to how weights were initialized. Because μ and σ depend on which examples share the batch, they add a little noise, which acts as mild regularization.

**Training vs inference.** In training, μ and σ come from the current batch. At inference you may have a single example, so the batch statistics would be meaningless. Instead the layer uses **running averages** of μ and σ collected during training. That is why you must switch the model to evaluation mode before predicting. Batch norm also works poorly with very small batches, where μ and σ are noisy.

> Batch norm normalizes each neuron's outputs over the mini-batch to mean 0 and spread 1, then applies a learned scale and shift. It stabilizes training and allows higher learning rates. At inference it uses running averages saved during training, not batch statistics.
