**LLM-as-judge** means asking a second language model to grade answers: score one answer against a rubric, or pick the better of two. It gives human-like grading of open-ended text, fast and cheap.

Why care: most LLM teams use a judge model somewhere, and interviewers ask "what are its biases?" right after "what is it?".

**How it works.** You write a judge prompt with the **rubric**, the written criteria for a good answer, then the question and the answers:

```python
JUDGE = """Rubric: correct, grounded in the policy, concise.
Question: {question}
Answer 1: {first}
Answer 2: {second}
Give a one-line reason for each criterion, then reply 1 or 2."""
```

Run it over your whole test set and count wins. Asking for reasons before the verdict makes grading more careful and easier to audit.

**The biases.** A judge is a model, so it has habits:

- **Position bias**: it tends to favour whichever answer is shown first, or in some models second. Show A then B and it picks A; swap to B then A and it picks B. The content did not change, only the order.
- **Length bias**: it rates longer answers higher, even when the extra text is filler.
- **Self-preference**: it favours text in its own style, or written by its own model family.

**How to make it trustworthy.**

1. **Swap and compare.** Judge every pair in both orders. Count a win only if both runs agree; otherwise call it a tie.
2. **Write a specific rubric.** Name the criteria, say "do not reward length", and ask for reasons per criterion.
3. **Use a different model** from the one being judged, when you can.
4. **Validate against people.** Have humans grade a sample of the same items and measure how often the judge agrees with them. Trust the judge at scale only when it agrees with humans about as well as humans agree with each other. Recheck whenever you change the judge prompt or model.

> "LLM-as-judge uses a model with a rubric to score or compare answers, cheaply and at scale. It has position, length and self-preference bias, so I swap answer order and keep only consistent verdicts, use a specific rubric, and validate it against human labels before trusting it."
