**Chain-of-thought (CoT) prompting** asks the model to write its reasoning step by step *before* giving the final answer.

Why care: "What is chain of thought and why does it help?" is a standard prompting question, and the "why" shows you understand how an LLM (large language model) produces text.

**The example.** "A café had 23 apples. It used 20 for lunch and bought 6 more. How many apples does it have?"

- Asked for **just the number**, a model can blurt out a plausible but wrong figure, such as 27 (illustrative).
- Asked to **think step by step**, it writes: "23 − 20 = 3. 3 + 6 = 9. Answer: 9." Correct.

```python
question = "A café had 23 apples. It used 20 for lunch and bought 6 more. How many apples does it have?"
direct = question + "\nAnswer with just the number."
cot = question + "\nThink step by step. End with a line 'Answer: <number>'."

reply = "23 - 20 = 3.\n3 + 6 = 9.\nAnswer: 9"   # an example reply to cot
print(reply.split("Answer:")[-1].strip())       # 9
```

**Why it works.**
- The model produces one token at a time, and **each token gets the same fixed amount of computation**.
- A direct answer must squeeze the whole two-step calculation into the single answer token. So the model guesses a number that merely looks right.
- Written steps act as **scratch paper**. Each step is a small, easy prediction, and later tokens can read the results already in the text: "3 + 6" reuses the 3 it just wrote.

**Two ways to ask.** Zero-shot CoT adds an instruction such as "think step by step". Few-shot CoT gives examples whose answers show worked reasoning, so the model copies that style.

**Trade-offs.**
- More output tokens means **more cost and latency**.
- The reasoning can still contain mistakes, and the written steps are not guaranteed to be how the model really reached its answer.
- It helps multi-step problems (maths, logic, planning) and adds little to simple lookups.
- Ask for the final answer in a fixed format so code can pull it out.

> Chain of thought asks the model to write its reasoning before answering. Each token gets fixed computation, so writing steps gives it scratch paper and more compute for multi-step problems, at the cost of more tokens and latency.
