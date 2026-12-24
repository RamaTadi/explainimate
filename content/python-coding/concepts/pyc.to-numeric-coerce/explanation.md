**Problem.** A `price` column mixes numbers, text and a missing entry. Turn it into numbers. Entries that cannot be converted become `NaN`, the marker for a missing number.

| raw | expected |
|---|---|
| `120` | 120.0 |
| `"85.5"` | 85.5 |
| `"N/A"` | NaN |
| `"1,200"` | 1200.0 |
| `" 40 "` | 40.0 |
| *missing* | NaN |

```python
import pandas as pd

raw = pd.Series([120, "85.5", "N/A", "1,200", " 40 ", None])

clean = raw.astype(str).str.replace(",", "")
nums = pd.to_numeric(clean, errors="coerce")
bad = raw[nums.isna() & raw.notna()]

print(nums.tolist())   # [120.0, 85.5, nan, 1200.0, 40.0, nan]
print(bad.tolist())    # ['N/A']
```

**The idea.** `to_numeric` tries to turn every entry into a number. By default it stops with an error at the first one it cannot read. `errors="coerce"` tells it to write `NaN` there and carry on. Spaces around a number are no problem.

Line 1 first makes every entry text and removes the commas. `astype(str)` matters in a mixed column: `.str` methods work only on text and would turn the real number `120` into a missing value.

**Trap: good values lost without a warning.** `to_numeric` cannot read `"1,200"`. Without line 1 it becomes `NaN` just like `"N/A"`, and your total is 1,200 too low. So always look at what was lost: `bad` lists the entries that **had** a value before (`raw.notna()`) but have none now (`nums.isna()`).

**Ask about the format.** In some countries `1,5` means one and a half. There, removing the comma would give 15.

**Listed in public interview-prep sources:** data analyst roles. Sources: [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2025/07/python-interview-questions-for-data-analyst/), [interviewbit.com](https://www.interviewbit.com/python-interview-questions-for-data-analyst/).

> "I clean known patterns such as thousands commas, convert with to_numeric and errors="coerce", then list the entries that had a value before and are NaN now, so nothing is lost silently."
