LLM cost is roughly **requests × tokens per request × price per token**. Cost optimisation means shrinking each of those factors **without making the answers worse**.

Why care: "Name ways to cut LLM cost" is a common question. A strong answer orders the levers and says how you would check quality.

**Step 0: measure.** Log tokens and cost per request and per feature. Find where the money goes first; often one long system prompt or one feature dominates.

**The levers** (illustrative app: 100,000 requests a day, starting at $1,650):

| lever | what it does | $/day |
|---|---|---|
| start | 2,000-token system prompt, 1,000 tokens of context, 500 output | 1,650 |
| **prompt caching** | the identical prompt start is billed at a discount (here 10% of the price) | 1,110 |
| **response caching** | 20% of questions are repeats served from cache, no model call | 888 |
| **smaller model** | 70% of requests are easy and go to a model at a tenth of the price | 329 |
| **shorter prompts and outputs** | trim context to 600 tokens, cap output at 300 | 204 |
| **batching** | 25% of work can wait; batch processing is half price | 179 |

**How each works.**
- **Prompt caching**: the provider stores its processing of a repeated prompt start, so later requests reuse it. Put fixed text first and changing text last.
- **Response caching**: skip the model entirely for a repeated question.
- **Smaller model**: route easy tasks to a cheaper model; keep the large one for hard ones.
- **Fewer tokens**: retrieve fewer, better chunks, remove repeated instructions, set a maximum output length, ask for concise formats. Output tokens usually cost more than input tokens.
- **Batching**: many providers discount requests that may be answered hours later.

**The catch: quality.** Most levers can hurt answers: a small model misses hard cases, trimmed context drops a needed fact, a cached answer goes stale. Run the eval set (fixed test questions with good answers) before and after each change, and keep watching cost and quality in production.

> LLM cost is requests × tokens × price. Measure first, then use prompt caching, response caching, a smaller model for easy requests, shorter prompts and outputs, and batching for work that can wait, checking each change on an eval set.
