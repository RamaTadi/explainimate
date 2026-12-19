**RLHF**, reinforcement learning from human feedback, is a training stage that pushes an instruction-tuned model toward the answers people prefer. People **compare** answers, and the model learns from their choices.

Why care: "What is RLHF and why use it?" and "What is the role of the reward model?" come up in almost every LLM interview.

**Why comparisons.** After instruction tuning, some answers are clearer, more helpful or safer than others. Those qualities are hard to write as rules, and writing ideal answers by hand is slow. Picking the better of two answers is quick and easy:

```text
Prompt: Explain recursion to a beginner
A: A function that calls itself, like nested dolls ...   ← preferred
B: Recursion: see recursion.
```

**The three phases.**
1. **Collect preferences.** The model writes two answers to many prompts; human raters pick the better one each time. The result is a preference dataset.
2. **Train a reward model.** A **reward model** reads a prompt and an answer and outputs one number, a score. It is trained so the preferred answer scores higher than the rejected one (illustrative: A gets 2.1, B gets −0.4). It is now a learned copy of human taste that can score millions of new answers, far more than raters could.
3. **Optimise the policy.** The LLM being trained is called the **policy**. It writes an answer, the reward model scores it, and **reinforcement learning** (learning from a reward signal rather than from a correct answer) makes high-scoring answers more likely. A penalty keeps the policy close to the original model so it does not drift into strange text that merely fools the reward model.

**What it buys.** RLHF teaches qualities that are hard to demonstrate: helpfulness, clarity, tone, refusing harmful requests. It shapes behaviour; it does not add new knowledge.

**What it costs.** Many paid raters, a complex loop with several models, and a reward model that is only a **proxy** for human judgment. If pushed too hard, the policy finds ways to score highly without really being better, for example by writing longer answers or flattering the user. DPO (direct preference optimisation) is a simpler method that skips the separate reward model.

> In RLHF, humans compare pairs of answers, a reward model learns to score answers the way they do, and reinforcement learning shifts the LLM toward high-scoring answers, with a penalty keeping it close to the original model.
