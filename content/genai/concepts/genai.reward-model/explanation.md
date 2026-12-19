A **reward model** is a model that reads a prompt and an answer and outputs one number, a score saying how good the answer is. In RLHF (reinforcement learning from human feedback) it stands in for human raters, so it must learn to score the way they choose.

Why care: "What is a reward model?" and "How is it trained from rankings?" are the standard follow-ups to "What is RLHF?".

**The data: preference pairs.** Each record holds a prompt, the answer a human **chose** and the answer they **rejected**:

```text
prompt:   Explain recursion to a beginner
chosen:   A function that calls itself, like nested dolls ...
rejected: Recursion: see recursion.
```

If a rater ranks four answers instead, the ranking is split into every pair: 4 answers give 6 pairs.

**The model.** Usually an LLM, often a copy of the instruction-tuned model, whose next-token output is replaced by a single number.

**The loss.** Only the *difference* between the two scores matters. The **sigmoid** function, an S-shaped curve from 0 to 1, turns that difference into the probability that the chosen answer wins:

```text
P(chosen wins) = sigmoid(score_chosen − score_rejected)
loss           = −log P(chosen wins)
```

Worked example (illustrative scores):

```text
before: chosen 0.3, rejected 0.8 → sigmoid(−0.5) = 0.38 → loss 0.97
after:  chosen 2.1, rejected −0.4 → sigmoid(2.5) = 0.92 → loss 0.08
```

Gradient descent lowers the loss by pushing the chosen score up and the rejected score down, widening the gap in the human's favour. After many pairs, the model can score answers it has never seen.

**Things to know.**
- Scores are only meaningful **relative** to each other: chosen 12.1 vs rejected 9.6 means the same as 2.1 vs −0.4.
- The reward model is a **proxy** for human judgment, not the judgment itself. It learns every pattern in the raters' choices, including shortcuts: if raters tended to prefer longer answers, it rewards length itself. A model trained against it can then exploit that.
- Check it before trusting it: measure how often it agrees with humans on held-out pairs it was not trained on, and probe for shortcuts such as length.

> A reward model is an LLM with a single-score output, trained on pairs of chosen and rejected answers with the loss −log sigmoid(score chosen − score rejected), so preferred answers score higher. It is a proxy for human preference and can be gamed.
