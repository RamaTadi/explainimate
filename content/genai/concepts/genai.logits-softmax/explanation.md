A **logit** is the raw score an LLM (large language model) gives each possible next token. **Softmax** turns those scores into probabilities that add up to 1.

Why care: "What are logits?" and "What does softmax do?" come up in almost every LLM interview, and temperature, sampling and the training loss all act on these numbers.

**Where logits come from.** After the transformer has read "The cat sat on the", the last token's vector goes through one final layer, the output layer. It produces one number per token in the vocabulary, the fixed list of every token the model knows (often tens of thousands). A high logit means "likely next"; a logit can be any number, even negative.

**Softmax in two steps.** Raise e to each logit, then divide by the total.

```python
import math
logits = {"mat": 3.0, "floor": 2.0, "sofa": 1.0, "moon": -1.0}
e = {t: math.exp(v) for t, v in logits.items()}   # 20.09, 7.39, 2.72, 0.37
total = sum(e.values())                            # 30.56
print({t: round(v / total, 2) for t, v in e.items()})
# {'mat': 0.66, 'floor': 0.24, 'sofa': 0.09, 'moon': 0.01}
```

Exponentiating makes every value positive and widens the gaps. Dividing by the total turns the values into shares that sum to 1: a **probability distribution** over the whole vocabulary.

**Only the gaps matter.** Add 10 to every logit and every e-value grows by the same factor, so the shares stay 0.66, 0.24, 0.09 and 0.01. A logit means nothing alone; it only matters relative to the others.

**What happens next.** The model picks a token from this distribution: the top one (greedy decoding) or a random draw weighted by the probabilities (sampling). That token is appended and the whole step repeats. Temperature, taught later, divides the logits before softmax to make the distribution sharper or flatter.

**Training uses the same numbers.** The loss is −log of the probability given to the true next token. If the text really said "mat", the loss is −log(0.66) = 0.42.

> Logits are the raw, unbounded scores the output layer gives every vocabulary token. Softmax exponentiates them and divides by the sum, giving next-token probabilities that sum to 1. Only differences between logits matter; decoding samples from this distribution.
