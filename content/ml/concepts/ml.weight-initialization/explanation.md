**Weight initialization** is how you choose a network's weights before training starts. They must be **random**, and at the **right scale**, or training fails before it begins.

Why care: "Why not initialize all weights to zero?" is a favourite fresher question, and a bad starting scale causes vanishing or exploding gradients.

**Why not all zeros?** If every weight in a layer starts equal, every neuron in that layer computes exactly the same output. Backpropagation then gives each of them exactly the same gradient, so they stay identical copies after every update. A layer of 256 neurons behaves like a single neuron. Random starting values **break this symmetry**, so neurons can learn different features.

**Why the scale matters.** Each neuron adds up `n` inputs times weights, where `n` is its number of inputs. The spread of that sum grows with `n` and with the size of the weights, and the effect repeats in every layer:

- **Too small** (for example 0.01): the outputs shrink layer after layer toward zero. Signals and gradients vanish.
- **Too large** (for example 1.0 with 256 inputs): the sums are huge. A tanh activation, which squashes numbers into −1 to 1, is pinned at ±1 where its slope is 0, so gradients vanish there too. Without a squashing activation, values explode.

**The fix: scale by the number of inputs.**

```text
Xavier (Glorot):  random weights with variance 1 / n    for tanh or sigmoid
He (Kaiming):     random weights with variance 2 / n    for ReLU
```

Variance is the square of the spread (standard deviation), so with `n = 256` Xavier uses a spread of 1/16. ReLU sets half its inputs to zero, so He doubles the variance to make up for it. Biases can simply start at zero; the random weights already break the symmetry.

In a simulated 5-layer tanh network with 256 neurons per layer, the spread of the outputs falls from 0.16 to almost 0 with weights of 0.01. It is stuck near ±1 with weights of 1.0. With Xavier it stays usable, about 0.6 down to 0.3.

> All-equal weights make every neuron in a layer identical forever, so weights start random. Their scale must keep each layer's output spread steady: too small vanishes, too large explodes or saturates. Xavier uses variance 1/n for tanh or sigmoid, He 2/n for ReLU.
