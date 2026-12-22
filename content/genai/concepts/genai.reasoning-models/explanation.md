A **reasoning model** (also called a "thinking" model) is an LLM (large language model) that writes a long stretch of private working-out, its **thinking tokens**, before it writes the answer you see.

Why care: "What is a reasoning model and when would you use one?" tests whether you can match the model to the task instead of always picking the biggest one.

**The example.** "A bat and a ball cost $1.10 together. The bat costs $1.00 more than the ball. How much is the ball?"

- A quick model answers at once: **$0.10**. It sounds right, but then the bat is $1.10 and the total is $1.20. Wrong.
- A reasoning model first thinks: "ball = x, bat = x + 1.00, so 2x + 1.00 = 1.10, x = 0.05. Check: 0.05 + 1.05 = 1.10." Then it answers **$0.05**. Correct.

**How it works.**
- It is the chain-of-thought idea built into the model. You do not have to ask it to "think step by step"; it was **trained** to do so (by rewarding reasoning that reaches correct answers).
- The thinking is ordinary generated text. Each new token can read the steps already written, so a hard problem becomes many small, easy steps. The model also learns to **check and backtrack**: "wait, that total is 1.20, try again".
- Many services hide the raw thinking or show only a summary. Many also let you set a **thinking budget**: how many tokens it may spend thinking.

**The cost.**
- Thinking tokens are **output tokens**: you pay for them even when you never see them.
- They take time to generate, so the first visible word can arrive many seconds later.

**When to use one.**
- Yes: multi-step maths, tricky code and debugging, planning, analysis where a wrong answer is expensive.
- No: simple lookups, extraction, classification, casual chat, or anything that must reply instantly. A quick model is cheaper, faster and just as good there.
- Check the choice with an evaluation set (a fixed list of test questions with known good answers): measure whether the extra accuracy is worth the extra cost and delay.

> A reasoning model is trained to write hidden step-by-step thinking tokens before answering, so it can check itself and solve multi-step problems far better. The thinking is billed and slow, so use it for hard problems, not simple or latency-critical ones.
