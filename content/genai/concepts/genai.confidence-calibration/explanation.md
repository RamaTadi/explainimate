An LLM (large language model) gives every token a probability. The probability of its answer looks like a **confidence score**. Can you trust it?

Why care: "Are token probabilities a reliable confidence signal?" and "How do you detect likely hallucinations?" are common follow-ups once hallucination comes up.

**Confidence.** Ask a multiple-choice question; the model gives the answer token "B" probability 0.95. That 0.95 is its confidence.

**Calibration** (from the prerequisite): a model is calibrated when its confidence can be taken literally. Of all answers scored 0.9, about 90% should be right.

**Checking it.** Collect questions with known answers. Record each answer's confidence and whether it was right. Compare average confidence with accuracy:

```python
conf    = [0.95, 0.92, 0.97, 0.90, 0.94, 0.96, 0.91, 0.93]  # answer-token probability
correct = [1,    0,    1,    0,    1,    1,    0,    0]     # checked against the truth
print(sum(conf) / len(conf), sum(correct) / len(correct))   # 0.935 0.5
```

In this illustrative sample the model sounds 93.5% sure but is right half the time: **overconfident**. On many questions you bin by confidence and draw a **reliability plot**. Points below the diagonal mean overconfidence.

**Why the signal is shaky.**
- Models tuned to be helpful chat assistants are often **overconfident**: training rewards answers that sound sure.
- The probability rates a **wording**, not a fact. A true fact phrased many ways splits its probability; a long answer has no single number.
- A confidence stated in words, "I'm 90% sure", is just **generated text**, not a measurement.

**Detecting likely hallucinations.** Combine signals:
1. **Low probability on key tokens** such as names, numbers and dates.
2. **Disagreement across samples**: ask the same question several times. Consistent answers are more likely true; scattered ones suggest a guess.
3. **Check against sources**: does a supplied document support the claim?

Flag low-confidence answers for review or let the model say "I don't know". If you need probabilities you can take literally, recalibrate on held-out data.

> Token probability is a rough confidence signal, but chat models are often overconfident and it rates wording, not truth. Check calibration with a reliability plot; detect likely hallucinations with low key-token probability, sample disagreement and source checks.
