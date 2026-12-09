A model can be wrong in two different ways. **Bias** is being wrong in a consistent direction because the model's assumptions are too simple. **Variance** is being wrong in a different way each time because the model reacts too much to the particular training data it saw.

Why care: "explain the bias-variance tradeoff" is one of the most asked machine learning interview questions, and it tells you which fix to try.

**The dartboard picture.** Imagine training the same kind of model many times, each time on a new random sample of data, and asking each one to predict the same input. Each prediction is a dart; the bullseye is the true answer.
- **High bias**: the darts land close together but off centre. A straight line fitted to curved data misses the bend the same way every time.
- **High variance**: the darts are centred on average but scattered. A very bendy curve follows each sample's noise, so every sample gives a different curve.

**The tradeoff.** For squared error, the expected error on new data splits into three parts:

```
expected test error = bias² + variance + noise
```

Noise is the randomness in the data itself; no model can remove it. Making a model more complex removes wrong assumptions, so bias falls. But it also lets the model chase each sample's noise, so variance rises. The total is **U-shaped**: too simple is dominated by bias (underfitting), too complex by variance (overfitting). The best complexity sits at the bottom of the U.

**Diagnosing it from two numbers.**
- High bias: training error is high, and validation error is about the same.
- High variance: training error is low, and validation error is much higher.

**The fixes point in opposite directions.**
- Lower bias: a more flexible model, better features, less regularization.
- Lower variance: more training data, a simpler model, more regularization, or averaging many models (an ensemble).

Applying a variance fix to a bias problem wastes time. More data, for example, does nothing for a model that is too simple.

> "Bias is error from overly simple assumptions; variance is error from sensitivity to the training sample. More complexity lowers bias and raises variance, so test error is U-shaped. High training error means bias; a big train-validation gap means variance."
