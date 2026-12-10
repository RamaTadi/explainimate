**Linear regression** predicts a number by drawing the best straight line through the data. With one input it is `y = w × x + b`: a **weight** `w` (the slope) and an **intercept** `b` (where the line crosses `x = 0`).

Why care: it is the first model in every course and a common opening question: "explain linear regression, and what do the coefficients mean?" The **coefficients** are just the learned `w` and `b`.

**Example.** Five students' study hours and test scores (out of 10):

```python
from sklearn.linear_model import LinearRegression
hours  = [[1], [2], [3], [4], [5]]
scores = [2, 4, 5, 4, 6]
model = LinearRegression().fit(hours, scores)
print(model.coef_, model.intercept_)   # [0.8] 1.8   (rounded)
print(model.predict([[6]]))            # [6.6]
```

**How the line is chosen.** For every student, the **error** is the actual score minus the line's prediction. Training picks `w` and `b` that make the **mean squared error** (MSE) as small as possible. A flat, low line such as `0.2 × hours + 2` has MSE 3.76. Tilting it toward the dots shrinks every squared error, and the best line, `0.8 × hours + 1.8`, reaches 0.48. Minimizing squared error this way is called **least squares**.

**Reading the numbers.**
- `w = 0.8`: each extra hour goes with **0.8 more points** on average.
- `b = 1.8`: the predicted score at 0 hours. No student studied 0 hours, so treat it as where the line starts, not a fact.
- Prediction for 6 hours: 0.8 × 6 + 1.8 = 6.6.

**More features.** With hours and hours of sleep, the model becomes `score = w1 × hours + w2 × sleep + b`. Each weight is the change in the prediction for one more unit of **its** feature, **holding the others fixed**. Still "linear": each feature is multiplied by a number and the results are added.

**Careful with the story.** A weight shows an association in this data, not proof that one thing causes the other. And predictions far outside the data you trained on, say 40 hours of study, are guesses.

> Linear regression predicts a number as a weighted sum of the features plus an intercept, with weights chosen to minimize mean squared error. Each weight is the expected change in the prediction per unit of its feature, others held fixed.
