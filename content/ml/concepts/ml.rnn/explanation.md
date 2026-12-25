A **recurrent neural network (RNN)** reads a sequence **one item at a time** and carries a memory from each step to the next.

Why care: RNNs are the classic deep learning model for text, speech and time series, and a standard interview topic.

**The hidden state.** The RNN's memory is a vector of numbers called the **hidden state**, written h. It starts as zeros. After each item it is updated, so it always holds a running summary of everything read so far.

**One step.** At time step t, the cell takes two things: the current input xₜ (for a word, a vector of numbers that represents it) and the previous hidden state hₜ₋₁. It combines them like a dense layer and squashes the result with tanh, a function that maps any number into the range −1 to 1:

```text
h_t = tanh(W_x · x_t  +  W_h · h_(t-1)  +  b)
```

Wₓ, Wₕ and b are weights and a bias, learned in training.

**Unrolled.** Reading "the movie was great" takes four steps: h₁ from "the", h₂ from "movie" and h₁, and so on. Drawn out over time this looks like four cells in a row, but it is **one cell with the same weights**, used four times. When the cell reads "great", everything it knows about the earlier words has to come through h₃.

**The output.** It depends on the task. To label a whole review as positive or negative, feed the last hidden state h₄ into a dense layer: one output for the whole sequence. To tag every word, produce an output at every step.

**Why this beats an MLP on sequences.**
- **Any length**: a longer sentence just means more steps.
- **Order is kept**: each state depends on what came before.
- **Weights are shared across steps**, so a pattern such as "not good" is recognised wherever it appears.

**Training.** Unroll the steps and run backpropagation through all of them, called **backpropagation through time**.

**Weaknesses.** The steps must run one after another, which is slow. And over many steps the gradient fades, so plain RNNs struggle to remember words from far back.

> "An RNN reads a sequence step by step, updating a hidden state from the current input and the previous state with the same weights at every step. The hidden state is its memory; the last state, or each step's state, feeds the output."
