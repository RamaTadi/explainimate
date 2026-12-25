**Feature scaling** puts features on similar ranges before training. House size runs from 50 to 250 square metres; room count runs from 1 to 5. Left alone, the big numbers dominate many models.

Why care: "normalization vs standardization?" and "which models need scaling?" are standard fresher questions.

**Two common scalers.**

```text
standardization:  z = (x - mean) / standard deviation   -> mean 0, spread 1
min-max:          m = (x - min) / (max - min)            -> range 0 to 1
size 50..250, mean 150, std 50:  size 200 -> z = 1.0, m = 0.75
```

- **Standardization** centres the feature at 0 and measures it in standard deviations (typical distance from the mean).
- **Min-max** squeezes the feature into 0 to 1. One extreme value becomes the max and squashes every other value together.
- A **log transform** (replacing x by log x) squeezes features with a long tail of huge values, such as income. It has its own lesson.

**Why it matters for gradient descent.** Training adjusts one weight per feature. The size weight multiplies numbers in the hundreds, so a tiny change to it swings the prediction a lot; the rooms weight barely moves anything. The loss map becomes a long, narrow valley. One learning rate (step size) is then too big for one weight and too small for the other, so descent **zigzags across the valley and crawls along it**. After scaling, the valley is round and descent heads almost straight to the bottom.

**Why it matters for distances.** Models such as k-nearest neighbours add up differences between points. Two houses 100 m² and 3 rooms apart are about 100 apart: the rooms barely count.

**Which models need it?**
- Need it: distance-based models (k-nearest neighbours, k-means), models trained by gradient descent (linear and logistic regression, neural networks), and any model with a penalty on weight size.
- Do not need it: **tree models**. A tree asks "size below 120?", and scaling only relabels that threshold.

**One rule.** Compute the mean, standard deviation, min and max from the **training data only**, then apply those stored numbers to test and new data.

> "Standardization gives mean 0 and spread 1; min-max maps to 0 to 1 and is sensitive to outliers. Scale for distance-based and gradient-trained models so no feature dominates and descent converges fast; trees don't need it. Fit the scaler on training data only."
