**Stacking** combines several different models by training one more model, the **meta-model**, whose inputs are the other models' predictions. Instead of a fixed average or vote, it **learns** how much to trust each one.

Why care: stacking often wins competitions, and "why out-of-fold predictions?" is a classic leakage question.

**The structure.**
1. **Base models**: a few models that make different kinds of mistakes, for example logistic regression, a random forest and gradient boosting.
2. Each base model outputs a prediction for every row. Those predictions become new columns.
3. The **meta-model**, usually simple (such as logistic regression), trains on those columns to predict the label.

**The trap.** If you train the base models on the training rows and then predict those **same** rows, the predictions are too good. A random forest can nearly memorise its training data: it gives 0.99 to every fraud row it has seen. The meta-model concludes "trust the forest completely". On new data the forest is far less sure, and the stack is worse than the forest alone. This is leakage: the label sneaked into the meta-model's inputs.

**The fix: out-of-fold predictions.** Use k-fold cross-validation:
- For each fold, train every base model on the **other** folds and predict the held-out fold.
- After k rounds, every row has a prediction from models that **never saw it**.
- Train the meta-model on these honest columns.

**Predicting new data.** Retrain each base model on all the training data, let each predict the new row, and feed those predictions to the meta-model.

```python
from sklearn.ensemble import StackingClassifier
stack = StackingClassifier(
    estimators=[("lr", lr), ("rf", forest), ("gb", boosting)],
    final_estimator=LogisticRegression(), cv=5)  # cv=5: out-of-fold predictions
```

**Blending** is the shortcut: hold out one slice of the training data (say 20%), train the base models on the rest, and train the meta-model on their predictions for the held-out slice. It is simpler and faster, but the meta-model learns from less data.

**Trade-off.** Gains are usually small, and you now train, store and serve many models, so production teams use stacking only when the extra accuracy is worth it.

> "Stacking trains a meta-model on base models' predictions to learn how to combine them. Its inputs must be out-of-fold predictions, made by models that never saw the row, or it learns to trust overfit models. Blending uses one held-out set instead."
