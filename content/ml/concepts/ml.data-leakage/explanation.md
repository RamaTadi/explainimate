**Data leakage** is when information the model would not have at prediction time sneaks into training. The test score looks great; then the model fails on real data.

Why care: "what is data leakage?" and "why is scaling before the split leakage?" are standard fresher questions, and leakage is one of the most common reasons a model that looked excellent disappoints in production.

**The rule it breaks.** The test set is a sealed exam: data held back to measure how the model does on rows it has never seen. Anything that lets test-set facts shape the model breaks the seal.

**Example: a feature from the future.** Predicting which customers will cancel:

```text
feature                  test score
months_active, calls     0.81   (honest, illustrative)
+ cancellation_reason    0.99   (leak!)
in production            cancellation_reason is empty until they cancel
```

The column is only filled in **after** a customer cancels, so it practically contains the answer. This is called **target leakage**.

**Three common ways it happens.**
1. **Preprocessing before the split.** Computing the mean and standard deviation for scaling, the value to fill blanks, or which features to keep, using all rows including the test rows. The test set is no longer unseen. For plain scaling the inflation is often small, but steps that use the label (such as averaging the target per category) can leak a lot.
2. **Features recorded after the outcome**, as above. Ask of every column: would I have this value at the moment I make the prediction?
3. **Leaky splits.** The same customer appears in both train and test, so the model recognises them. Or a random split of time-ordered data puts future rows in training. Split by customer, or by time.

**How to prevent it.**
- **Split first**, before any preprocessing.
- **Fit every step on training data only**, store the numbers, and apply them to test and new data. Tools called pipelines enforce this.
- Remove features not available at prediction time.

**How to spot it.** A score that seems too good to be true usually is. Check which features the model relies on most; one dominant, suspicious feature is a classic sign.

> "Leakage is information from outside the training data, often from the test set or the future, getting into training, so scores are inflated. Scaling before the split leaks test statistics. Split first, fit preprocessing on train only, and drop features unavailable at prediction time."
