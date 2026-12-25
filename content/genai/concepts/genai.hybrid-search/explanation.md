**Hybrid search** runs two searches on the same query, a keyword search and a vector search, then merges their ranked lists into one.

Why care: "why combine keyword and vector search?" is a common RAG question, and the follow-up "how do you merge them?" separates people who have built one.

**Why two searches.** Keyword search, usually **BM25**, matches exact words, so it catches codes, ids and names. Vector search matches meaning, so it catches paraphrases. Their failures are opposite. A support bot gets both "how do I fix E-4012?" and "my thermostat screen is stuck".

**Why not add the scores?** A BM25 score might be 14.2 while a cosine score is 0.83. Added together, keyword search decides everything. The scales simply don't match.

**Reciprocal rank fusion (RRF)** ignores the scores and uses only the **ranks**. Each document gets 1/(60 + rank) from every list it appears in, and the totals are sorted. The 60 is a constant, the usual default, that stops the very first rank from dominating.

```python
def rrf(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

keyword = ["A", "E", "B", "C"]   # BM25 order
vector = ["D", "B", "A", "F"]    # embedding order
print(rrf([keyword, vector]))
# ['A', 'B', 'D', 'E', 'C', 'F']
```

A is 1st and 3rd: 1/61 + 1/63 ≈ 0.0323. B is 3rd and 2nd: about 0.0320. D is 1st in only one list: 1/61 ≈ 0.0164. **Documents that both searches like rise to the top**, even if neither ranked them first.

**In practice.** Many vector databases offer hybrid search built in. Take a few dozen results from each search, fuse them, then often pass the fused list to a reranker. Check with retrieval metrics on real questions that hybrid actually beats either search alone on your data.

> "Hybrid search runs BM25 and vector search on the same query and merges the lists, usually with reciprocal rank fusion: each document scores the sum of 1/(60 + rank). Ranks, not raw scores, because the scales differ. Documents both searches agree on rise to the top."
