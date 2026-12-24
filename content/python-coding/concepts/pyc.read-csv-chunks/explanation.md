**Problem.** `sales.csv` is too big to load into memory in one go. Compute the average order amount over the whole file. (A **CSV** file is plain text with values separated by commas.)

| order_id | amount |
|---|---|
| 1 | 40 |
| 2 | 20 |
| 3 | 30 |
| 4 | 50 |
| 5 | 10 |
| 6 | 30 |
| 7 | 100 |

Expected average: `40.0`.

```python
import pandas as pd

total, count = 0, 0
for chunk in pd.read_csv("sales.csv", chunksize=3):
    total += chunk["amount"].sum()
    count += len(chunk)

print(total / count)   # 40.0
```

**The idea.** With `chunksize=3`, `read_csv` does not return one big table. It hands out small tables, called **chunks**, of up to three rows each. In real work you would use something like 100,000 rows.

From each chunk we keep only two numbers: the sum and the number of rows. Then the next chunk takes its place, so memory use depends on the chunk size, not on the file size. After the last chunk, the full sum divided by the full count is the average.

`len(chunk)` counts rows. If amounts can be missing, use `chunk["amount"].count()`, which counts only amounts that are present.

**Trap: averaging the averages.** The chunk averages are 30, 30 and 100, and their average is 53.3. That is wrong: the last chunk has one row but gets as much weight as a chunk with three. Sums and counts can be added up across chunks. Averages cannot.

**Easy win first.** `usecols=["amount"]` makes pandas load only the column you need. Sometimes the file then fits in memory without chunks.

**Listed in public interview-prep sources:** data engineer roles. Sources: [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2025/07/python-interview-questions-for-data-analyst/), [dataquest.io](https://www.dataquest.io/blog/python-interview-questions/).

> "I read with chunksize, keep a running sum and row count, and divide at the end. I never average the chunk averages, because the chunks can have different sizes."
