When an LLM answers, the work happens in two phases. **Prefill** reads your whole prompt at once. **Decode** then writes the answer one token at a time.

Why care: "Why is generation sequential?" is a common question, and these two phases explain almost every speed and cost question about serving LLMs.

**Prefill: the whole prompt in parallel.** Every prompt token is known before the model starts. So the model can process all of them together, in **one forward pass** (one run of the input through all the model's layers). Its output is the first token of the answer.

**Decode: one token per pass.** The second answer token depends on the first, the third on the second, and so on. The model cannot compute a token before it knows the previous one. So decode runs one forward pass per new token, strictly in order.

```text
prompt: "The cat sat on the"   (5 tokens)
prefill:  1 pass over 5 tokens   -> "mat"
decode:   1 pass                 -> "."
decode:   1 pass                 -> "It"
...       one pass per answer token
```

**Different bottlenecks.**

- Prefill gives the GPU (the graphics processor that runs the model) lots of arithmetic to do at once. It is **compute-bound**: limited by how fast the GPU can calculate.
- Each decode pass does little arithmetic for one token, but it still has to read **all the model's weights** from GPU memory. It is **memory-bound**: limited by how fast numbers can be moved, while the calculators sit mostly idle.

**What it means in practice.**

- A prompt of 1,000 tokens is processed in one fast parallel pass. An answer of 1,000 tokens needs 1,000 passes in a row. So long answers usually cost far more time than long prompts.
- Prefill time decides how long the user waits for the **first** word. Decode speed decides how fast the rest streams out.
- During prefill the model saves notes about every prompt token, so decode does not redo that work. These notes are the KV cache, the next lesson.

> Inference has two phases. Prefill processes the whole prompt in one parallel pass and produces the first token; it is compute-bound. Decode then generates one token per pass, in order, because each depends on the last; it is memory-bound and usually dominates total time.
