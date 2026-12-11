A **random forest** is a large group of decision trees that vote. Each tree is trained with two kinds of randomness, **random rows** and **random features**, so that the trees end up different from one another.

Why care: random forests are among the most reliable models for table-shaped data, and "how does a forest differ from one tree, and from bagging?" is a staple interview question.

**Random rows.** Each tree trains on its own bootstrap sample: rows drawn at random with replacement, exactly as in bagging.

**Random features.** At **every split**, the tree may only choose among a random subset of the features. Example with house data (illustrative):

```text
features: size, rooms, age, distance to centre
tree 1, root split: may use {rooms, age}       → picks "rooms ≥ 4?"
tree 2, root split: may use {size, distance}   → picks "size > 100 m²?"
tree 3, root split: may use {age, distance}    → picks "distance < 1 km?"
```

Each split draws a fresh subset, and the tree picks the best question within it.

**Why the feature trick matters.** With bagging alone, if one feature such as size is very strong, nearly every tree asks about size first. The trees look alike and make similar mistakes, and shared errors do not cancel. Hiding features at random forces trees to find other routes, so their errors become less alike and the vote cancels more of them.

**Predicting.** A new house goes down every tree. For a category, the trees vote and the **majority** wins; for a number, the forest **averages** the trees' predictions.

**The main settings.**
- **Number of trees**: more trees give a steadier answer. Adding trees does not make the forest overfit more; it only costs time.
- **Features per split**: fewer makes trees more different but each one weaker. A common default for classification is about the square root of the number of features.

**Compared with one tree.** A forest is more accurate and much more stable. The price is speed and readability: you can no longer follow a single chain of questions, so you explain it with tools such as feature importance.

> "A random forest trains many deep trees, each on a bootstrap sample and with a random subset of features at every split, then votes or averages them. The feature randomness decorrelates the trees, so averaging cuts variance far more than plain bagging."
