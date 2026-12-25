A **data lakehouse** keeps all data as files in a cheap data lake, but adds a layer on top that makes those files behave like warehouse tables. One copy of the data then serves both dashboards and data science.

Why care: "What is a lakehouse and what problem does it solve?" is now a common question, usually followed by "lake vs warehouse vs lakehouse?".

**The problem: two systems.** Many companies ran a lake *and* a warehouse. Raw files landed in the lake; a pipeline copied the cleaned part into the warehouse for BI (business intelligence) dashboards. That means two copies of the data, a warehouse copy that is hours behind, and two systems to secure and pay for.

Why not just query the lake? A plain folder of files is unsafe as a table:
- **No transactions**: a reader can see a job's files while it is still writing them.
- **No safe updates or deletes**: changing rows means rewriting files by hand.
- **No schema checks**: any file with any columns can land in the folder.

**The fix: a table layer.** A lakehouse keeps the data as open files, usually Parquet, in object storage. On top it adds:
- a **table format**: a small log, stored next to the files, that records exactly which files make up each version of a table. A change becomes visible only when its log entry is written, all at once.
- a **catalog**: the list of tables and where each one lives.

Through this layer, engines can treat the folder as a real table:

```sql
UPDATE orders SET status = 'refunded' WHERE id = 90412;
SELECT city, SUM(amount) FROM orders GROUP BY city;
```

A SQL engine for dashboards, a Spark job and a machine learning notebook all read the **same files**. No copy to a separate warehouse is needed.

**Lake vs warehouse vs lakehouse.** A lake is cheap and flexible but unreliable as tables. A warehouse is reliable and fast but keeps its own copy. A lakehouse aims for both: cheap open storage with warehouse-style reliability.

**Not free.** You still manage the files (many tiny files slow queries down) and tune the engines, and a mature warehouse can still be simpler for pure reporting.

> A lakehouse stores one copy of the data as open files in object storage and adds a table format and catalog on top, giving warehouse features such as safe commits, schema checks and updates. BI, Spark and ML all read the same data.
