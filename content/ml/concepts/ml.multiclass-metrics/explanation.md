With more than two classes, precision, recall and F1 are computed **for each class separately**, then averaged into one number. There are three common ways to average, and on imbalanced data they tell very different stories.

Why care: a report that says "F1 = 0.84" can hide a class the model almost never gets right. "Macro vs micro vs weighted?" is a standard follow-up question.

**Per class first.** Treat one class as "positive" and all the others as "negative" (called one-vs-rest), then count TP, FP and FN as usual. Do this for every class.

**Example.** A model routes 100 support tickets: 70 billing, 25 tech, 5 fraud.

| class | tickets | precision | recall | F1 |
|---|---|---|---|---|
| billing | 70 | 0.89 | 0.93 | 0.91 |
| tech | 25 | 0.78 | 0.72 | 0.75 |
| fraud | 5 | 0.25 | 0.20 | 0.22 |

Now average the F1 scores three ways:

- **Macro**: the plain mean of the per-class scores. (0.91 + 0.75 + 0.22) ÷ 3 = **0.63**. Every class counts equally, so the failing fraud class drags it down.
- **Weighted**: each class's score weighted by its share of the data. 0.70 × 0.91 + 0.25 × 0.75 + 0.05 × 0.22 ≈ **0.835**. The 5 fraud tickets barely count.
- **Micro**: pool the TP, FP and FN counts of all classes, then compute once. Here that gives **0.84**. When every example gets exactly one label, each mistake is one FP for one class and one FN for another, so micro precision, recall and F1 all equal **accuracy**.

**Why they differ.** Macro counts **classes**; micro and weighted count **examples**. When one class dominates, the example-based averages mostly measure the big class.

**Rule of thumb.**
- If every class matters, especially a rare one such as fraud, report **macro**.
- If overall per-example performance matters, micro or weighted is fine.
- Always show the **per-class table** too, so no class can hide.

> Per-class metrics are averaged three ways: macro is the plain mean over classes, so rare classes count equally; weighted weights by class size; micro pools all counts and, for single-label problems, equals accuracy. On imbalanced data, macro exposes a failing rare class that micro and weighted hide.
