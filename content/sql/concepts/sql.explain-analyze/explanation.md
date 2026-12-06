When a query is slow, don't guess. Ask the database **how** it ran the query. That is what `EXPLAIN` is for.

**EXPLAIN** shows the **plan**: the steps the planner (the part of the database that decides how to run a query) chose, such as which table to scan, whether to use an index, and how to join. It does **not** run the query, so the numbers are **estimates**.

**EXPLAIN ANALYZE** actually **runs** the query and adds what really happened to every step: the **actual rows** and the **actual time**.

```sql
EXPLAIN ANALYZE
SELECT c.name, o.amount
FROM orders AS o
JOIN customers AS c
  ON c.id = o.customer_id
WHERE o.customer_id = 3;
```

Simplified output, with `orders` grown to a million rows:

```
Nested Loop  (rows=5) (actual time=95.3 ms rows=6)
  ->  Index Scan using customers_pkey on customers c  (rows=1) (actual rows=1)
  ->  Seq Scan on orders o  (rows=5) (actual time=95.1 ms rows=6)
        Filter: (customer_id = 3)
        Rows Removed by Filter: 999994
Execution Time: 95.4 ms
```

**How to read it.**

- It is a **tree**. Each line starting with `->` is a step whose rows feed the step above it. The most indented steps run first; read from the inside out.
- Each step shows **estimated** rows (from the planner) and **actual** rows (from the real run). A big gap between them means the planner was misinformed and may have chosen a bad plan.
- The time on a step **includes its children**. Find the step where the time **jumps**: that is the slow node.

**Here** the slow node is the `Seq Scan on orders` (a full table scan): 95 of the 95 ms. It read a million rows and threw away 999,994 of them to keep 6. "Rows Removed by Filter" that dwarfs the rows kept is the classic sign of a **missing index**. After `CREATE INDEX ON orders (customer_id);` the same step becomes an Index Scan and the query takes a fraction of a millisecond.

**Careful:** `EXPLAIN ANALYZE` really executes the statement. On an `UPDATE` or `DELETE` it changes data, so wrap it in a transaction you roll back (`BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;`).

**What interviewers want to hear:** you measure first, find the node where time and rows explode, compare estimated with actual rows, then fix that node and measure again.

> "EXPLAIN shows the chosen plan with estimates; EXPLAIN ANALYZE runs it and adds actual rows and time per node. I find the node where the time jumps, compare estimated vs actual rows, fix that node, and re-measure."
