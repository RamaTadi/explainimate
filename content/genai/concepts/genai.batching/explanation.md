**Batching** means running several requests through the model together, so each decode pass produces one token for every request in the batch.

Why care: "Static vs continuous batching?" is a standard LLM-serving question.

**Why batch at all.** Each decode pass reads all the model's weights from memory, and that reading takes most of the time. Reading them once and producing tokens for 4 requests costs little more than producing a token for 1. So batching multiplies **throughput**, the server's total tokens per second.

**Static batching: wait for the slowest.** Take 4 requests whose answers need 3, 8, 2 and 5 decode steps (illustrative). Static batching starts them together and keeps the batch until the longest one finishes, after 8 steps.

- Finished requests leave **idle slots**: of 32 slot-steps, only 18 do useful work.
- New requests in the queue must wait for the whole batch to finish before they can start, so their time to first token grows.

With 4 more requests waiting (4, 6, 3 and 2 steps), the second batch runs from step 8 to 14. Total: 14 steps.

**Continuous batching: refill every step.** Also called in-flight batching. After **every** decode step, the scheduler (the part of the server that decides what runs) removes finished requests and adds waiting ones into the free slots.

```text
step 2: request C done  -> E joins its slot
step 3: A done          -> F joins
step 5: D done          -> G joins
step 6: E done          -> H joins
all 8 done after 9 steps (static needed 14)
```

Slots are almost never idle (33 of 36 slot-steps are useful), and new requests start within a step or two. Each new request first needs its prefill, which the scheduler fits in alongside the running decode steps.

**The trade-off that remains.** A bigger batch gives more throughput, but each step takes a bit longer, so every user's tokens arrive a bit slower. Each request in the batch also needs room for its KV cache, so GPU memory caps the batch size. Servers set a limit that keeps per-user speed acceptable.

> Batching shares each decode pass across requests, so one read of the weights makes many tokens. Static batching waits for the longest request, wasting slots and delaying new ones; continuous batching swaps finished requests for waiting ones every step, keeping the GPU busy and latency low.
