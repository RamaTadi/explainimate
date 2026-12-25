**Precision** and **recall** are two scores for how well a classifier finds the rare class. They ask two different questions about the same predictions:

- **Precision**: of everything the model flagged, how much was really positive?
- **Recall**: of everything that was really positive, how much did the model flag?

Why care: on imbalanced data accuracy hides the errors that matter. Precision and recall show them, and "precision vs recall, and when does each matter?" is a standard interview question.

**Example.** A fraud model checks 1,000 transactions, 10 of them fraud. It raises 32 alerts: 8 are real fraud, 24 are honest customers. It misses 2 frauds. In confusion-matrix terms: TP = 8, FP = 24, FN = 2.

```text
precision = TP / (TP + FP) = 8 / (8 + 24) = 25%
recall    = TP / (TP + FN) = 8 / (8 + 2)  = 80%
```

So the model finds most of the fraud (high recall), but three out of four alerts are false alarms (low precision).

**Why they differ.** Both have TP on top. Only the bottom changes. Precision divides by **what the model flagged**, so false alarms pull it down. Recall divides by **what was really there**, so misses pull it down. Neither one counts the 966 honest transactions left alone, which is why the rare class can't hide.

**They pull against each other.** Flag every transaction and recall is 100%, but precision drops to 10 ÷ 1,000 = 1%. Flag only the one surest case and precision may be 100%, while recall is 1 ÷ 10 = 10%. Reporting only one of them is easy to game.

**Which one matters more** depends on what a mistake costs:
- Favour **recall** when a miss is expensive: cancer screening, fraud losses.
- Favour **precision** when a false alarm is expensive: a spam filter hiding real email, or a small team of fraud investigators.

> Precision is TP over everything flagged: how often an alert is right. Recall is TP over all real positives: how much of the real thing we caught. Favour recall when misses are costly, precision when false alarms are costly, and report both.
