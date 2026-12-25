**Cosine similarity** scores how alike two vectors are by the **angle** between them, ignoring how long they are. It is the most common way to compare embeddings.

Why care: "cosine similarity vs Euclidean distance?" and "why normalize vectors?" are standard questions for search and RAG roles.

**The formula.** Divide the dot product by both lengths:

```text
cosine(a, b) = (a · b) / (|a| × |b|)
```

The result is the cosine of the angle between the arrows:

- **1**: same direction, the most similar.
- **0**: at right angles, unrelated.
- **-1**: opposite directions.

**Why ignore length?** In an embedding, meaning lives mostly in the **direction** of the arrow. Length can change for other reasons. Compare a query `q` with two stored vectors (illustrative numbers):

```python
import numpy as np

def cosine(u, v):
    return u @ v / (np.linalg.norm(u) * np.linalg.norm(v))

q = np.array([2, 1.5])
a = np.array([8, 6])
b = np.array([1, 3])
print(round(cosine(q, a), 2), round(cosine(q, b), 2))  # 1.0 0.82
```

`a` points exactly the same way as `q`, just four times longer, so cosine calls it a perfect match.

**Euclidean distance** is the straight-line distance between the two tips. It is fooled by length: `q` to `a` is 7.50, `q` to `b` only 1.80. By distance, `b` looks like the better match, even though its direction differs.

**Normalizing fixes the disagreement.** To **normalize** a vector, divide it by its own length, so every vector has length 1. Then:

- the dot product **equals** the cosine, which is cheaper to compute;
- Euclidean distance ranks items exactly like cosine does.

Many embedding models already return normalized vectors, and vector databases let you pick the metric. Use the one the embedding model was designed for; with normalized vectors, all three agree.

> "Cosine similarity is the dot product divided by both lengths: the cosine of the angle, from -1 to 1. It compares direction and ignores length, unlike Euclidean distance. After normalizing to length 1, dot product equals cosine and distance gives the same ranking."
