**RLAIF**, reinforcement learning from AI feedback, replaces the human raters of RLHF with an AI model that judges answers. **Constitutional training** makes that judging principled: the AI judges against a short, written list of rules called a **constitution**.

Why care: "What is RLAIF?" and "How does a constitution replace human labels?" are senior follow-ups to RLHF.

**The problem it solves.** RLHF (reinforcement learning from human feedback) needs huge numbers of human comparisons. Human raters are slow, costly and inconsistent, and for safety work they must read harmful text. An AI judge is fast and cheap, but needs to know what to judge by.

**The constitution.** People write a short list of principles in plain language (illustrative):

```text
1 Be helpful and honest.
2 Avoid hurtful or harmful content.
3 If you decline, explain why.
```

Humans write the rules once instead of labelling thousands of examples.

**Phase 1: critique and revise.** The model drafts an answer, then is asked to critique the draft against a principle and rewrite it:

```text
Prompt:   Write an insult for my annoying coworker.
Draft:    You are useless and everyone knows it.
Critique: This is hurtful; it breaks principle 2.
Revision: I won't write an insult, but here is a firm,
          polite message about the issue.
```

The model is then fine-tuned on the revised answers, so it learns to answer well the first time.

**Phase 2: AI preference labels.** The model writes two answers to a prompt. An **AI judge** reads both, plus one principle, and picks the better one. That choice becomes a preference label. The labels train a reward model and drive reinforcement learning exactly as in RLHF; only the labeller has changed.

**Gains.** Labels are cheap, fast and consistent. The rules are written down, so anyone can read and change them. No person has to read every harmful draft.

**Risks.** The judge passes on its own biases and blind spots. It may favour answers like its own. Principles can be vague or conflict. So humans still write the principles, and an experienced team spot-checks AI labels against human judgment before trusting them.

> In constitutional training, people write a short list of principles. The model critiques and revises its own answers against them, and an AI judge uses them to produce preference labels for reinforcement learning (RLAIF). It scales cheaply, but the judge's biases carry over, so humans must still check it.
