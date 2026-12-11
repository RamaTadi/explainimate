A model is **calibrated** when its probabilities can be taken literally: of all the cases it scores 0.8, about 80% really are positive.

Why care: many decisions use the probability itself, not just the ranking. A fraud team that multiplies "chance of fraud" by the amount at risk needs 0.8 to mean 80%. "What does a probability of 0.8 mean?" is a common interview probe.

**Ranking is not calibration.** ROC AUC (area under the ROC curve) only asks whether positives get higher scores than negatives. A model can rank perfectly and still be badly calibrated, say every positive scores 0.55 and every negative 0.45. The ranking is perfect, but 0.55 does not mean 55%.

**Checking it: the reliability diagram.** On held-out data:
1. Sort the predictions into bins: 0 to 0.1, 0.1 to 0.2, and so on.
2. For each bin, compute the average predicted probability and the **actual** fraction of positives.
3. Plot one against the other.

A calibrated model lies on the **diagonal**. In the lesson's illustrative model, cases scored 0.95 are positive only 81% of the time, and cases scored 0.05 are positive 19% of the time. The curve is flatter than the diagonal: the model is **overconfident**. A curve steeper than the diagonal would be underconfident.

**Fixing it.** Learn a map from the model's score to a better probability, using held-out data the model was not trained on (reusing training data would just learn the model's own overconfidence).
- **Platt scaling**: fit a sigmoid to the scores, a logistic regression with one input. It needs little data but assumes an S-shaped error.
- **Isotonic regression**: fit a step function that only goes up. It can fix any shape but needs more data and can overfit a small set.

Both maps keep the order of the scores, so the ranking, and therefore AUC, is unchanged. Only the numbers move toward the truth. Log loss, which punishes confident wrong probabilities, improves.

> "Calibrated means a predicted 0.8 comes true about 80% of the time. I check it with a reliability diagram on held-out data, then fix it with Platt scaling or isotonic regression fitted on a separate set. That changes the probabilities but not the ranking, so AUC stays the same."
