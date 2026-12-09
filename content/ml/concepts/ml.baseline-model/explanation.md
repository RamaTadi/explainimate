A **baseline** is the score you get from the simplest possible prediction rule, with no learning at all. Every model is judged by how much it beats that score, not by its score alone.

Why care: a number like "92% accurate" sounds great until you learn that a one-line rule scores 90%. Interviewers ask "what was your baseline?" to see whether you check this.

**Example.** A company has 1,000 customers and 100 of them cancelled last month. The goal is to predict who cancels. **Accuracy** is the fraction of predictions that are correct.

```python
labels = ["stay"] * 900 + ["leave"] * 100
majority = max(set(labels), key=labels.count)
acc = sum(l == majority for l in labels) / len(labels)
print(majority, acc)   # stay 0.9
```

The rule "nobody leaves" is right for all 900 who stayed: **90% accuracy** while catching zero leavers. A model scoring 92% has added only 2 points over doing nothing.

**Standard baselines.**

- Classification: always predict the most common class (the **majority baseline**).
- Regression: always predict the average of the training labels.
- Any problem: the simple rule people already use, such as "next month's sales equal this month's".

**Sanity checks against the baseline.**

- Compare on held-out data, the data the model did not train on.
- A model **below** the baseline is almost always a bug: labels out of line with their rows, a broken feature, or a wrong split. A trivial rule should never win.
- Shuffle the labels and retrain. With the link between features and labels destroyed, the model should drop to roughly the baseline. If it still scores high, information about the answer is leaking in somewhere.
- A gain of a point or two may not be worth a complex model that is harder to run and explain.

The baseline also shows when accuracy itself is the wrong measure. If 90% comes free, the real question is how many leavers the model catches.

> A baseline is the score of the simplest rule, like predicting the majority class or the mean. I report every model as a gain over it: 92% means little if "nobody leaves" scores 90%, and a model below the baseline signals a bug.
