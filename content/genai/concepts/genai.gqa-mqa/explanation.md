**Grouped-query attention (GQA)** and **multi-query attention (MQA)** shrink the KV cache by letting several query heads share the same keys and values.

Why care: "How do MQA and GQA shrink the KV cache, and what do they cost?" is a common follow-up to the KV-cache question.

**The starting point.** In ordinary multi-head attention, each **head** (one of several attention computations running side by side) has its own query, key and value. With 8 heads, the KV cache stores 8 keys and 8 values per token, per layer. During decode that cache is read on every step, and its size limits how many conversations fit on a GPU.

**The idea: keep the queries, share the keys and values.**

- **MQA**: all 8 query heads share **one** key-value head. The cache is 8 times smaller.
- **GQA**: query heads are split into groups, and each group shares one key-value head. With 8 query heads in 2 groups of 4, there are 2 key-value heads, so the cache is 4 times smaller.

The number of query heads does not change. Each head still asks its own question and gets its own attention weights; it just matches against shared keys and blends shared values.

**Real sizes** for a model with 32 query heads, 32 layers, head size 128 and 2-byte numbers (illustrative):

| | key-value heads | cache per token | at 4,096 tokens |
|---|---|---|---|
| multi-head | 32 | 512 KB | 2 GB |
| GQA | 8 | 128 KB | 512 MB |
| MQA | 1 | 16 KB | 64 MB |

A smaller cache means more conversations fit at once, and each decode step reads less memory, so it runs faster.

At attention time, each shared key-value head is simply reused by every query head in its group. Only the shared heads are cached.

**The trade-off.** Sharing gives heads less freedom, so quality can drop. MQA saves the most but can lose noticeable quality. GQA keeps quality close to full multi-head attention while keeping most of the saving, which is why many current models use it.

> MQA and GQA keep every query head but share key-value heads: one for all heads in MQA, one per group in GQA. The KV cache shrinks by query heads ÷ key-value heads, so more users fit and decode reads less memory; GQA keeps quality close to multi-head attention.
