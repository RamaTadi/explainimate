**Reranking** is a second pass over search results. Fast vector search fetches many candidates, say 50. A slower, more accurate model re-scores each one against the question, and only the best few, say 5, go into the prompt.

Why care: "what is a reranker and why add one?" is a common RAG question, and "bi-encoder vs cross-encoder?" is its usual follow-up.

**Why the first stage is imprecise.** Vector search uses a **bi-encoder**: the question and each chunk are embedded *separately*, each squeezed into one vector, and only the vectors are compared. The words of the question never meet the words of the chunk. So "Can I carry unused vacation days into next year?" may rank "Next year's holiday calendar" above the chunk that actually answers it.

**What a reranker does.** It is usually a **cross-encoder**: one model reads the question and one chunk *together*, in a single pass, and outputs one relevance score. Because it sees both texts at once, it can check that the chunk is about carrying over vacation days, not just about "vacation" or "next year".

**Why not rerank everything?** Chunk vectors for a bi-encoder are computed once, ahead of time; each query then costs one embedding and a fast lookup. A cross-encoder can precompute nothing. It needs one model pass per (question, chunk) pair at query time. That is fine for 50 candidates and far too slow for a million. Hence a funnel:

```python
candidates = vector_search(question, k=50)                # fast, approximate
scores = [cross_encoder(question, c) for c in candidates]  # slow, accurate
ranked = sorted(zip(scores, candidates), reverse=True)
top5 = [c for score, c in ranked[:5]]
```

**What it cannot fix.** A reranker only reorders what it is given. If the answer chunk was ranked 80th and you rerank the top 50, it is never seen. Fix poor first-stage results upstream, for example with hybrid search, better chunks or a larger candidate pool.

**Trade-off.** Reranking adds latency and cost per query, so measure the gain on real questions before keeping it.

> "A reranker is a second stage: vector search fetches many candidates cheaply, then a cross-encoder reads the question and each candidate together and keeps the best few. It is more accurate but too slow for the whole index, and it can only reorder what was retrieved."
