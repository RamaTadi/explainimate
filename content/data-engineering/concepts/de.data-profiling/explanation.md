**Data profiling** means measuring what a column actually contains, before you trust it or clean it.

Why care: you cannot fix defects you have not found. Profiling turns "the data looks fine" into numbers. "What is data profiling?" is a common fresher question.

**The numbers in a profile.** For each column, compute a few simple statistics:

- **Row count**: did roughly the expected amount arrive?
- **Null %**: the share of missing values.
- **Distinct count**: how many different values appear.
- **Min and max**: the smallest and largest number.
- **Top values**: the most common values and how often each appears.

**The example.** Ten orders with a `country` and an `amount`.

```python
import pandas as pd
df = pd.DataFrame({
    "country": ["IN", "IN", "US", None, "IN", "in", "UK", "US", "IN", None],
    "amount": [120, 45, 300, 80, 60, 75, -5, 980, 150, 30],
})
col = df["country"]
print(len(col), col.isna().mean())          # 10 0.2
print(col.nunique())                        # 4
print(col.value_counts().head(2))           # IN 4, US 2
print(df["amount"].min(), df["amount"].max())   # -5 980
```

**Each number exposes a defect.**

- Null % is 20%: two orders have no country.
- The distinct count is 4, but only three countries were expected. Listing the values shows `in` beside `IN`: the same country written two ways.
- The minimum amount is -5. An order cannot cost less than zero, so something upstream is wrong.

None of these show up by scrolling a few rows. The profile finds them in seconds, even on millions of rows.

**Using it in a pipeline.** Profile every load and compare with past loads. If the null % of `country` is usually 2% and jumps to 40% overnight, the source probably broke. Stop or alert before the bad data spreads. Good findings become **automatic checks**, such as "country is never null" and "amount is above 0".

> Data profiling is measuring a dataset before trusting it: row count, null %, distinct count, min/max and top values per column. Each exposes a defect, and comparing each load's profile with history catches broken sources early.
