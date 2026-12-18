**Late-arriving data** is a record that shows up after the day it belongs to has already been processed. A sale made on Monday reaches the warehouse on Wednesday, because a phone was offline or a partner sent its file late.

Why care: if the pipeline only ever builds "today's" numbers, Monday's total stays wrong forever, and nobody gets an error.

**Two times on every record.**
- **Event time**: when the thing happened (the sale, on Monday).
- **Arrival time**: when the pipeline received it (Wednesday).

Reports group by event time. The incremental load, which uses a **high-water mark** on arrival time, finds the late row without trouble: it arrived after the last run. The problem is which total it belongs to.

**The example** (illustrative numbers). Monday's total is 100. On Wednesday a 30 sale arrives whose event date is Monday. A job that only rebuilds Wednesday's total ignores it, so Monday still says 100 instead of 130.

**The fix: a lookback window.** Every run rebuilds the last few event days, not just one, from all the rows those days now have:

```sql
-- :run_date is the day this run is for; rebuild 3 event days
DELETE FROM daily_sales WHERE event_date >= :run_date - 2;
INSERT INTO daily_sales
SELECT event_date, SUM(amount) FROM events
WHERE event_date >= :run_date - 2
GROUP BY event_date;
-- Wednesday's run rewrites Mon, Tue and Wed: Monday becomes 130
```

Because each run **overwrites** those days rather than adding to them, rebuilding a day again is harmless.

**Choosing the window.** Look at how late data really arrives: if 99% of records arrive within two days, a three-day window catches nearly everything. A wider window catches more but costs more compute every run. A variant rebuilds exactly the event days that the new rows touch.

**Rows later than the window** still need a plan: a periodic wider rerun (for example, the whole month every Sunday), or set them aside, count them and alert someone.

> Late-arriving data belongs to an event date that was already processed. Group by event time, and on each run rebuild a lookback window of recent days, overwriting them, so late rows correct old totals. Size the window from observed lateness and plan for rows later than it.
