**Regression** and **classification** are the two main kinds of supervised learning. They differ in one thing: the kind of answer the model must give.

- **Regression** predicts a **number on a scale**: a house price, tomorrow's temperature, a delivery time in minutes.
- **Classification** predicts a **category from a fixed list**: spam or not spam, cat or dog, cheap or expensive.

Why care: the problem type decides which models, loss and metrics you can use. It is the first thing an interviewer expects you to name about any ML task.

**One dataset, two problems.** Houses described by size and bedrooms:

| size (m²) | bedrooms | price | price band |
|---|---|---|---|
| 120 | 3 | $310,000 | expensive |
| 65 | 1 | $180,000 | cheap |

Predict `price` and it is regression. Predict `price band` (cheap means under $250,000) and it is classification. The inputs did not change; only the **label**, the answer column the model learns to predict, did.

**How a mistake is judged.** This is the real difference.

- In regression, close counts. Predicting $280,000 for a $310,000 house is off by $30,000; predicting $420,000 is off by $110,000, a much bigger error. Errors are distances.
- In classification there is no "close". Saying "cheap" for an expensive house is simply wrong. Categories have no distance between them.

**Quick test.** Is the answer a quantity where a small miss beats a big miss? Regression. Is it a name picked from a list? Classification. With two classes it is called binary classification; with more, multi-class.

**Traps.**

- Many classifiers output a probability, such as "92% spam". The task is still classification: the probability is turned into a category.
- Numbers can be categories. A zip code is a label, not a quantity: 90210 is not "more" than 10001.
- Names mislead: logistic regression is a classification model.

> Regression predicts a continuous number, so errors are distances and being close counts. Classification predicts a category from a fixed set, so each prediction is right or wrong. House price is regression; "cheap or expensive" from the same data is classification.
