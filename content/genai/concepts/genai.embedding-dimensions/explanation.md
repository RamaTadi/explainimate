An embedding's **dimension** is simply how many numbers are in its vector. "This model has 1536 dimensions" means every text you embed comes back as a list of 1536 numbers.

Why care: the dimension sets how finely the model can tell meanings apart, and it also sets your storage bill and search speed.

**Example.** Two texts share the word "python": a care guide for pet pythons and a Python list tutorial.

```text
2 numbers:    snake guide (0.8, 0.6)  list tutorial (0.7, 0.6)   → almost the same point
1536 numbers: many slots differ (animal, code, care, syntax…)   → far apart
```

(Illustrative values.)

**Why it happens.** Each number is one direction the model can use to place meaning. With only 2 directions, everything is squeezed onto a flat map and unrelated texts collide. With hundreds of directions there is room for topic, tone, domain and many finer distinctions at once. The gains shrink as you add more: going from 2 to 384 helps enormously, going from 1536 to 3072 helps far less.

**The cost grows in a straight line.** Each number is typically stored as a 4-byte float, so one million stored chunks take about:

```text
 384 dimensions → 1.5 GB
1536 dimensions → 6.1 GB   (4× the numbers, 4× the storage)
```

Search slows the same way. Comparing a question to a stored vector means multiplying and adding every pair of numbers, so 4× the dimensions means about 4× the work per comparison.

**Model choice.** The dimension is fixed by the embedding model, and every model places meaning in its own way. A vector from model A cannot be compared with one from model B, even if both have 1536 numbers. Switching models means re-embedding every stored document. Some models are trained so you may keep only their first few hundred numbers with a small loss in quality.

**Rule of thumb.** Test a few models on your own questions and documents. Pick the smallest dimension that reaches the retrieval quality you need; bigger is not automatically better.

> "Dimension is the length of the embedding vector. More dimensions can separate meanings more finely, with diminishing returns, but storage and search cost grow linearly. Vectors from different models are incompatible, so I choose by testing retrieval quality on my own data."
