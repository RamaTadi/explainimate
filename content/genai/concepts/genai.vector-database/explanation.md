A **vector database** is a store for embeddings that can quickly answer one question: *which stored vectors are nearest to this one?* It is where a RAG system keeps its chunks.

Why care: "what is a vector DB, and why not plain SQL?" is a standard RAG interview question.

**What it stores.** One **record** per chunk:

| id | vector | text | metadata |
|---|---|---|---|
| c2 | [0.12, -0.40, 0.88, ...] | New staff get 18 days. | source: handbook, page 3 |

The vector is used for searching. The text is what goes into the prompt. The metadata lets you cite the source and **filter**, for example "only this user's documents".

**What it does.**

- **Add, update, delete** records as documents change.
- **Search**: given a query vector, return the top-k nearest records with their similarity scores, optionally after a metadata filter.

**Why a normal database index is not enough.** A regular index keeps rows **sorted by one value**, so it can jump straight to `price < 10` or `name = 'Bob'`. Nearness across hundreds of dimensions has no single sort order: two vectors can be close in one dimension and far apart in another. A plain table can store vectors, but to find the nearest ones it must compare the query with **every row**. That is fine for a few thousand rows and too slow for millions of rows on every question.

**The vector index.** A vector database builds a special index that groups vectors by neighbourhood. A query then checks only a small fraction of the records and still finds the nearest ones, or almost always does. How these indexes work is the topic of the approximate nearest neighbour lesson.

**It is a capability, not always a product.** Many ordinary databases and search engines now offer a vector index as an add-on, which keeps vectors next to the rest of your data. A dedicated vector database makes sense when scale or filtering speed demands it.

> "A vector database stores embeddings with ids, text and metadata, and builds a vector index that returns the nearest neighbours of a query fast, with metadata filters. A normal index sorts by one value, so without a vector index every query scans every row."
