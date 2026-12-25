A **pipeline** joins your preprocessing steps and your model into one object, so the preprocessing is learned from the training rows only and then reused, unchanged, on every new row.

Why care: preprocessing that peeks at test rows is the most common form of data leakage. It makes offline scores look better than the model will really do.

**Fit versus transform.** Many preprocessing steps have to learn something from data first.
- **fit**: learn the numbers. A standard scaler learns each column's mean and standard deviation (its typical spread).
- **transform**: apply the stored numbers to rows: subtract the mean, divide by the standard deviation.

The rule: **fit on training rows only, transform everything.**

**A tiny example** (illustrative). Training ages are 20, 30, 40 and 50, so the scaler stores mean 35 and standard deviation 11.2. A test row with age 60 becomes (60 − 35) / 11.2 = 2.24. If you had fitted the scaler on all five rows, the mean would be 40: the test row would have shaped its own preprocessing.

**The pipeline does this for you.**

```python
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

pipe = make_pipeline(StandardScaler(), LogisticRegression())
pipe.fit(X_train, y_train)  # scaler fits on train, then the model trains
pipe.predict(X_test)        # test rows: transform with stored numbers, then predict
```

`pipe.fit` runs fit-and-transform through each step in order, then trains the model on the result. `pipe.predict` only transforms, using the stored numbers, then predicts.

**Why one object matters.**
- In **cross-validation** (scoring on several held-out parts in turn), you pass the whole pipeline, so the scaler is refit on each round's training part and never sees that round's held-out rows.
- In **production**, you save and load one object. The live system applies exactly the same steps with exactly the same stored numbers, instead of a hand-copied version that can drift.

The same applies to every step that learns from data: filling missing values with a mean, encoding categories, selecting features.

> "A pipeline chains preprocessing and the model so fit learns every step only from training rows and predict reuses the stored values. It prevents leakage, keeps cross-validation honest, and ships the exact same transformations to production."
