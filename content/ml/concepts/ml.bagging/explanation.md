**Bagging** builds an ensemble from a single dataset. It makes many slightly different copies of the training data by random resampling, trains one model on each copy, and combines their predictions. The name is short for **b**ootstrap **agg**regat**ing**.

Why care: an ensemble only helps if its members make different mistakes, but you usually have one dataset. Bagging is the simplest way to get different models from it, and it is the foundation of random forests.

**Bootstrap sampling.** A **bootstrap sample** is made by drawing rows at random **with replacement**: pick a row, copy it into the sample, put it back, and repeat until the sample is as big as the original.

```text
original:   A B C D E F G H
sample 1:   C A F C H B F D    C and F twice, E and G missing
sample 2:   B B E G A H D G
sample 3:   E A D H H C G A
```

Because rows are put back, some appear twice or more and others not at all. On average about a third of the rows are left out of each sample.

**Train and aggregate.** Train one model per sample, usually a deep decision tree. The models are independent, so they train in parallel. To predict:
- classification: each model votes and the **majority** wins (for example spam, spam, not spam → spam);
- regression: **average** the models' numbers.

**Why it works.** A deep tree has high **variance**: small changes in its data change its questions and its predictions. Each bootstrap sample has different quirks, so each tree makes different sample-specific mistakes, and the vote cancels many of them. Bias stays about the same, because every tree is the same kind of model. So bagging helps unstable models a lot and stable ones, such as linear regression, hardly at all.

**A free bonus.** The rows a model never saw, its **out-of-bag** rows, can test that model without a separate validation set. That idea gets its own lesson.

**A limit.** Bagging does not fix a model that is too simple, since averaging many underfit models still underfits.

> "Bagging trains many models on bootstrap samples, rows drawn with replacement, then averages or votes their predictions. Each model sees a different dataset, so their errors partly cancel: it mainly reduces variance, which is why it works so well with deep trees."
