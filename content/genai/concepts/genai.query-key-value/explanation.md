In attention, every token's vector plays three roles, each with its own learned version of the vector: a **query** (what this token is looking for), a **key** (what it offers to be matched on) and a **value** (what it hands over if chosen).

Why care: "What are Q, K and V?" and "Why divide by √d?" are classic transformer interview questions.

**The search analogy.** You type a query into a search box. Each document has a title, its key, and a body, its value. The engine compares your query with every key and returns the matching bodies. Attention does the same, but softly: it blends *all* the values, weighted by how well each key matches.

**Where Q, K and V come from.** The model learns three weight matrices, W_Q, W_K and W_V. Multiplying a token's vector by each gives its query, key and value. With separate roles, "it" can *look for* a noun while its own key *advertises* a pronoun. Plain self-attention, with one vector for everything, cannot express that.

**The computation for one token**, say "it" in "the cat sat it", with illustrative 2-number vectors:

1. **Score**: dot product of the query of "it" with every key: 0.18, 3.66, 0.81, 1.20.
2. **Scale**: divide by √d, the square root of the vector length (here √2).
3. **Softmax**: weights 0.06, 0.72, 0.10, 0.13. "cat" wins.
4. **Blend the values**: the output is the weighted sum of the four **value** vectors, not the keys.

For all tokens at once:

```python
import numpy as np

def attention(Q, K, V):
    d = K.shape[1]
    scores = Q @ K.T / np.sqrt(d)
    w = np.exp(scores)
    w = w / w.sum(axis=1, keepdims=True)   # softmax per row
    return w @ V
```

**Why divide by √d?** A dot product adds up d products, so with longer vectors scores grow large: with 64 numbers they typically land around ±8. Softmax of large scores puts almost all weight on one token (8, 2, −3, 1 gives 0.997 to the first). Then the weights barely change when the model's parameters change, so training gets almost no signal. Dividing by √d brings scores back to a moderate range, where softmax stays soft and gradients flow.

> "Each token is projected into a query, key and value. Attention scores queries against keys, divides by √d so softmax doesn't saturate, and returns the softmax-weighted sum of the values: softmax(QKᵀ/√d)V."
