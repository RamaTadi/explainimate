Every threshold gives a different precision and recall. The **ROC curve** (receiver operating characteristic) shows the model at **every threshold at once**, so you can judge the model before picking a cut-off.

Why care: "What is ROC AUC?" and "What does AUC = 0.5 mean?" are among the most common ML interview questions.

**The two axes.**
- **True positive rate (TPR)** = TP ÷ all real positives. This is just recall: the share of fraud that gets flagged.
- **False positive rate (FPR)** = FP ÷ all real negatives: the share of honest transactions that get flagged.

**Tracing it.** Take the 10 scored transactions from the threshold lesson (4 fraud, 6 honest). Start with the threshold above every score: nothing flagged, point (0, 0). Lower it past one score at a time. Each fraud you pass moves the curve **up** a quarter; each honest one moves it **right** a sixth. At the bottom everything is flagged: point (1, 1).

**The diagonal** is a model that guesses at random: it flags fraud and honest cases at the same rate. A useful model climbs early, hugging the top-left corner.

**AUC** is the area under the curve. Here it is **0.83**. It has a plain meaning: pick one fraud and one honest transaction at random; AUC is the chance the fraud gets the higher score. With 4 frauds and 6 honest there are 24 such pairs, and the model orders 20 of them correctly: 20 ÷ 24 = 0.83.

- AUC = 1.0: every fraud scores above every honest case.
- AUC = 0.5: the scores rank no better than a coin flip.
- AUC below 0.5: the ranking is backwards.

**What it does and doesn't tell you.** AUC depends only on the *order* of the scores, so it doesn't pick a threshold and doesn't check whether the scores are good probabilities. And because FPR divides by all negatives, a very rare positive class can make ROC look better than the model really is; the precision-recall curve, next, exposes that.

> The ROC curve plots recall (TPR) against the false positive rate at every threshold. AUC is the area under it: the probability that a random positive scores above a random negative. 1.0 is perfect ranking, 0.5 is chance, and it says nothing about which threshold to use.
