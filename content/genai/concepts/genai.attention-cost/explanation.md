In self-attention every token compares itself with every other token. With n tokens that is **n × n comparisons**, so the cost grows with the square of the input length.

Why care: "Why is long input expensive for a transformer?" and "Why is attention quadratic?" are common interview questions, and the answer explains context limits, latency and price.

**Count the scores.** A 4-token sentence gives a 4 × 4 grid: 16 attention scores, one per pair of tokens. Each score is a dot product between one token's query and another token's key. Double the length to 8 tokens and the grid becomes 8 × 8 = 64 scores: **twice the tokens, four times the work**.

```python
for n in [1_000, 2_000, 4_000, 8_000]:
    print(n, "tokens ->", f"{n * n:,}", "scores")
# 1000 tokens -> 1,000,000 scores
# 2000 tokens -> 4,000,000 scores
# 4000 tokens -> 16,000,000 scores
# 8000 tokens -> 64,000,000 scores
```

And that is for one attention head in one layer; a real model repeats it for many heads and many layers.

**Why it is not just compute.** A simple implementation writes the whole n × n grid to memory so it can apply the softmax to each row and then mix the values. So the **memory** for attention also grows with n², and it can run out before the arithmetic does.

**Compare the rest of the model.** The feed-forward layers handle each token on its own, so their cost grows **linearly**: twice the tokens, twice the work. For short inputs the feed-forward layers dominate. As inputs get long, the quadratic attention term overtakes everything else.

**What this means in practice.** Long prompts take longer and cost more, and every model has a maximum context length. Engineers soften the problem: FlashAttention computes attention without storing the whole grid, and some models attend only to a nearby window of tokens. But comparing all pairs is the root reason long context is expensive.

> Self-attention compares every token with every other, so n tokens need an n × n score grid: doubling the length quadruples attention compute and, naively, memory. Feed-forward layers grow only linearly, so attention dominates long inputs.
