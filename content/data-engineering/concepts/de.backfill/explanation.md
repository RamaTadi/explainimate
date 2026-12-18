A **backfill** means running a pipeline again for dates in the past. "Reprocessing" is the same idea: rebuild old output with today's code.

Why care: "How do you reprocess last month's data safely?" is one of the most common pipeline-design questions, and a careless backfill can quietly double a month of numbers.

**When you need one.**
- A bug fix: the daily sales job counted refunds as sales for all of November.
- A new column or rule that old rows should also have.
- A new table that needs history, not just data from today on.

**The smallest example.** The daily job already takes the day as a parameter and writes one **partition**, the folder or slice of the table that holds one day's rows:

```python
def run_day(day):
    total = transform(read_orders(day))       # only that day's input
    overwrite_partition("sales", day, total)  # replace that day only

for day in november_days:                     # the backfill
    run_day(day)
# 30 partitions rebuilt with the fixed code; December is untouched
```

**Why this is safe.** Each run reads only its own day and **overwrites** only its own partition. So the job is **idempotent**: running a day twice gives the same result as running it once. If the backfill crashes on day 17, you simply start it again. Days 1 to 16 are rebuilt identically, not doubled.

Had the job **appended** rows instead, every rerun day would count its sales twice.

**Habits that keep a backfill boring.**
1. Never use "today" inside the job; always use the day it is given.
2. Run one partition (or a small batch of them) at a time, so progress is visible and a failure costs one day, not a month.
3. Compare row counts and totals before and after, and spot-check a day by hand.
4. Make sure the live daily run is not writing the same partitions at the same moment.

> A backfill reruns a pipeline for past dates, for example after a bug fix. It is safe when the job is parameterised by date and overwrites only that date's partition, so it is idempotent: run day by day, rerun any failed day, and validate totals before and after.
