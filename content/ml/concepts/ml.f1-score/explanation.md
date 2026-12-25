The **F1 score** is a single number that combines precision and recall. It uses the **harmonic mean**, a kind of average that is pulled toward the smaller of the two values:

```text
F1 = 2 × precision × recall / (precision + recall)
```

Why care: comparing models is easier with one number, but a plain average of precision and recall can reward a useless model. "What is F1 and why a harmonic mean?" is a common interview question.

**Example.** Two fraud models are checked on the same 1,000 transactions, which hold 10 frauds.

| | precision | recall | plain average | F1 |
|---|---|---|---|---|
| A: 32 alerts, 8 frauds caught | 25% | 80% | 52.5% | **38%** |
| B: 1 alert, 1 fraud caught | 100% | 10% | 55% | **18%** |

The plain average ranks B higher, yet B misses 9 of the 10 frauds. F1 ranks A higher, which matches what we actually want.

**Why the harmonic mean sags.** The harmonic mean can only be high when *both* numbers are high. If either one is near zero, F1 is near zero too, however good the other is. A plain average lets a great number hide a terrible one.

Another way to read it: F1 = TP ÷ (TP + ½ × (FP + FN)). It compares the cases caught with the average of the two kinds of mistake. For model A that is 8 ÷ (8 + ½ × (24 + 2)) = 8 ÷ 21 = 38%.

**Limits.**
- F1 treats precision and recall as **equally important**. If a miss costs far more than a false alarm, look at recall directly, or use the F-beta score, a weighted version that leans toward recall or precision.
- Like precision and recall, F1 ignores true negatives, which is good for rare classes but means it says nothing about how the common class is handled.

> F1 is the harmonic mean of precision and recall, 2PR / (P + R). The harmonic mean is pulled toward the lower value, so F1 is high only when both are high: a model with 100% precision and 10% recall gets 18%, not the 55% a plain average gives.
