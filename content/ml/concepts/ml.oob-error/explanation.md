**Out-of-bag error** (OOB error) tests a bagged ensemble, such as a random forest, without setting data aside: each model is tested only on rows it never saw in training.

Why care: it gives a validation score for free, and "what is the OOB score?" is a common random-forest follow-up.

**Where the left-out rows come from.** In bagging, each model trains on a bootstrap sample: rows drawn at random with replacement. Some rows get drawn twice, so others are never drawn: those are the model's **out-of-bag rows**, about a third (roughly 37%) on average.

**The smallest example.** Four trees, eight emails A to H (illustrative):

```text
           A    B    C    D    E    F    G    H
tree 1     in   in   out  in   out  in   in   in
tree 2     out  in   in   in   in   out  in   in
tree 3     in   in   in   in   out  in   in   out
tree 4     in   out  in   out  in   in   out  in
```

**How the score is computed.** Go row by row. For row E, only trees 1 and 3 never saw it, so only they vote. Both say spam, and E really is spam: correct. Trees 2 and 4 trained on E, so they must not vote: that would be grading a student on a question they had already seen.

Repeat for every row, using only the trees that did not train on it. Here seven of eight rows are predicted correctly, so the **OOB accuracy** is 7/8 = 87.5% and the **OOB error** is 12.5%.

**Why it is "free".** Normally you hold back a validation set, leaving less data for training. With OOB, every row trains some trees and tests the others, in one training run. That makes it handy for quickly comparing settings such as the number of trees.

**Limits an experienced engineer keeps in mind.**
- Each row is judged by only about a third of the trees, so the OOB score is slightly pessimistic compared with the full ensemble.
- With very few trees, some rows get no OOB prediction.
- It is a validation score, not a final test. If you tune many settings on it, still report an untouched test set.

> "Each bagged model leaves out about a third of the rows. Predicting every row with only the models that never saw it, and scoring those predictions, gives the out-of-bag error: a free validation estimate with no held-out set."
