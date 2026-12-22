The **KV cache** stores the keys and values of every token the model has already processed, so each new token does not have to recompute them.

Why care: "What is the KV cache and what does it save?" is one of the most asked inference questions.

**The waste it removes.** In decode the model writes one token per pass. Attention compares the newest token's **query** with the **keys** of all earlier tokens, then blends their **values**. Without a cache, every pass recomputes the keys and values of every earlier token, in every layer. Writing 6 tokens that way computes 1 + 2 + 3 + 4 + 5 + 6 = 21 key-value pairs instead of 6.

**Why caching is safe.** A token can only look at tokens before it, never after. So once computed, its key and value never change.

**How it works.**

1. Prefill computes keys and values for all prompt tokens and stores them.
2. Each decode step computes the query, key and value of the **new token only**.
3. It appends the new key and value to the cache.
4. Attention uses the new query against all cached keys and values.

**Why not cache queries?** Only the newest token's query is ever used. Old queries are never needed again.

**The cost: memory.** The cache keeps a key and a value for every token, in every layer and every attention head:

```python
layers, heads, head_size, bytes_per_number = 32, 32, 128, 2
per_token = 2 * layers * heads * head_size * bytes_per_number
print(per_token / 2**20, "MB per token")             # 0.5
print(per_token * 4096 / 2**30, "GB for 4,096 tokens")  # 2.0
```

These sizes fit a typical 7-billion-parameter model (illustrative). Serve 16 such conversations at once and the cache needs 32 GB, more than the model's own weights. So the KV cache, not the weights, often limits how many users one GPU can serve. Later lessons shrink it.

**What it does not do.** Attention still reads every cached key, so each step still gets a little slower as the text grows. The cache removes recomputation, not that reading.

> The KV cache stores each past token's keys and values, which never change, so decode computes only the new token's query, key and value. It trades compute for memory that grows linearly with length: 2 × layers × heads × head size × bytes per token.
