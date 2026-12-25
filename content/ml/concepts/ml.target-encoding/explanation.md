A `city` column with 5,000 different cities is hard to encode. One-hot encoding would make 5,000 mostly-empty columns. **Target encoding** makes just one: replace each city with the **average label** for that city.

Why care: "how do you encode a category with thousands of values?" is a common mid-level question; the follow-up is "how can that leak?".

**Example.** Did the customer buy? (1 = yes, 0 = no). Eight training rows:

```text
city    bought   encoding (all rows)   out-of-fold
Paris   1,0,1,0  0.50                  0.50
Lima    1,1      1.00                  1.00
Rome    1        1.00  <- its own label 0.50
Oslo    0        0.00  <- its own label 0.75
```

Here the **target** is the label being predicted. Paris customers bought half the time, so Paris becomes 0.50.

**The leak.** Each row's own label goes into its own encoding. Rome has one row, so its encoding is just that row's label, 1.00. Oslo's is 0.00. The feature now **contains the answer** for rare cities, and the model happily learns "encoding 1.00 means bought". Training and validation scores look excellent. On new customers, whose labels were never in the average, the model does worse than it promised. This is **data leakage**.

**Fix 1: out-of-fold encoding.** Split the training rows into folds (groups), say A and B. Encode the rows in A using averages from B only, and the rows in B using averages from A. **No row ever sees its own label.** A city missing from the other fold gets that fold's overall buying rate (0.50 or 0.75 above).

**Fix 2: smoothing.** A city with one row gives a very noisy average. Blend it with the overall average, weighted by how many rows the city has:

```text
encoding = (n × city mean + m × overall mean) / (n + m)
Rome: n = 1, m = 2, overall 0.625 -> (1 × 1.00 + 2 × 0.625) / 3 = 0.75
```

Big cities keep their own average; rare ones are pulled toward the overall rate.

**As always:** compute the encodings from training data only, store them, and apply the stored values to test data and to new data in production.

> "Target encoding replaces a category with its average label, one column even for thousands of values. Computed naively, each row's label leaks into its own feature, worst for rare categories. Compute it out-of-fold, smooth rare categories toward the global mean, and fit on training data only."
