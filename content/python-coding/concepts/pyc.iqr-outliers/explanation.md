**Problem.** An **outlier** is a value far away from the rest. Drop the rows whose `amount` is an outlier by the IQR rule.

| order_id | amount | keep? |
|---|---|---|
| 101 | 50 | yes |
| 102 | 20 | yes |
| 103 | 200 | **no** |
| 104 | 60 | yes |
| 105 | 40 | yes |

```python
import pandas as pd

def drop_outliers(df, col):
    q1 = df[col].quantile(0.25)
    q3 = df[col].quantile(0.75)
    iqr = q3 - q1
    low = q1 - 1.5 * iqr
    high = q3 + 1.5 * iqr
    return df[df[col].between(low, high)]

df = pd.DataFrame({"order_id": [101, 102, 103, 104, 105],
                   "amount": [50, 20, 200, 60, 40]})
print(drop_outliers(df, "amount"))   # orders 101, 102, 104, 105
```

**The idea.** Line the values up from small to large. **Q1**, the first quartile, is the value a quarter of the way along, and **Q3** is three quarters of the way along. Here they are 40 and 60. The **IQR** (interquartile range) is Q3 − Q1 = 20: how wide the middle half of the data is.

Allow 1.5 IQRs of room on each side. That gives two fences, 40 − 30 = 10 and 60 + 30 = 90. `between` marks each row True or False (a value exactly on a fence counts as inside), and `df[...]` keeps the True rows.

**Why not use the average?** The 200 drags the average and the spread around it upwards, so it helps to hide itself. The quartiles depend on the middle of the data and hardly notice it.

**Trap: missing values.** `between` gives False for a missing amount, so those rows vanish too, without a warning. To keep them, add `| df[col].isna()` to the condition, with brackets around each part.

**Listed in public interview-prep sources:** data scientist, data analyst roles. Sources: [dataquest.io](https://www.dataquest.io/blog/python-interview-questions/), [interviewbit.com](https://www.interviewbit.com/python-interview-questions-for-data-analyst/).

> "I take the first and third quartiles, get the IQR, and keep rows between Q1 minus 1.5 IQR and Q3 plus 1.5 IQR. Before dropping anything I check whether the outliers are errors or real large values."
