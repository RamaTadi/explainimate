The **precision-recall (PR) curve** plots precision (up) against recall (right) at every threshold, the same sweep that draws a ROC curve. On rare-event problems the two curves can tell opposite stories about the same model.

Why care: "ROC or PR curve for imbalanced data?" and "why can ROC AUC look good when the model is poor?" come up in almost every evaluation interview, and fraud teams live with the answer.

**Example (illustrative).** 10,000 transactions, 100 of them fraud (1%). A model's ROC AUC is **0.92**, which sounds excellent. Pick the threshold where recall is 50%:

```text
frauds caught     = 50% of 100      =  50
false positive rate                 = 2.3%   (looks tiny on ROC)
honest flagged    = 2.3% of 9,900   ≈ 225
precision         = 50 / (50 + 225) ≈ 18%
```

More than four in five alerts are false. The ROC point looked great; the alerts are mostly noise.

**Why they disagree.** Both curves share recall. The difference is the other axis:
- ROC's false positive rate is FP ÷ **all negatives**. With 9,900 honest transactions, 225 false alarms are only 2.3%.
- Precision is TP ÷ **everything flagged**. Those same 225 false alarms swamp the 50 real hits.

So ROC hardly reacts to the class balance, while precision feels every false alarm. Run the same model on a 50/50 dataset and the ROC curve is identical, but the PR curve jumps up. The area under the PR curve, called **average precision**, goes from about 0.27 to about 0.92.

**Baselines differ too.** A random model scores 0.5 ROC AUC whatever the balance. On a PR curve a random model's precision equals the positive rate, here 1%, so 0.27 is far above chance yet still weak.

**Rule of thumb.**
- Rare positive class and you care about the alerts (fraud, disease, defects): use the **PR curve** and average precision.
- Classes reasonably balanced, or you care about ranking both classes: ROC AUC is fine.
- Either way, check precision and recall at the threshold you will actually use.

> On imbalanced data ROC AUC can look great because its false positive rate divides by the huge number of negatives, so many false alarms barely register. The PR curve plots precision, which divides by what was flagged and exposes them. For rare positives, report the PR curve or average precision.
