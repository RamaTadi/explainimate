A **mixture of experts** (MoE) model splits its feed-forward layer into many smaller networks, called **experts**, and runs only a few of them for each token.

Why care: "How does an MoE model use fewer active parameters per token?" is a common senior question about efficient LLMs (large language models).

**From dense to sparse.** In a normal, **dense** transformer block, every token goes through the same feed-forward network and uses all of its weights. In an MoE block, that network is replaced by, say, 8 experts plus a **router**: a tiny layer that gives each expert a score for the current token.

**Routing one token.** The router scores the token "cat", keeps the top 2 experts, and softmaxes their scores into mixing weights.

```python
import math
scores = [0.1, 0.4, 1.9, -0.3, 0.2, 1.5, 0.0, -0.5]   # one per expert (illustrative)
top2 = sorted(range(8), key=lambda i: scores[i], reverse=True)[:2]
e = [math.exp(scores[i]) for i in top2]
print([i + 1 for i in top2], [round(v / sum(e), 2) for v in e])
# [3, 6] [0.6, 0.4]
```

Only experts 3 and 6 run. The output is 0.6 × expert 3's output + 0.4 × expert 6's output. The other 6 do no work for this token. The next token, "Paris", may pick experts 2 and 7. Every token, in every MoE layer, picks its own experts. Attention stays shared by all tokens.

**Total vs active parameters.** Suppose the shared parts (attention, embeddings) have 2B (billion) parameters and each of the 8 experts has 1B.

- **Total** parameters: 2B + 8 × 1B = **10B**, all stored.
- **Active** per token: 2B + 2 × 1B = **4B**, actually used.

Compute per token tracks the active count, so the model runs at roughly the speed and cost of a 4B model. Its capacity to hold knowledge tracks the total, closer to a 10B model.

**The trade-offs.** All 10B parameters must still sit in memory. The router can get lazy and send most tokens to a few favourite experts, so training adds a **balancing** penalty that rewards spreading tokens evenly. Sending tokens to experts on other machines also adds overhead.

> An MoE layer replaces one feed-forward network with many experts and a router that sends each token to the top few. Every expert is stored, but each token uses only its chosen ones, so compute follows active parameters while capacity follows total parameters.
