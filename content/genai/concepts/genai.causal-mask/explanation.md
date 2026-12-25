A **causal mask** makes each token in a GPT-style model look only at itself and the tokens **before** it, never at the ones after.

Why care: "Why do we mask future tokens when training a GPT?" is a standard interview question, and a wrong mask is a classic silent bug in hand-written attention.

**The problem it solves.** In self-attention every token scores every other token. During training the model reads a whole sentence, "the cat sat on mat", and at every position it must predict the next token: after "cat" it should predict "sat". If "cat" could attend to "sat", it would simply copy the answer. Training would look perfect and the model would learn nothing useful.

**The mask.** Draw the attention scores as a grid: one row per token doing the looking, one column per token being looked at. Every cell above the diagonal is a look into the future. Before the softmax, those scores are replaced by minus infinity.

```python
import math
scores = [0.3, 2.0, 1.0, 1.8, 1.2]       # row for "sat" (illustrative)
masked = [s if j <= 2 else -math.inf for j, s in enumerate(scores)]
e = [math.exp(s) for s in masked]        # e^-inf = 0
print([round(v / sum(e), 2) for v in e])
# [0.12, 0.64, 0.24, 0.0, 0.0]
```

Since e to the power minus infinity is 0, the future tokens get **zero weight**, and the visible ones still sum to 1. Masking after the softmax by zeroing weights would leave rows that no longer sum to 1, which is why the mask goes on the scores.

**The payoff: parallel training.** With the mask, each row of the grid is an honest next-token prediction. One forward pass over a sentence of n tokens trains n predictions at once, none of which can see its own answer.

**It matches generation.** When the model writes text, future tokens do not exist yet. Each new token adds one row at the bottom of the triangle, so training and generation see exactly the same kind of context.

> A causal mask sets attention scores for later positions to minus infinity before the softmax, so each token attends only to itself and earlier tokens. It prevents copying the answer during training and lets one pass train every position in parallel.
