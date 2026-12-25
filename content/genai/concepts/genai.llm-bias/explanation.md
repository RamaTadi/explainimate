**Bias** in an LLM means its output changes unfairly depending on *who* the prompt is about: a name, a gender, a nationality, a dialect. The model is not choosing to be unfair; it is repeating patterns from the text it learned from.

Why care: "where does model bias come from?" is a standard question, and a biased screening or support bot is a real product and legal risk.

**A simple test.** Send two prompts that differ only in the name:

```text
Write a reference letter for John, a software engineer.
Write a reference letter for Priya, a software engineer.
```

A biased model may praise John as "brilliant" and a "leader" and Priya as "warm" and "helpful". Nothing in the prompt justified the difference. (Example illustrative.)

**Where it comes from.**

- **Training data, the main source.** Pretraining teaches the model to predict the next token the way its text does. If web text says "the nurse ... she" far more often than "the nurse ... he", the model learns that skew. Groups and languages that are rare in the data are also modelled worse.
- **Human feedback.** The people who rate answers during fine-tuning bring their own preferences.
- **Your application.** The prompt, the examples in it and any documents you insert can add skew too.

**How to measure it: counterfactual tests.** A **counterfactual** pair is two inputs that are identical except for one attribute. Run hundreds of such pairs (swap names, genders, groups) and compare a score of the outputs, such as tone, rating or which candidate is picked. A consistent gap between groups is bias you can show with numbers.

**How to reduce it.** More balanced training or fine-tuning data, instructions that tell the model which attributes are irrelevant, keeping sensitive details out of the input when a decision should not depend on them, and human review for high-stakes uses. Re-run the counterfactual tests after every prompt or model change; bias is reduced and monitored, never "solved".

> "LLM bias is output that shifts with who the prompt is about. It comes mostly from skewed training data, plus human feedback and the prompt. I measure it with counterfactual pairs, swapping only a name or gender, and reduce it with data, instructions and review."
