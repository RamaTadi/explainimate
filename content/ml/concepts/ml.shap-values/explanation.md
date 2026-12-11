**SHAP values** explain a single prediction. They start from the model's average prediction and show how much each feature of this one input pushed the answer up or down. SHAP stands for SHapley Additive exPlanations.

Why care: global feature importance says what a model relies on overall. A loan applicant, a fraud analyst or a regulator asks a different question: why did the model say **this** about **this** case?

**The waterfall.** A house-price model predicts 315 (thousand) for one house. The illustrative numbers below come from a small model and a four-house background dataset.

```text
average prediction (base value)   229.5
size = 150 m²                     +67.5
central location                  +38.0
age = 45 years                    −20.0
this prediction                   315.0
```

The contributions are **additive**: base value plus all SHAP values equals the prediction, exactly. A feature with a positive value pushed the price up; a negative one pushed it down.

**Where the numbers come from: Shapley values.** Treat the features as players sharing a prize: the gap between this prediction and the average. The fair share of each player is its **Shapley value**, an idea from game theory.

The difficulty is that features interact. Here, size is worth more in a central location. Add size to the model first and it moves the prediction by +63. Add it after location is already known and it moves it by +72. Which is size's "real" contribution?

The Shapley value refuses to choose. It averages the feature's contribution over **every possible order** of adding the features. For size that average is +67.5. A feature that is not yet "added" is filled in with values from the background data.

**Useful properties.**
- The contributions always sum exactly to prediction minus average.
- A feature the model never uses gets 0.
- Averaging the size of each feature's SHAP values over many rows gives a global importance ranking.

**Caveats.** SHAP explains the **model**, not the world: a big value means the model relied on the feature, not that the feature causes the outcome. Strongly correlated features can share or swap credit. Exact computation grows exponentially with the number of features, so libraries approximate, with a fast exact method for tree models.

> "SHAP explains one prediction as the average prediction plus a signed contribution per feature, and they add up exactly. Each contribution is a Shapley value: the feature's marginal effect averaged over all orders of adding features, which splits interactions fairly."
