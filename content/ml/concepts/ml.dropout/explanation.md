**Dropout** reduces overfitting by randomly switching off some neurons at every training step. A switched-off neuron outputs 0 for that step.

Why care: dropout is one of the most common ways to regularize a neural network, and "Is dropout used at inference?" is a classic follow-up question.

**How it works in training.** Pick a dropout rate `p`, for example 0.5. At each training step, every neuron in the layer is dropped with probability `p`, a fresh random choice each step. The forward and backward pass run on this thinned network, so only the kept neurons' weights are updated in that step.

```python
import numpy as np
h = np.array([0.8, 1.2, 0.5, 0.9])          # a layer's outputs
p = 0.5
mask = np.random.rand(4) > p                # keep each with probability 1 − p
h_train = h * mask / (1 - p)                # e.g. [1.6, 0., 0., 1.8]
```

**Why it helps.** Without dropout, neurons can **co-adapt**: one learns to fix the mistakes of a specific partner, a fragile pattern that often memorizes the training data. With dropout, any partner may be missing, so each neuron must be useful on its own. The network learns redundant, more general features. You can also see it as training many different thinned networks that share weights, then averaging them.

**Why scale by 1 / (1 − p)?** With half the neurons off, the next layer would receive about half its usual input. Doubling the kept outputs keeps the **expected** total the same. Say four inputs of 1.0 each: in training about two survive, each doubled, giving about 4; at test time all four count once, giving 4.

**At inference, dropout is off.** Every neuron is used and nothing is scaled, because the scaling already happened during training. Predictions are deterministic. In code this is the switch between training mode and evaluation mode; forgetting it gives noisy, worse predictions.

**Practical notes.** Typical rates are 0.1 to 0.5, often on the large fully connected layers. Too high a rate underfits. Training loss is noisier and training takes longer, a fair price for less overfitting.

> Dropout randomly zeroes a fraction p of neurons at each training step and scales the rest by 1/(1 − p). This stops neurons co-adapting, so the network learns robust features. At inference dropout is turned off: all neurons are used, unscaled.
