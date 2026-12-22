**Prompt caching** (also called prefix caching) means: when many requests start with the same long text, the model processes that shared start **once**, saves the result, and reuses it for every later request that begins with exactly the same tokens.

Why care: "How can you cut cost for repeated long prompts?" is a common question, and caching is often the biggest single saving in a real app.

**The situation.** A support bot sends the same 10,000-token start with every request: the system prompt plus the product manual. Only the user's question, about 50 tokens, changes. Without caching, the model reprocesses all 10,050 tokens every time.

**The mechanism.** Before answering, the model runs **prefill**: it reads every prompt token and stores each token's keys and values, the **KV cache**. Prompt caching keeps the KV cache of that shared start after the first request. The next request that begins with the identical tokens loads it and runs prefill only on its new 50 tokens.

```python
prefix, question = 10_000, 50
print(prefix + question)   # 10050 tokens processed without caching
print(question)            # 50 tokens processed on a cache hit
```

Result: a shorter wait for the first word of the answer, and lower input cost. Hosted APIs typically charge less for cached input tokens.

**It must match exactly from the first token.** Each token's keys and values depend on every token before it. Change one word near the start, such as a timestamp or the user's name, and everything after it has to be recomputed: a **cache miss**.

**The rule of thumb: stable first, changing last.**
- First: system instructions, tool definitions, shared documents.
- Last: the user's question, today's date, per-user details.

**Limits.**
- Caches expire after a short idle time, so they pay off only when the same prefix repeats often.
- The answer is still generated fresh. That is the difference from **response caching**, which returns a stored answer when the whole request is identical.

> Prompt caching saves the KV cache of a prompt's shared start and reuses it for later requests with exactly the same prefix, so only the new tokens are processed. It cuts latency and input cost; keep stable content first so the prefix matches.
