**Perplexity** is a score for how well a language model predicts real text it has not seen. Lower means the model was less surprised by the text, so it predicts it better.

Why care: perplexity is the classic metric for language models and a common interview question, usually followed by "why is it not enough?"

**The smallest example.** Take a held-out sentence, text that was not in the training data: "the cat sat on the mat". The model reads it left to right and, at each position, gives some probability to the word that actually came next:

```text
word:        the   cat   sat   on    the   mat
model A p:   0.2   0.05  0.1   0.3   0.4   0.05   perplexity 7.42
model B p:   0.4   0.3   0.4   0.6   0.7   0.5    perplexity 2.15
```

(Illustrative probabilities.) Model B gives the real words higher probability, so its perplexity is lower: it is the better predictor.

**How it is computed.**

1. For each word, take the **surprise**: the negative log of its probability, `-log p`. A likely word gives a small surprise; an unlikely one a big surprise.
2. Average the surprise over all words. This is exactly the **loss** the model minimises during pretraining.
3. Undo the log: perplexity = e raised to that average.

```python
import math
probs = [0.2, 0.05, 0.1, 0.3, 0.4, 0.05]
avg = sum(-math.log(p) for p in probs) / len(probs)
print(round(math.exp(avg), 2))   # 7.42
```

**What the number means.** A perplexity of N means the model is as unsure as if it were picking among N equally likely words. If it gave every real word probability 0.25, the perplexity would be exactly 4, like choosing among 4 options. As training improves the model, held-out perplexity falls.

**Why it is not enough.**

- It rewards predicting **typical** text, not being correct, helpful or safe. A fluent false sentence can score well.
- It ignores following instructions, so a chat-tuned model can have worse perplexity yet be far more useful.
- It is only comparable on the **same text with the same tokenizer**, because tokenizers split text into different numbers of pieces.

So perplexity is good for tracking pretraining and comparing base models, while real apps need task-level evaluation.

> "Perplexity is the exponential of the average negative log probability a model gives the real next tokens of held-out text. Lower is better. It measures prediction, not correctness or helpfulness, and is only comparable with the same tokenizer and text."
