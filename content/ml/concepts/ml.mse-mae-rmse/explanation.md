**MAE, MSE and RMSE** are three ways to turn a regression model's errors into one number. All three start from the **error** of each example: the actual value minus the predicted value.

Why care: they disagree when a few predictions miss badly, and "which is more sensitive to outliers?" is a standard interview question.

**Example.** A model predicts delivery times. Its errors on five orders, in minutes, are 1, −2, 1, −1 and 1.

```python
import numpy as np
err = np.array([1, -2, 1, -1, 1])
print(np.abs(err).mean())           # 1.2   MAE
print((err ** 2).mean())            # 1.6   MSE
print(np.sqrt((err ** 2).mean()))   # 1.26  RMSE (rounded)
```

- **MAE** (mean absolute error): drop the signs, average the sizes. 1.2 minutes: a typical miss.
- **MSE** (mean squared error): square each error, then average. 1.6, measured in *minutes squared*, a unit nobody can picture.
- **RMSE** (root mean squared error): the square root of MSE. 1.26 minutes, back in the original unit.

**One bad miss.** Now the last order arrives 10 minutes late instead of 1:

```python
err = np.array([1, -2, 1, -1, 10])
# MAE 3.0 (2.5x)   MSE 21.4 (13x)   RMSE 4.63 (3.7x)
```

MAE grows in proportion to the miss. MSE squares it: that one order now supplies 100 of the 107 squared minutes, 93% of the total. **Squaring makes big errors count far more than small ones.** That is why MSE and RMSE are called sensitive to outliers, the rare values far from the rest.

**Reading and choosing them.**
- **RMSE is never smaller than MAE.** They are equal only when every error has the same size, so a big gap means a few large misses.
- Choose by cost. If every extra minute costs the same, use MAE. If one 10-minute miss is much worse than ten 1-minute misses (a missed flight), use RMSE.
- MSE is the usual *training* loss because it changes smoothly; MAE and RMSE are easier to report.
- None has a fixed "good" value. An RMSE of 4.6 minutes is great for a cross-country parcel and poor for a coffee order, so compare against a simple baseline.

> MAE averages absolute errors and reads as a typical miss. MSE averages squared errors, so big misses dominate; RMSE is its square root, in the target's units. RMSE is at least MAE, and a big gap signals a few large errors.
