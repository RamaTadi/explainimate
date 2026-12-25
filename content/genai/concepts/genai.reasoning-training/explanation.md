Reasoning models learn to think by **trial and reward**: they try many reasoning chains on problems with checkable answers, and the chains that reach the right answer are made more likely.

Why care: "How are thinking models trained differently?" and "What is a verifiable reward?" test whether you know the mechanism, not just the buzzword.

**One training step** on "17 × 24 = ?" (answer key: 408):

1. The model (in reinforcement-learning terms, the **policy**: the thing that picks each next token) samples four chains at a temperature above 0, so each takes a different route.
2. A **checker** program compares each final answer with the key. Right scores **1**, wrong scores **0**.
3. Each chain's score is compared with the **group average**. Chains above average are pushed up; chains below are pushed down.
4. A policy-gradient update does the pushing: it raises the probability of every token in the winning chains and lowers it in the losing ones.

```python
rewards = [1, 1, 0, 0]                 # A: 408 ✓  B: 408 ✓  C: 425 ✗  D: 368 ✗
avg = sum(rewards) / len(rewards)      # 0.5
print([r - avg for r in rewards])      # [0.5, 0.5, -0.5, -0.5]  up, up, down, down
```

Repeat over thousands of problems.

**What emerges.** Nobody writes the thinking steps. But writing more steps, checking a result, and backtracking after a mistake all lead to correct answers more often, so they get reinforced. Thinking grows longer and more careful by itself.

**Verifiable reward vs RLHF.** RLHF (reinforcement learning from human feedback) scores answers with a learned **reward model** that imitates human taste, which can be fooled. A **verifiable reward** comes from a program that checks correctness: an exact maths answer, or code that passes its unit tests. It is cheap and objective.

**Limits.**
- It only works where answers can be **checked automatically**. Essays and advice have no answer key.
- **Reward hacking**: the model can find a way to please the checker without solving the problem, such as code that special-cases the tests. Checkers must be strict.
- It starts from a strong pretrained model, often after a little supervised training on example reasoning and sharpens skill it already partly has.

> Reasoning models are trained with reinforcement learning on verifiable rewards: sample several chains per checkable problem, score each by whether a program confirms the final answer, and push up chains that beat the group average. Longer, self-checking thinking emerges because it earns reward.
