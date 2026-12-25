**Accuracy** is the share of predictions a classifier gets right: correct predictions divided by all predictions. It is the first number people quote, and on rare-event problems it can be badly misleading.

Why care: fraud, disease and defect detection are all about a rare class. "Why is accuracy a bad metric for imbalanced data?" is one of the most common ML interview questions.

```python
labels = [1] * 10 + [0] * 990   # 1 = sick, 0 = healthy
preds = [0] * 1000              # always say "healthy"
correct = sum(p == y for p, y in zip(preds, labels))
print(correct / len(labels))    # 0.99
```

A "model" with no logic at all scores **99%**. It never finds a single sick patient, which was the whole point.

**Why it happens.** Accuracy counts every correct answer the same. When the classes are **imbalanced** (one class is far more common than the other), the common class supplies almost all the correct answers. Here 990 easy "healthy" answers drown out the 10 cases that matter.

It can even rank models backwards. A real model that finds 8 of the 10 sick patients, with 24 false alarms on healthy people, gets 8 + 966 = 974 right: **97.4%**. It scores lower than the do-nothing model, yet it is the only useful one.

**Rule of thumb.**
- Always compare against the **majority-class baseline**: the accuracy of always predicting the most common class. Here that is 99%, so 99% means "learned nothing".
- Accuracy is fine when the classes are roughly balanced and both kinds of mistake cost about the same.
- Otherwise, look at the errors class by class: how many rare cases were found and how many alarms were false. The confusion matrix, next, lays those counts out.

> Accuracy is correct predictions over all predictions. On imbalanced data the majority class dominates it: with 1% positives, always predicting negative scores 99% and catches nothing. Compare to the majority baseline and use per-class metrics such as precision and recall.
