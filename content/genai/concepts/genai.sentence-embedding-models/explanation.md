A **text embedding model** turns a whole piece of text, a sentence, a paragraph or a page, into **one vector**. That single vector is what semantic search and RAG store and compare.

Why care: "how do you embed a whole paragraph?", "what does 1536 dimensions mean?" and "embedding model vs chat model?" are all common fresher questions.

**From tokens to one vector.** The model is usually a transformer, the same kind of network as an LLM. It works in two steps:

1. It splits the text into tokens and computes a **contextual vector** for each token, a vector shaped by the words around it.
2. It **pools** them: it combines all those token vectors into one. The simplest way is to average them, number by number. Some models instead keep the vector of one special summary token.

```text
token vectors (4 numbers each, illustrative)
a       [ 0.1,  0.4, -0.2,  0.3]
budget  [ 0.9, -0.1,  0.2,  0.5]
trip    [ 0.7,  0.3,  0.6, -0.1]
to      [-0.1,  0.2,  0.1,  0.0]
Rome    [ 0.8,  0.6,  0.5,  0.2]
average [0.48, 0.28, 0.24, 0.18]   <- the text's embedding
```

**What "dimensions" means.** The **dimension** is how many numbers the output vector has. "1536 dimensions" means every text comes back as exactly 1536 numbers, whether it is three words or a full paragraph. The size is fixed by the model. That is what makes any two texts comparable. Inputs longer than the model's maximum length must first be split into smaller chunks.

**How it learns.** The model is trained on pairs of texts that belong together, such as a question and its answer. Training pulls each pair's vectors close and pushes unrelated texts apart. So a paragraph about a budget trip to Rome lands next to the query "cheap flights to Rome".

**Embedding model vs chat model.**

- A **chat model** generates text, one token at a time.
- An **embedding model** generates no text. One pass in, one vector out.

Embedding models are usually smaller and cheaper per call, and they are built for comparing texts. Always embed queries and documents with the same model.

> "A text embedding model runs the text through a transformer, gets a contextual vector per token, and pools them, often by averaging, into one fixed-size vector. Its dimension is that vector's length. It outputs a vector for comparison, not text."
