Supervised learning data is a **table**, and three words name its parts.

- An **example** is one row: one house, one email, one customer.
- **Features** are the input columns the model reads to make its guess: size, number of bedrooms, distance to the station.
- The **label** is the column with the answer the model must learn to predict: the sale price. It is also called the **target**.

Why care: every ML conversation uses these words, and choosing features and labels well matters more than choosing the model.

```python
houses = [
    # size_m2, bedrooms, km_to_station, price
    [120, 3, 0.8, 310_000],
    [65, 1, 2.5, 180_000],
    [90, 2, 1.2, 245_000],
]
X = [row[:3] for row in houses]   # features: what the model reads
y = [row[3] for row in houses]    # labels: what it must predict
print(X[0], y[0])   # [120, 3, 0.8] 310000
```

By convention the features are called `X` (a capital letter, because it is a whole table) and the labels `y` (one value per row). Each row of `X` lines up with one value of `y`. This table has 3 examples with 3 features each.

**Training vs predicting.** During training the model sees both `X` and `y` for many past examples and learns how features relate to the label. When it is used, a new house arrives with features only. The label is exactly the thing we do not know yet, which is why we need a prediction.

**The rule that catches people out.** A feature is only usable if its value is **known at prediction time**. "Days the house stayed on the market" is strongly linked to price, but you only learn it after the sale. A model trained with it looks brilliant in testing and is useless in real life. This mistake is called **leakage**: answer information leaking into the inputs.

**Where labels come from.** Labels are historical records (actual sale prices) or human judgments (someone marked an email as spam). If labels are wrong, the model learns the wrong answers, so label quality matters as much as feature quality.

> Each row is an example; the columns the model reads are features (X); the column it predicts is the label or target (y). Training uses both; prediction has only features, so every feature must be available at the moment you predict.
