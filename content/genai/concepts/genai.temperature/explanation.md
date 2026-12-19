When a large language model (LLM) **samples** its next token, it draws at random in proportion to each token's probability. **Temperature** is the dial that decides how peaked or flat those probabilities are before the draw.

Why care: "What does temperature do?" and "Temperature 0 vs 1?" are among the most common fresher questions about LLMs.

**The mechanism.** The model first produces **logits**, one raw score per token. Softmax turns logits into probabilities. Temperature `T` divides the logits first:

```python
import math
def probs(logits, T):
    e = [math.exp(z / T) for z in logits]
    return [round(v / sum(e), 2) for v in e]

logits = [3.0, 2.0, 1.0, 0.5]   # "blue", "clear", "grey", "falling" (illustrative)
print(probs(logits, 1.0))   # [0.63, 0.23, 0.09, 0.05]  the model's own probabilities
print(probs(logits, 0.5))   # [0.86, 0.12, 0.02, 0.01]  sharper
print(probs(logits, 2.0))   # [0.44, 0.27, 0.16, 0.13]  flatter
```

Dividing by a **small** T stretches the gaps between logits (3 and 2 become 6 and 4), so the top token takes almost everything. Dividing by a **large** T squeezes the gaps (1.5 and 1), so the bars level out.

**What you get.**
- **Low temperature** (near 0): the top token nearly always wins. As T approaches 0 sampling becomes **greedy decoding**: focused and repeatable. Good for extraction, classification, code and factual answers.
- **T = 1**: the model's own probabilities, unchanged.
- **High temperature** (above 1): unlikely tokens get picked more often. Replies vary more and feel more "creative", but also wander and make more mistakes.

**What it does not do.** Temperature changes **randomness, not knowledge**. A higher setting does not make the model smarter or better informed, and a lower one does not stop it from being confidently wrong.

**Why outputs vary run to run.** With any temperature above 0, each run rolls new dice, and one different token early on sends the rest of the reply down a different path. Even temperature 0 is not a strict guarantee of identical output: tiny numerical differences on the serving hardware can flip a near-tie between two tokens.

> Temperature divides the logits before softmax. Low temperature sharpens the probabilities toward the top token (near 0 it behaves like greedy); high temperature flattens them, so replies vary more. It changes randomness, not knowledge.
