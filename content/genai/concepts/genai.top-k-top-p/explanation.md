When a large language model (LLM) **samples** its next token, even a very unlikely token can be drawn now and then, and one odd token can derail the reply. **Top-k** and **top-p** cut off that unlikely tail before the draw.

Why care: "Top-k vs top-p?" and "Temperature vs top-p?" are standard questions about LLM settings.

**The two filters.** Sort the candidate tokens from most to least likely. Then:
- **Top-k** keeps a fixed number: the k most likely tokens.
- **Top-p** (also called **nucleus sampling**) keeps tokens from the top until their probabilities add up to at least p.

Everything else gets probability 0. The kept probabilities are rescaled so they sum to 1 again, and one token is sampled from them.

```python
tokens = ["mango", "apple", "banana", "kiwi", "durian", "rock"]
probs = [0.40, 0.25, 0.15, 0.10, 0.06, 0.04]   # already sorted, illustrative

def top_k(probs, k):
    return list(range(k))                      # indices of the k most likely

def top_p(probs, p):
    kept, total = [], 0.0
    for i, pr in enumerate(probs):
        kept.append(i)
        total += pr
        if total >= p:                         # stop once the kept mass reaches p
            break
    return kept

for kept in (top_k(probs, 3), top_p(probs, 0.9)):
    mass = sum(probs[i] for i in kept)
    print({tokens[i]: round(probs[i] / mass, 2) for i in kept})
# {'mango': 0.5, 'apple': 0.31, 'banana': 0.19}
# {'mango': 0.44, 'apple': 0.28, 'banana': 0.17, 'kiwi': 0.11}
```

**Why top-p adapts.** Top-k always keeps the same count. If the model is very sure ("Paris" at 0.90), top-k 3 still keeps two poor options; top-p 0.9 keeps only "Paris". If the model is unsure and many tokens are reasonable, top-p keeps them all while top-k 3 throws good ones away. So top-p follows the model's **confidence**.

**Temperature vs top-p.** **Temperature** reshapes the whole distribution, sharper or flatter. Top-k and top-p **truncate** it. They are applied in order: temperature, then the cut, then the draw. Tune one setting at a time, usually temperature or top-p, not both.

> Top-k keeps the k most likely tokens; top-p keeps the smallest set whose probabilities sum to at least p, then both rescale and sample. Top-p adapts the cut to the model's confidence. Temperature reshapes the probabilities; these truncate them.
