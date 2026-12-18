There are three common ways to **capture changes** from a source database. They differ in what they see and what they cost the source.

Why care: "Log-based vs query-based CDC?" is a standard follow-up to "What is CDC?", and the answer hinges on one test case: **a deleted row**.

**1. Timestamp polling (query-based).** Every few minutes, ask for rows changed since the last run:

```sql
SELECT * FROM customers WHERE updated_at > :last_run;
-- returns Ben (moved to Paris); Chen, who was deleted, is simply not there
```

It is simple. But a **deleted row no longer exists**, so no query can find it. It also sees only the latest state: if Ben moved twice between polls, one move is lost. And it trusts every program to update `updated_at` on every change.

**2. Triggers.** A **trigger** is code the database runs automatically on every insert, update or delete. Here it copies each change into a separate change table, which the pipeline reads. It catches deletes and every change. The cost: each write the application makes now does a second write in the same transaction, so the production database gets slower.

**3. Log-based.** Every database already keeps a **transaction log**: an append-only record of every committed change, written before the change is applied, so the database can recover after a crash and feed its replicas. (PostgreSQL calls it the write-ahead log; MySQL, the binlog.) A CDC reader tails this log. It sees every insert, update and delete, **in commit order**, and adds almost no load, because the database writes the log anyway. The cost: setup, such as permissions and configuration on the source, and a CDC tool to run and monitor.

| method | sees deletes | load on source | setup |
|---|---|---|---|
| timestamp polling | no | repeated queries | easy |
| triggers | yes | extra write per change | medium |
| log-based | yes, in order | low | log access needed |

**Judgment.** Log-based is the usual choice for production databases. Polling is fine when rows are never deleted and only the latest state matters.

> Timestamp polling queries rows with a newer updated_at; it is simple but misses deletes and in-between changes. Triggers copy each change to a table; complete but slow every write. Log-based CDC tails the transaction log: every change, in order, with little source load.
