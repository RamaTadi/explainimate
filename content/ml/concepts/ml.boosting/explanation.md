**Boosting** builds an ensemble one model at a time, where each new model concentrates on the examples the previous ones got wrong. Many **weak learners**, models only a little better than guessing, add up to one strong model.

Why care: boosted trees are often the most accurate models on table-shaped data, and "bagging vs boosting?" is one of the most common ensemble interview questions.

**The weak learner.** A typical choice is a **decision stump**: a tree with a single question, such as "x < 3?". It draws one straight cut, so on most data it makes several mistakes.

**The AdaBoost (adaptive boosting) idea, round by round** (10 points, two classes, illustrative):
1. Every example starts with the **same weight**, 0.1 each.
2. Train a stump to make the fewest **weighted** mistakes. Stump 1 cuts at x = 3 and misses 2 points.
3. **Re-weight**: the missed points get heavier (0.1 → 0.25) and the correct ones lighter.
4. Train the next stump on the new weights. Getting a heavy point wrong now costs a lot, so stump 2 cuts where it gets those two right, even though it misses two others.
5. Repeat. Stump 3 handles what stumps 1 and 2 disagreed on.

**Combining.** Each stump gets a **say**, a vote weight that is larger when its weighted error was smaller. The final prediction is the weighted vote of all stumps. Here each stump alone makes 2 or 3 mistakes, but the weighted vote of the three makes **zero**: together their cuts form a staircase-shaped boundary no single cut could draw.

**Bagging vs boosting.**

| | bagging | boosting |
|---|---|---|
| models trained | independently, in parallel | one after another |
| each model sees | a random sample of rows | all rows, re-weighted toward mistakes |
| votes | equal | weighted by accuracy |
| mainly reduces | variance | bias |

**The risk.** Boosting keeps chasing the examples it gets wrong. If some of those are mislabelled or pure noise, their weights keep growing and later models bend to fit them: overfitting. Limit the rounds and watch validation error.

> "Boosting trains weak learners in sequence, each focusing on the examples the previous ones got wrong, then combines them in a weighted vote. Unlike bagging's parallel, equal-vote models, it mainly reduces bias, and it can overfit noisy labels if run too long."
