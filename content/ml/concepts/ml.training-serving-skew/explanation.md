**Training-serving skew** means the model sees different feature values in production than it saw in training, for the same real-world case. A **feature** is one input column, such as age.

Why care: it is the classic answer to "the model scored well offline, so why does it fail live?" Nothing crashes, and offline tests cannot see it.

**How it happens.** Features are usually computed twice, by two different pieces of code:
- the **training pipeline**, often a batch query over historical data, written by the data team;
- the **serving pipeline**, code in the live app that computes features for each new request, often written by another team.

**A small example** (illustrative). A customer born on 15 June 1990 places an order on 20 November 2024.

| | code | age feature |
|---|---|---|
| training | whole years between the dates | 34 |
| serving | whole months between the dates | 413 |

The model learned from ages between 18 and 80. At serving it receives 413. It raises no error; it treats this customer as extremely old and predicts nonsense. Offline evaluation used the training pipeline, so it looked perfect.

**Quieter versions** are more common than a units bug:
- missing values filled with the average in training but with 0 at serving;
- a feature such as "orders in the last 30 days" that was complete in the historical data, but at serving comes from a table refreshed only nightly, so it is a day stale.

Each one silently costs accuracy.

**The fixes.**
1. **One definition, used by both.** Write each feature's code once; call it from both. A **feature store** is a system built for this: it computes each feature with one definition and serves the same values to training and to the live model.
2. **Log what serving actually used.** Save the feature values the live model received, and train future models on those logs.
3. **Check for skew.** For a sample of live requests, recompute the features with the training pipeline and compare. Also compare each feature's live and training distributions.

> "Training-serving skew is when a feature is computed differently in training and in serving, so the live model gets inputs unlike its training data and fails silently. Prevent it with one shared feature definition or a feature store, log served features, and compare them with training values."
