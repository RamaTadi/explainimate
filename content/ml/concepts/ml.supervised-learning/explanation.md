**Supervised learning** means learning from examples that come with the right answer. Each example has inputs (the facts you know) and a **label** (the answer you want the model to give). The model learns to map inputs to labels, then predicts labels for new inputs.

Why care: most machine learning in industry is supervised, from spam filters to fraud alerts to price estimates. "Supervised vs unsupervised, with an example of each" is a staple interview question.

**A small example.** A bank has past card payments that investigators already checked:

```python
from sklearn.tree import DecisionTreeClassifier

# inputs: [amount, hour of day, new phone? (1 = yes)]
X = [[12, 14, 0], [950, 3, 1], [40, 18, 0], [870, 2, 1]]
y = ["ok", "fraud", "ok", "fraud"]          # the labels

model = DecisionTreeClassifier(random_state=0).fit(X, y)
print(model.predict([[900, 4, 1]]))         # ['fraud']
```

**How it learns.** The algorithm guesses a label for each training example, compares the guess with the true label, and adjusts the model's parameters to reduce the error. The labels play the role of a teacher's answer key, which is where "supervised" comes from. Four examples is a toy; real systems learn from thousands or millions.

**Two flavours**, decided by the label:

- **classification**: the label is a category (fraud or ok, spam or not spam, which digit);
- **regression**: the label is a number (a house price, delivery time in minutes).

**How you know it works.** Keep back some labelled examples the model never trains on, let it predict them, and compare with their true labels. A model that only does well on its own training examples has memorised, not learned.

**The catch: labels are expensive.** Someone has to produce every label: an investigator confirms each fraud case, a doctor reads each scan. Labels can also be wrong or late (fraud is often discovered weeks later), and the model faithfully learns whatever the labels say. When you have no labels at all, you need unsupervised learning instead.

> Supervised learning trains a model on examples with known correct outputs, called labels, so it can predict the label for new inputs. Categories mean classification, numbers mean regression, and you check it on labelled data it never trained on.
