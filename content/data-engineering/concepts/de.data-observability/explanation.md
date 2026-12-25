**Monitoring** means regularly measuring signals about a pipeline and its data and checking them against rules. **Alerting** means telling a person when a rule breaks. **Observability** means collecting enough signals that you can see not only *that* something is wrong, but *why*.

Why care: the worst data incidents raise no error. A job "succeeds", loads a fifth of the usual rows, and a dashboard shows wrong revenue for days. "How do you monitor pipelines?" is a common interview question.

**The signals worth watching.**
- **Job status**: did each run succeed, fail or retry?
- **Freshness**: how old is the newest data in the table?
- **Volume**: how many rows did this load bring?
- **Schema**: did columns appear, disappear or change type?
- **Distribution**: do the values look normal, for example the share of nulls or the split by region?

**The smallest example.** Compare today's row count with recent history:

```sql
SELECT COUNT(*) FROM orders WHERE order_date = '2026-12-18';
-- usual: about 10,000      today: 2,000
```

The job succeeded and the data is fresh, so status and freshness checks stay green. Only the volume check fires: "orders loaded 2,000 rows, 80% below the average of the last 6 days" (illustrative numbers).

**From alert to cause.** Observability is what turns that alert into an answer. Splitting today's rows by region shows the US count is normal while the EU count is zero: the EU source stopped sending. You found the cause by looking at a signal, not by rereading code.

**Good alerts.**
1. Compare against history (a normal range), not a fixed guess.
2. Send each alert to the team that owns the table, with the number, the expected range and a link to the run.
3. Alert only on what someone must act on; a channel full of noise gets ignored.

> I monitor job status, freshness, volume, schema and value distributions per table, with alerts based on each table's normal range, routed to its owner. Observability means those signals let me find why something broke, not just that it did.
