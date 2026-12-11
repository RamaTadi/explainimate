**Imbalanced data** means one class is much rarer than the other, for example 10 fraud transactions among 1,000. A model trained the normal way can then learn to ignore the rare class completely.

Why care: fraud, disease and defect detection are all imbalanced, and "how do you handle imbalanced data?" is one of the most common machine learning interview questions.

**The trap** (illustrative numbers). Predict "not fraud" for every transaction: 990 of 1,000 are right, so **accuracy is 99%**, yet the model catches **zero** fraud. Training pushes toward exactly this. The loss counts every row equally, so the 10 fraud rows are only 1% of it. Suppose the model flags every transaction above a cut-off. Moving the cut-off low enough to catch 9 of them would add 120 false alarms: 121 mistakes instead of 10. The error count says "don't bother".

**Step 1: measure the right thing.** Accuracy hides the problem. Use **recall** (how much fraud you catch), **precision** (how many alerts are real) and the precision-recall curve.

**Step 2: make the rare class count more.**
- **Class weights**: multiply each fraud row's loss. With weight 99, the 10 fraud rows weigh as much as the 990 normal ones. Now missing one fraud costs 99, so the best cut-off moves: it catches **9 of 10** fraud with 120 false alarms. Recall jumps from 0% to 90%; precision is 7%.
- **Resampling**: copy rare rows (oversampling) or drop common rows (undersampling) in the training data, so the model sees a more even mix.
- **SMOTE** (synthetic minority oversampling technique): create new, synthetic rare rows between existing ones instead of plain copies.

```python
LogisticRegression(class_weight="balanced")  # weights = inverse class frequency
```

**Step 3: choose the threshold.** Weights and resampling shift the model's scores. Pick the final **decision threshold** (the score above which you flag) on validation data, from the precision-recall trade-off the business can live with: how many alerts can reviewers handle, and how costly is a missed fraud?

Only resample the **training** data. Validation and test data must keep the real 1% rate, or your scores describe a world that does not exist.

> "With rare classes, accuracy lies: predicting the majority gives 99% and catches nothing. Measure precision and recall, make the rare class count more with class weights or resampling such as SMOTE, and tune the threshold on validation data."
