Ridge, Lasso and Elastic Net are linear regression plus a penalty on the weights. Ridge uses L2, Lasso uses L1, and Elastic Net mixes both. The clearest way to compare them is to turn the penalty up and watch every weight.

Why care: "Lasso vs Ridge?" is a staple question, and "when would you use Elastic Net?" is the follow-up that separates memorizing from understanding.

**Coefficient paths.** Fit the model at many penalty strengths `λ`, from tiny to large, and plot each weight against `λ`. Take four house features: size, rooms, age and a weak one. Size and rooms carry almost the same information.

- **Ridge**: every weight shrinks **smoothly** toward zero, but none ever reaches it. Size and rooms share the credit about equally. All features stay in the model.
- **Lasso**: weights hit **exactly zero** one after another: here rooms, then the weak feature, then age, then size. The model gets smaller as `λ` grows, so Lasso does **feature selection**. But with near-identical features it keeps **one** and drops the other, and which one survives can flip with a small change in the data.
- **Elastic Net**: it still drops the weak feature and age to zero, but its L2 part makes size and rooms **share** the weight and leave together.

**In practice.**

```python
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import ElasticNetCV

model = make_pipeline(StandardScaler(), ElasticNetCV(l1_ratio=[0.2, 0.5, 0.8, 1.0], cv=5))
```

- **Standardize first**: rescale each feature to the same spread. Otherwise a feature measured in large units gets a small weight and escapes the penalty.
- **Pick `λ` by cross-validation**: train on parts of the data, test on the rest, keep the strength that predicts best. For Elastic Net, also pick the L1/L2 mix.

**Which one?**
- **Ridge**: many features each help a little, or features are correlated and you want to keep them all.
- **Lasso**: you expect only a few features to matter, or want a small model.
- **Elastic Net**: you want a sparse model but have groups of correlated features, or more features than rows.

> Ridge shrinks all coefficients smoothly and keeps every feature. Lasso sets some exactly to zero, selecting features, but picks one of a correlated group arbitrarily. Elastic Net mixes both, dropping weak features while keeping correlated ones together. Tune λ by cross-validation.
