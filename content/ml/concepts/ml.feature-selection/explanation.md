**Feature selection** means keeping only the useful columns and dropping the rest. Fewer features mean less overfitting (memorising noise), faster training and a model that is easier to explain.

Why care: interviewers ask for the three families and "feature selection vs dimensionality reduction?".

**Example.** Predicting house price from six standardized features (simulated data):

```text
feature     filter: |corr|   wrapper (forward)   embedded: L1 weight
size        0.86             kept (1st)           2.76
rooms       0.72             kept (2nd)           1.37
bedrooms    0.71             dropped              0
age         0.27             kept (3rd)          -0.87
distance    0.13 (dropped!)  kept (4th)          -0.63
house_id    0.01             dropped              0
```

**Filter methods** score each feature **on its own** against the target, for example by correlation (how strongly two columns move together), and keep those above a threshold, here 0.2. Fast and model-free. But judging one feature at a time has two blind spots. It keeps `bedrooms`, a near-copy of `rooms` that adds nothing new. And it drops `distance`, which looks weak alone but helps once size and rooms are known.

**Wrapper methods** use the model itself. **Forward selection** starts empty, tries adding each remaining feature, keeps the one that most improves the validation score (score on held-back data), and repeats until nothing helps. It catches duplicates and teamwork, but here it trained **20 models** to choose 4 features. With hundreds of features that gets slow, and the search can overfit the validation set.

**Embedded methods** select **during training**. L1 regularization, a penalty on the absolute size of the weights, pushes useless weights to **exactly zero**: here `bedrooms` and `house_id`. One training run, and it sees all features together. Tree models' feature importances are another embedded signal.

**Selection vs dimensionality reduction.** Selection keeps a subset of the **original** columns, so you can still say "size matters most". Dimensionality reduction, such as PCA, builds **new** columns that are blends of all the originals: it compresses well, but the new columns lose their plain meaning.

> "Filter scores features one at a time: fast, but misses duplicates and teamwork. Wrapper searches subsets with the model: accurate but expensive. Embedded selects during training, like L1 zeroing weights. Selection keeps original columns; PCA makes new mixed ones."
