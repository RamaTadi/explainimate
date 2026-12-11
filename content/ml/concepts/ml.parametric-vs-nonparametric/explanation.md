A **parametric** model has a **fixed number of parameters**, decided before it sees any data. A **non-parametric** model has no fixed size: **what it stores grows with the data**.

Why care: the distinction explains which models are fast, which are flexible, and what happens as your dataset grows. It is a common fresher question.

**Example.** Fit the same curved data with two models and keep adding data:

```text
training points     10     20     40
linear regression    2      2      2    numbers stored (slope, intercept)
kNN (k = 3)         10     20     40    points stored
```

**Parametric: linear regression.** The model is a line, `y = w·x + b`. Training only tunes the two knobs, `w` and `b`. With 10 points or 10 million, the model is still two numbers. That makes it small and fast. But its shape is fixed in advance: a line can never bend, so if the true pattern curves, more data will not fix it. The model **underfits**, and that error stays.

**Non-parametric: kNN.** k-nearest neighbours keeps the training points themselves and predicts from the k closest ones. There is no fixed shape: as data arrives, its predictions follow the curve more and more closely. The price:
- memory grows with the data;
- each prediction compares against all stored points, so it slows down;
- with little data it can chase noise and **overfit**.

**"Non-parametric" does not mean "no parameters".** It means the number of parameters is not fixed in advance. A decision tree is non-parametric too: it adds more splits as data grows.

**Rule of thumb.**

| | parametric | non-parametric |
|---|---|---|
| size | fixed | grows with data |
| assumes a shape | yes | no |
| needs | less data | more data |
| predictions | fast | can be slow |
| examples | linear and logistic regression, naive Bayes | kNN, decision trees |

Choose parametric when you have little data or need speed and a simple story. Choose non-parametric when you have lots of data and the pattern's shape is unknown.

> "A parametric model has a fixed number of parameters, like linear regression's weights, so it stays small but is limited by its assumed shape. A non-parametric model, like kNN, grows with the data: flexible, but slower, memory-hungry and prone to overfitting small data."
