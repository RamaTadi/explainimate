A **metric** is a number the business tracks, such as revenue or active users. A **semantic layer** stores each metric's definition **once**, and every dashboard asks it for the metric by name instead of writing its own SQL.

Why care: "Why do two dashboards show different revenue?" is one of the most common real problems in analytics, and the semantic layer is the standard answer.

**How numbers drift apart.** Four orders: 100 completed, 50 refunded, 30 completed, 20 cancelled. The sales dashboard writes:

```sql
select sum(amount) from orders;                            -- 200
```

The finance dashboard writes:

```sql
select sum(amount) from orders where status = 'completed'; -- 130
```

Both are called "revenue". Nobody made a typo: the definition was simply **copied into each tool**, and the copies differ. Meetings now start with arguing about whose number is right.

**One definition, stored as code.** The semantic layer holds the metric like this:

```text
metric: revenue
  measure:    sum(amount)
  filter:     status = 'completed'
  dimensions: [day, country]
```

It says what to calculate, which rows count, and which **dimensions** (the columns you may group by) are allowed. A dashboard asks for "revenue by country"; the layer **generates the SQL**, with the filter included, and returns 130 for the month. Every tool that asks gets the same answer.

**Why it helps beyond one number.**
- **Change once.** If finance decides refunded orders count after all, one definition changes, and every dashboard follows.
- **Reviewed like code.** The definitions live in version control, so changes are reviewed and their history is kept.
- **Self-service.** Analysts combine metrics and dimensions without knowing which tables to join.

**Where it sits.** Below it are the warehouse marts; above it are dashboards, notebooks and other tools. It adds no new data, only shared meaning.

**The cost:** another layer to maintain, and someone must own and agree each definition. Without that ownership, you just move the argument.

> A semantic layer defines each metric once (calculation, filters, allowed dimensions) and generates the SQL for every tool that asks, so all dashboards report the same number and a definition changes in one place.
