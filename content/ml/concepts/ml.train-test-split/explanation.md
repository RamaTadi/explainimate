A **train/test split** cuts your labelled data into two parts before any training:

- the **training set**, usually about 80%, which the model learns from;
- the **test set**, the other 20%, which stays sealed and is scored once at the end.

Why care: a model is useful only on data it has never seen. Scoring it on the examples it trained on is like grading a student with the exact homework questions: a student who memorized the answers gets 100% and has learned nothing you can trust.

```python
from sklearn.model_selection import train_test_split
X = list(range(100))            # 100 examples (stand-ins for rows)
y = [i % 2 for i in X]          # their labels
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42)
print(len(X_train), len(X_test))   # 80 20
```

`train_test_split` comes from scikit-learn, the standard Python ML library. It **shuffles** the rows, then cuts them. Shuffling matters because data files are often sorted, for example by date or by class, and a plain cut would give the two parts different kinds of rows. `random_state` fixes the shuffle, so the same split comes out every run.

**Why the test score is the honest one.** A flexible model can fit its training examples almost perfectly, noise included. Training accuracy of 100% next to test accuracy of 70% means the model memorized rather than learned a pattern. The test score is the estimate of how it will do on new data.

**Rules that keep the test set honest.**

- **Split first.** Any step that learns from data, even computing an average to fill in missing values, must use only the training set.
- **Look at the test set once**, at the very end. If you keep adjusting the model until the test score improves, you have tuned to the test set and its score is no longer an unseen-data estimate. Choices are made on a separate validation set instead.
- For data ordered in time, split by date instead of shuffling, so the model never trains on the future.

> We split the data before training: the model learns on the training set, and the sealed test set, scored once at the end, estimates performance on unseen data. A training score can be inflated by memorization; only held-out data shows generalization.
