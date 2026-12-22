**Latency** is how long one user waits. **Throughput** is how much work the whole server gets done per second. For LLMs they are measured in tokens, and they pull in different directions.

Why care: "What is time-to-first-token?" and "Latency vs throughput?" are standard serving questions, and every speed trade-off is about these numbers.

**Latency, from one user's view.** Generation has two phases: prefill reads the prompt in one pass, then decode writes one token per pass. So latency has two parts:

- **Time to first token (TTFT)**: from sending the request to seeing the first token. It covers waiting in the queue plus prefill. Long prompts make it longer.
- **Time per output token**: the gap between tokens while the answer streams. It is set by decode speed.

```python
ttft = 0.4            # seconds (illustrative)
per_token = 0.025     # seconds, so 40 tokens/s for this user
tokens = 200
print(ttft + tokens * per_token)   # 5.4 seconds in total
```

For chat, TTFT is what makes an app feel responsive, and the per-token speed must stay faster than people read.

**Throughput, from the server's view.** Throughput is the total tokens per second the GPU produces across all users (or requests finished per second). It decides cost: more tokens per GPU-hour means a cheaper token.

**Why they trade off.** Each decode pass must read all the model's weights from memory, whether it produces a token for one user or for many. So the server runs many requests together in each pass. Illustrative numbers:

- 1 user: 25 ms per token, 40 tokens/s in total. The GPU is mostly waiting on memory.
- 16 users together: 30 ms per token, so each user gets 33 tokens/s, slightly slower. But the server makes 16 ÷ 0.03 ≈ 533 tokens/s, more than 13 times as much.

Push further and each step slows more, requests queue longer, and TTFT grows. You choose the balance per product:

- **chat and coding assistants**: protect TTFT and per-token speed
- **offline jobs**, such as summarising a million documents overnight: maximise throughput and lower cost

> Latency is per user: time to first token (queue + prefill), then time per output token (decode). Throughput is server-wide tokens per second. Serving many requests together raises throughput a lot while making each user a bit slower, so you tune the balance to the product.
