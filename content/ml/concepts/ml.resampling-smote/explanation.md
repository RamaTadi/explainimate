When one class is rare, you can rebalance the **training data** itself: copy rare rows, drop common rows, or invent new rare rows. **SMOTE** is the best-known way to invent them.

Why care: "what is SMOTE?" and "class weights or resampling?" are standard follow-ups to any imbalanced-data question.

Picture a training set with 28 normal transactions and 5 fraud ones, each a point described by two features.

**Random oversampling** copies rare rows until the classes are closer in size: each fraud point appears 5 times, so it is 28 normal to 25 fraud. Nothing new is learned, though. The model sees the same 5 points again and again, so it can **memorise** them and draw a tight boundary around exactly those spots: overfitting.

**Random undersampling** drops common rows instead: keep 5 of the 28 normal points. Balanced and fast to train, but you **throw away information**, and the model becomes noisier.

**SMOTE** (synthetic minority oversampling technique) makes new rare rows that are similar but not identical:
1. Pick a rare point.
2. Find its k nearest rare neighbours (k is often 5; 2 in the lesson).
3. Pick one neighbour and place a new point at a random spot **on the line between them**: new = point + r × (neighbour − point), with r a random number between 0 and 1.
4. Repeat until you have enough.

The new points fill in the region between real fraud cases, so the model learns a broader fraud area instead of 5 dots.

```python
from imblearn.over_sampling import SMOTE  # imbalanced-learn library
X_res, y_res = SMOTE(k_neighbors=5).fit_resample(X_train, y_train)
```

**Rules that matter.**
- Resample **only the training data**, after splitting. Inside cross-validation, resample within each round's training part. Otherwise synthetic copies of validation rows leak into training and scores look too good.
- SMOTE assumes the space between two rare points is also rare-class territory. If the classes overlap, it can place fraud points among normal ones.

**Class weights instead.** Weighting rare rows more in the loss usually has a similar effect with no new rows, no extra training time and nothing to leak. Try weights first; reach for SMOTE when the model still under-learns the rare class.

> "Oversampling copies rare rows and risks overfitting; undersampling drops common rows and loses information; SMOTE interpolates new rare points between nearest rare neighbours. Resample only training data, and consider class weights first."
