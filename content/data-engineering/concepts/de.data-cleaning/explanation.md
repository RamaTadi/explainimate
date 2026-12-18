**Data cleaning** means fixing the defects in raw data before anyone uses it. Almost every defect is one of four kinds: **duplicates, wrong types, nulls and outliers**.

Why care: dirty data gives wrong answers silently. A duplicated order doubles revenue, and nobody sees an error. "How do you handle missing values and duplicates?" is a standard fresher question.

**Measure first.** Before fixing anything, count rows, nulls per column, duplicate rows and the smallest and largest numbers. This quick measuring is called **profiling** (the next lesson). It tells you what to fix.

**The example.** Six raw order rows. One is an exact repeat, `amount` is text like `"$25"`, two rows have no `city`, one has no `customer`, and one amount is `99999` when orders are usually 10 to 60.

```python
import pandas as pd
df = pd.DataFrame({
    "id": [1, 2, 2, 3, 4, 5],
    "customer": ["c1", "c2", "c2", None, "c3", "c4"],
    "amount": ["40", "$25", "$25", "10", "99999", "60"],
    "city": ["Pune", None, None, "Delhi", "Delhi", "Pune"],
})
df = df.drop_duplicates()                       # 6 rows -> 5
df["amount"] = pd.to_numeric(df["amount"].str.lstrip("$"))
df["city"] = df["city"].fillna("unknown")
bad = df["customer"].isna() | (df["amount"] > 10_000)
quarantine, clean = df[bad], df[~bad]
print(len(clean), len(quarantine))              # 3 2
```

**One rule per defect.**

- **Duplicates**: remove exact repeats, or keep one row per key, so nothing is counted twice.
- **Types**: cast text to the real type (`"$25"` becomes the number 25). A value that cannot be cast is rejected, never turned into a silent 0.
- **Nulls** (missing values): decide per column. An optional column gets a clear default such as `'unknown'`. A required one, like the customer, cannot be guessed, so the row is rejected.
- **Outliers** (values far outside the normal range): flag them and ask the source. 99,999 might be a typo or a real large order. Never delete or average it quietly.

Rejected rows go to a **quarantine** table (a side table of rejected rows, each with a reason), so they can be fixed and reloaded. Then check the counts add up: 6 in = 3 clean + 2 quarantined + 1 duplicate removed.

> I profile first, then remove duplicates, cast types, give each column a null rule (default for optional, reject for required) and flag outliers. Rejects go to a quarantine table with a reason, and I check that row counts reconcile.
