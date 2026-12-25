Plain recurrent neural networks (RNNs) **forget**: they struggle to connect a word with another word many steps earlier. The cause is how they are trained, **backpropagation through time**, and the vanishing gradient it suffers from.

Why care: this is the standard question that leads to LSTMs and GRUs.

**An example of a long-range link.**

```text
The cats that we saw yesterday near the old station were hungry.
```

To predict "were" rather than "was", the network must remember "cats", nine words earlier.

**Backpropagation through time (BPTT).** To train an RNN, unroll it over the sequence. It then looks like a deep network with one layer per time step, all sharing the same weights. Compute the loss at the end and run ordinary backpropagation back through every step. The shared weights collect gradient from every step.

**Multiplied at every step.** On its way back, the gradient is multiplied at each step by a local factor: roughly the recurrent weight times the slope of tanh, which is at most 1. Over many steps these factors compound, just like layers in a deep network:

```python
print(0.5 ** 9)   # 0.002  vanishes
print(1.5 ** 9)   # 38.4   explodes
```

**Vanishing means forgetting.** With factors below 1, the gradient that links "were" back to "cats" is about a five-hundredth of its starting size. The part of the update that would teach the network "remember the subject" is almost zero. So the weights learn mostly from **nearby** words, and in practice a plain RNN only uses the last several steps of context.

**Exploding.** With factors above 1, the gradient grows huge instead. Updates jump wildly and the loss can become NaN (not a number).

**The fixes.**
- **Gradient clipping**: cap the gradient's size before each update. This tames exploding gradients.
- **Truncated BPTT**: only backpropagate through the last k steps. It saves time, but links longer than k cannot be learned.
- **LSTM and GRU cells**: they add **gates** and a memory path that is updated mostly by addition, so the gradient can flow across many steps without shrinking. This is the real cure for vanishing, covered next.

> "RNNs are trained by backpropagation through time: unrolled, the gradient is multiplied by a factor at every step. Below 1 it vanishes, so long-range links are never learned and early words are forgotten; above 1 it explodes. Clipping handles exploding; LSTM and GRU cells handle vanishing."
