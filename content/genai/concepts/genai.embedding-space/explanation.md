The **embedding space** is the space where all of a model's embeddings live. Its key property: **similar meaning is nearby**.

Why care: interviewers ask "what does close in embedding space mean?", and the answer is the basis of semantic search, recommendations and RAG.

**Picture it as a map.** Each embedding is a list of numbers. With 2 numbers, a vector is a point on a flat map: the first number is how far right, the second how far up. Real embeddings have hundreds or thousands of numbers, so the space has that many directions. We cannot draw it, but "near" and "far" still work the same way.

**What training does to the map.** An embedding model learns to put texts used in similar ways at nearby points. So the map organises itself:

- "dog", "cat" and "puppy" end up in one neighbourhood.
- "pizza", "pasta" and "bread" in another.
- "dog" and "pizza" end up far apart.

**Finding neighbours.** To find items related to a query:

1. Embed every stored item once and keep the vectors.
2. Embed the query with the **same model**.
3. Measure how close the query is to each stored vector.
4. Return the closest few, the **k nearest neighbours** (the "top-k").

```text
query "puppy"   ->   nearest: dog, cat, kitten     (illustrative)
```

**Meaning, not words.** This works for whole sentences too, and it does not need shared words. "I can't get into my account" lands near "How do I reset my password?", while a keyword search would miss that match and might return "My account balance is wrong" instead.

**Two cautions.**

- Only compare vectors from the same model. Two models build two different maps, so their coordinates mean nothing to each other.
- "Close" means "used in similar ways". Usually that is similar meaning, but opposites such as "hot" and "cold" can sit fairly close, because they appear in similar sentences.

How exactly closeness is scored, with measures such as cosine similarity, is the next step.

> "In an embedding space, similar meanings sit close together. To find related items, embed the query with the same model and return its k nearest stored vectors. That is how semantic search finds matches that share no keywords."
