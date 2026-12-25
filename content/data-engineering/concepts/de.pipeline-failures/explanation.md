A pipeline run can go wrong in a few predictable ways. The worst failures are **silent**: the job reports success, but the data it produced is wrong.

Why care: "What can go wrong in a pipeline, and how do you handle it?" is asked in almost every data engineering interview. Interviewers listen for how you *detect* a problem, not just how you fix it.

Picture a nightly job that loads yesterday's orders file into a `daily_sales` table at 02:00.

**1. Late data.** The upstream system is slow, so at 02:00 the file holds only half the day's orders. The job runs, loads half, and the dashboard shows a total that is too low. No error is raised.
*Remedy:* check the input is complete before starting, for example wait for a "done" marker file or an expected row count. When late rows do arrive, rerun that day.

**2. Bad data.** One row has `"abc"` in the amount column, or no order id. The job either crashes, or quietly loads garbage.
*Remedy:* validate each row. Send failing rows to a **quarantine table** (a side table for rejected rows) and alert someone. Stop the whole load if too many rows are bad.

```python
good, bad = [], []
for row in rows:
    if row["order_id"] is None or not isinstance(row["amount"], (int, float)):
        bad.append(row)          # send to quarantine
    else:
        good.append(row)
if len(bad) > 0.01 * len(rows):
    raise ValueError(f"{len(bad)} bad rows: stopping the load")
```

**3. Partial writes.** The job crashes after writing 3 of 6 rows. Readers now see half a table. Rerunning it blindly may add the first 3 rows a second time.
*Remedy:* make the write **all-or-nothing** (write somewhere hidden, then switch over in one step) and make reruns safe, so running twice gives the same result. Later lessons cover both.

**4. Short-lived infrastructure errors.** A network blip, a timeout, or a lost machine. These often succeed on a second try.
*Remedy:* retry a few times with growing waits (the next lesson).

**The rule behind all four: fail loudly.** Alert on every failed run, and also check the output: row counts, totals and how fresh the data is. A crash at 02:00 that pages someone is better than a wrong number nobody notices for a week.

> The main failure modes are late input, bad rows, partial writes and transient errors. I check inputs before running, quarantine bad rows, write all-or-nothing, make reruns safe, retry transient errors, and alert on anything unexpected.
