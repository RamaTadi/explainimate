**Vector search**, also called **semantic search**, finds the stored texts whose meaning is closest to a query. It is the "retrieve" step of RAG.

Why care: "how does semantic search work?" is a core RAG question, and the follow-up "what if nothing relevant exists?" catches many candidates.

**The steps.**

1. Every chunk was embedded ahead of time, usually **normalized** to length 1.
2. The query is embedded with the **same** model.
3. Every stored vector gets a **score**: its cosine similarity with the query. With length-1 vectors that is just the dot product.
4. Sort by score and return the **top-k**, the k highest, with their text.

Because embeddings capture meaning, "vacation days for new staff?" finds "New staff get 18 vacation days." and also paraphrases that share no words with the query.

**In code**, with tiny 2-number vectors (real ones have hundreds of numbers):

```python
import numpy as np

docs = ["New staff get 18 vacation days.", "Unused days carry over.",
        "Laptops are issued on day one.", "Expenses are paid monthly.",
        "Welcome to ACME."]
vectors = np.array([[0.97, 0.26], [0.77, 0.64], [-0.57, 0.82],
                    [0.34, -0.94], [0.0, 1.0]])  # illustrative
vectors = vectors / np.linalg.norm(vectors, axis=1, keepdims=True)
query = np.array([0.91, 0.42])  # "vacation days for new staff?"
query = query / np.linalg.norm(query)

scores = vectors @ query            # cosine: all lengths are 1
top = np.argsort(-scores)[:3]       # the 3 highest scores
for i in top:
    print(round(scores[i], 2), docs[i])
# 0.99 New staff get 18 vacation days.
# 0.97 Unused days carry over.
# 0.42 Welcome to ACME.
```

**Top-k always returns k results.** The third hit above scores only 0.42 and is not relevant. Ask the same system "best pizza in town?" and it still returns three chunks, all with low scores. Guard against this with a **minimum score**, tuned on your own data, and a prompt that lets the model say the answer is not in the context.

**Choosing k.** Too small, and a second fact the answer needs is missed. Too large, and the prompt fills with noise that costs tokens and can distract the model. Measure on real questions.

**Scale.** Scoring every vector is exact but slow at millions of vectors; vector indexes find the top-k approximately and much faster.

> "Vector search embeds the query with the same model, scores stored vectors by cosine similarity and returns the top-k. It matches meaning, not words. Top-k always returns k results, so I add a score threshold and tune k on real questions."
