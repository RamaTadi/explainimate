Building a model means making choices: which kind of model, how complex it may be, how long to train. Settings like these, chosen by you rather than learned, are called **hyperparameters**. Each choice needs a score to compare by. That score must not come from the test set.

So the data is cut into **three** sets:

- **Training set** (about 60%): the model learns from it.
- **Validation set** (about 20%): used to compare choices and pick the best one.
- **Test set** (about 20%): sealed until every choice is made, then scored once.

Why care: "What is the difference between a validation set and a test set?" is one of the most common ML interview questions.

```python
from sklearn.model_selection import train_test_split
X = list(range(100)); y = [i % 2 for i in X]
X_rest, X_test, y_rest, y_test = train_test_split(X, y, test_size=0.2, random_state=0)
X_train, X_val, y_train, y_val = train_test_split(X_rest, y_rest, test_size=0.25, random_state=0)
print(len(X_train), len(X_val), len(X_test))   # 60 20 20
```

The first cut seals 20% away as the test set; the second takes 25% of the remaining 80%, which is 20% of the whole, for validation.

**Example.** Train three decision trees allowed to ask 2, 5 or 10 questions deep. Their validation scores are 78%, 85% and 80% (illustrative). Pick depth 5. Only now open the test set: 83%. That is the number you report.

**Why not pick with the test set?** Every time you compare options on a set, you choose the one that happened to do best on those particular rows, partly by luck. After many comparisons, the winner's score is **optimistic**: it flatters the model. That is fine for the validation set, whose job is choosing. The test set stays untouched, so its single score is a fair estimate for new data. That is also why the test score often comes out a little below the best validation score.

If the test set is used to make choices, it silently becomes a second validation set, and you no longer have an honest estimate.

With little data, **cross-validation** rotates the validation role across several slices instead of holding out one fixed set.

> The training set fits the model, the validation set compares choices like model type and hyperparameters, and the test set is scored once at the end. Choosing by test score tunes to it and makes the final number optimistic.
