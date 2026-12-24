**Problem.** Some prices are missing. Fill each gap with the **median** of the known prices. The median is the middle value once the values are in order.

| item | price | after filling |
|---|---|---|
| pen | 10 | 10 |
| mug | missing | **30** |
| bag | 40 | 40 |
| cap | 20 | 20 |
| lamp | missing | **30** |
| desk | 300 | 300 |

```python
import pandas as pd

def fill_missing_prices(df):
    median = df["price"].median()
    filled = df["price"].fillna(median)
    return df.assign(price=filled)

df = pd.DataFrame({
    "item": ["pen", "mug", "bag", "cap", "lamp", "desk"],
    "price": [10, None, 40, 20, None, 300],
})
print(fill_missing_prices(df)["price"].tolist())
# [10.0, 30.0, 40.0, 20.0, 30.0, 300.0]
```

**The idea.** pandas is a Python library for tables, and a **DataFrame** (`df`) is one table. pandas shows a missing number as `NaN`, "not a number".

`median()` skips the gaps by itself. The known prices in order are 10, 20, 40, 300. With an even count, the median is halfway between the two middle ones: (20 + 40) / 2 = 30. `fillna` puts that number into every gap, and `assign` returns a new table, so the original is unchanged.

Filling gaps with an estimated value is called **imputation**.

**Trap: using the mean without looking.** The mean (ordinary average) is 370 / 4 = 92.5, because one 300 desk pulls it up. For prices, where a few values are often extreme, the median is usually the safer choice.

**Before you fill,** ask why the values are missing. The filled prices are guesses, and they make the prices look less spread out than they really are.

**Listed in public interview-prep sources:** data scientist, data analyst roles. Sources: [interviewquery.com](https://www.interviewquery.com/blog-data-engineer-python-questions), [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2025/07/python-interview-questions-for-data-analyst/), [interviewbit.com](https://www.interviewbit.com/python-interview-questions-for-data-analyst/).

> "I compute the median of the known prices, which pandas does while skipping the gaps, and fill the gaps with fillna. I prefer the median to the mean because a few extreme prices barely move it."
