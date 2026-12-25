**"7B"** means a model has about **7 billion parameters**. A parameter is one learned number, a weight, inside the network. **Scaling laws** describe how a model gets better, predictably, as you make it bigger and train it on more data.

Why care: "What does 7B mean?" and "What are scaling laws?" are common interview questions.

**Where the 7 billion live.** Every block's attention and feed-forward layers are matrices of weights, and there is an embedding table for the vocabulary. Add them all up and you get the parameter count. Stored as 16-bit numbers (2 bytes each), 7 billion weights take about **14 GB** of memory just to hold.

**Three knobs.** Training quality depends on:

- **N**, the number of parameters (model size);
- **D**, the amount of training data, counted in tokens;
- **C**, the compute: the total arithmetic spent on training, which grows with N × D.

**The finding.** Train many models of different sizes and measure their loss (how wrong their next-token guesses are, on text they did not train on). Plot loss against size on a **log scale**, where each step along the axis is 10× bigger. The points fall on a smooth, predictable curve called a **power law**.

| model size (illustrative) | 10 M | 100 M | 1 B | 10 B | 100 B |
|---|---|---|---|---|---|
| loss | 3.38 | 2.46 | 2.04 | 1.85 | 1.76 |

Each 10× buys a similar fractional improvement, so the absolute gains shrink: **diminishing returns**. The curve approaches a floor, because some of the next token is simply unpredictable. The same pattern holds for data and compute, as long as no other knob becomes the bottleneck: a huge model trained on too little data stops improving.

**Why it matters.** Teams fit the curve on small, cheap runs and **forecast** the loss of a run 100× larger before paying for it. It also tells them how to split a fixed budget between model size and data. Two caveats: lower loss does not mean every skill improves smoothly, and a bigger model costs more to run.

> "7B" means about 7 billion learned weights. Scaling laws show that loss falls smoothly, as a power law, when parameters, data and compute grow together, so each 10× gives a similar fractional gain and small runs can predict large ones.
