A **model** is a formula with some adjustable numbers in it. Those numbers are its **parameters**. "Learning" means finding parameter values that make the formula's answers match the examples well.

Why care: "what does it mean for a model to learn?" is a standard first question, and the honest answer is less magical than it sounds.

**The smallest model.** Predict a house's price from its size with a straight line:

price = w × size + b

`w` (the slope) says how much the price rises per unit of size; `b` (the intercept) is the starting price. These two numbers are the parameters, like two knobs. The formula stays fixed; only the knobs turn.

**Learning is turning the knobs.** Take five houses (size in 100 m², price in thousands). For any knob setting you can measure how far the line misses each house:

| w, b | average miss |
|---|---|
| 0, 260 (flat line) | 68 |
| 30, 120 | 50 |
| 50, 100 | 10 |
| 55, 95 | 4 |

A training algorithm searches for the setting with the smallest error automatically:

```python
import numpy as np
size  = np.array([1, 2, 3, 4, 5])
price = np.array([150, 200, 270, 310, 370])
w, b = np.polyfit(size, price, 1)   # fit a straight line
print(round(w), round(b))           # 55 95
print(w * 3.5 + b)                  # 287.5  (prediction for a new house)
```

After training, the learned parameters **are** the model's knowledge. Predicting is just plugging a new size into the formula: 55 × 3.5 + 95 = 287.5.

**Bigger models, same idea.** A neural network is a much bigger formula with millions of parameters, but learning still means: adjust the parameters so the predictions match the training examples better. The number that measures "how wrong" is called a **loss**, and the usual way to reduce it step by step is gradient descent.

Do not confuse parameters with **hyperparameters**: parameters are learned from the data during training; hyperparameters, such as how long to train, are choices you make before training starts.

> A model is a formula with adjustable numbers called parameters, such as slope and intercept. Learning means finding the parameter values that minimise the error on the training examples; the learned parameters are then used to predict new cases.
