Most classifiers do not answer yes or no directly. They output a **score** between 0 and 1, often read as a probability, such as "0.62 likely fraud". The **decision threshold** is the cut-off that turns that score into a decision: flag the case if its score is at or above the threshold.

Why care: the threshold, not the model, decides where you land between precision and recall. Interviewers ask "how does changing the threshold affect precision and recall?" and "how would you reduce false positives?"

**Example.** A fraud model scores 10 transactions; 4 are really fraud (marked F):

```text
0.95F  0.85F  0.70  0.62F  0.55  0.40  0.35F  0.20  0.10  0.05
```

| threshold | flagged | TP | FP | precision | recall |
|---|---|---|---|---|---|
| 0.8 | 2 | 2 | 0 | 100% | 50% |
| 0.5 | 5 | 3 | 2 | 60% | 75% |
| 0.3 | 7 | 4 | 3 | 57% | 100% |

**Why it moves.** Lowering the threshold flags more cases. Every real fraud that was flagged stays flagged, so **recall can only go up**. But the newly flagged cases include honest ones, so **precision usually goes down**. Raising the threshold does the reverse: fewer, surer alerts, more misses.

**The model did not change.** Same scores, same ranking. Only the cut-off moved. A threshold of 0.5 is just a default, with nothing special about it.

**Choosing it.** Pick the threshold from what each mistake costs, using a validation set (data held back from training), never the final test set:
- Must catch nearly all fraud? Lower it until recall meets the target, then accept the extra false alarms.
- Only enough investigators for 50 alerts a day? Raise it until the alert count fits, and get the best precision at that capacity.

Reducing false positives by "just raising the threshold" always costs recall; say so, and show how many frauds it would miss.

> The threshold turns a score into a yes/no. Lowering it flags more, so recall rises and precision usually falls; raising it does the opposite. The model is unchanged, so choose the threshold on validation data from the cost of misses versus false alarms, or from review capacity.
