**Self-attention** is attention where a sentence looks at **itself**: every token scores every token in the same sentence, including itself, and builds a new vector from them.

Why care: it is the central operation of the transformer and a near-certain interview question.

**Compared with seq2seq attention.** In translation with attention, the decoder looked at a *different* sequence, the encoder's states. In self-attention there is one sequence, and every token is both the one looking and one of the things looked at.

**The steps for one token**, say "sat" in "the cat sat on mat":

1. **Score**: take the dot product (multiply matching numbers, add them up) of the vector for "sat" with the vector of every token. A bigger dot product means the two vectors point the same way.
2. **Weights**: apply softmax to the five scores, so they become positive and add up to 1.
3. **Mix**: the new vector for "sat" is the weighted sum of all five token vectors.

With illustrative 3-number vectors, "sat" ends up with weights 0.06, 0.19, 0.51, 0.10, 0.14 over "the cat sat on mat".

**Every token at once.** All five tokens do the same thing, so there are 5 × 5 = 25 scores, a grid where row i holds token i's weights. Each row adds up to 1. The whole grid is computed with two matrix multiplications:

```python
import numpy as np

def softmax(s):
    e = np.exp(s)
    return e / e.sum(axis=1, keepdims=True)

scores = X @ X.T            # every pair of tokens at once
weights = softmax(scores)   # one row of weights per token
Y = weights @ X             # one new vector per token
```

The output has one new, context-aware vector per token. Nothing waits on a previous step, so it runs in parallel.

**What real models add.** With raw vectors, the same numbers must say what a token looks for and what it offers. Real models first turn each vector into a **query, key and value** with learned weights, scale the scores, and run several attention "heads" side by side. The core stays the same: score, softmax, mix.

> "Self-attention lets each token in a sequence attend to every token in the same sequence: it scores each pair, softmaxes each row into weights and replaces each token's vector with the weighted mix, all in parallel."
