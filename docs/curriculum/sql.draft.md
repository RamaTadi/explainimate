# SQL curriculum draft (prefix `sql`)

Existing content: `content/sql/` has only `domain.json`; no concepts exist, so every "maps to existing" cell is `—`. Reference engine: PostgreSQL, MySQL differences only where a fresher is asked. Questions: `sql.q.<slug>`.

## Audience & scope
- Serves a complete beginner (never saw a database) up to a 4-8 yr engineer/analyst/data engineer facing SQL, backend and warehouse-modelling interviews.
- Fresher block (M1-M10) is the classic "difference between X and Y" territory: WHERE vs HAVING, joins, keys, DELETE/TRUNCATE/DROP, normalization, NULL.
- Owner of warehouse-modelling concepts that overlap data engineering: OLTP vs OLAP, fact vs dimension, star vs snowflake, grain, SCD, denormalization. `de.` should link to these, not duplicate them.
- Cross-domain: ACID, isolation, MVCC, WAL are owned here as the SQL-facing lesson per CONCEPT_PRIORITIES section 2; `cs.` owns the OS/theory versions (link, don't duplicate). Columnar storage is owned by `de.`; only a one-line pointer here.
- Excluded: vendor syntax catalogues, stored-procedure/trigger/cursor programming, 4NF/5NF, optimizer hints, NoSQL comparisons, admin/ops (backup tooling, user management), version trivia.

## Learning path
- M1 What a database is: tables, rows, columns, SQL, data types.
- M2 Reading data: SELECT, WHERE, ORDER BY, LIMIT, DISTINCT, LIKE, IN, BETWEEN.
- M3 NULL: three-valued logic and its traps.
- M4 Aggregation: COUNT/SUM/AVG, GROUP BY, HAVING, and the order a query runs in.
- M5 Joins: combining tables, every join type, self and anti joins.
- M6 Subqueries, CTEs and set operations.
- M7 Changing data and structure: INSERT/UPDATE/DELETE, DDL, TRUNCATE/DROP.
- M8 Keys and constraints.
- M9 Normalization and schema design.
- M10 Everyday functions: CASE, strings, dates, casting.
- M11 Window functions.
- M12 Query patterns: top-N per group, dedupe, gaps and islands, pagination, upsert.
- M13 Indexes.
- M14 How the database runs a query: planner, EXPLAIN, join algorithms.
- M15 Transactions and ACID.
- M16 Concurrency: isolation, locks, MVCC, deadlocks.
- M17 Reusable objects: views, procedures, triggers (short).
- M18 Warehouse modelling: OLTP vs OLAP, facts, dimensions, star/snowflake, SCD.
- M19 Scale: partitioning, replication, sharding, NoSQL contrast (short).

## Concepts

### M1 What a database is
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.what-is-a-database | What a database is and why not a spreadsheet | B | — | no | What is a database? (F); DBMS vs database? (F) | — |
| sql.tables-rows-columns | Tables, rows and columns | B | sql.what-is-a-database | yes | What is a table, a row, a column? (F); What is a record vs a field? (F) | — |
| sql.what-is-sql | What SQL is (declarative, and its sub-languages DDL/DML/DQL/DCL/TCL) | B | sql.tables-rows-columns | no | What is SQL? (F); DDL vs DML vs DCL? (F) | — |
| sql.relational-model | Relational databases and the relation between tables | B | sql.tables-rows-columns | yes | What is an RDBMS? (F); SQL vs MySQL? (F) | — |
| sql.data-types | Data types (numbers, text, dates, booleans) | B | sql.tables-rows-columns | no | CHAR vs VARCHAR? (F); INT vs FLOAT vs DECIMAL for money? (F/M) | — |

### M2 Reading data
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.select-from | SELECT and FROM: picking columns from a table | B | sql.tables-rows-columns | yes | What does SELECT * do and why avoid it? (F) | — |
| sql.where-filtering | WHERE: filtering rows | B | sql.select-from | yes | What does WHERE do? (F) | — |
| sql.comparison-and-logical-operators | Comparison, AND/OR/NOT and precedence | B | sql.where-filtering | no | AND vs OR precedence trap? (F) | — |
| sql.in-between-like | IN, BETWEEN and LIKE | B | sql.where-filtering | no | LIKE vs =? (F); Is BETWEEN inclusive? (F); What do % and _ mean? (F) | — |
| sql.order-by | ORDER BY: sorting results | B | sql.select-from | no | Default sort order? Is row order guaranteed without ORDER BY? (F/M) | — |
| sql.limit-offset | LIMIT/TOP/OFFSET | B | sql.order-by | no | How do you get the top 5 rows? (F) | — |
| sql.distinct | DISTINCT: removing duplicate rows | B | sql.select-from | no | DISTINCT vs GROUP BY? (F/M) | — |
| sql.aliases | Column and table aliases (AS) | B | sql.select-from | no | Can you use an alias in WHERE? (F) | — |

### M3 NULL
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.null-meaning | What NULL is (unknown, not zero or empty string) | B | sql.where-filtering | yes | What is NULL? NULL vs 0 vs empty string? (F) | — |
| sql.null-three-valued-logic | Three-valued logic: TRUE, FALSE, UNKNOWN | I | sql.null-meaning | yes | Why does `x = NULL` return nothing? (F); What does NULL = NULL give? (F/M) | — |
| sql.null-handling-functions | IS NULL, COALESCE, NULLIF, IFNULL | B | sql.null-meaning | no | COALESCE vs IFNULL? (F); How do you replace NULL with 0? (F) | — |
| sql.null-in-aggregates-and-joins | NULL in aggregates, sorting, DISTINCT and NOT IN | I | sql.null-three-valued-logic, sql.group-by | yes | Does COUNT(*) count NULLs? (F); Why does NOT IN with a NULL return no rows? (M) | — |

### M4 Aggregation and query order
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.aggregate-functions | COUNT, SUM, AVG, MIN, MAX | B | sql.select-from | yes | List the aggregate functions. (F); Aggregate vs scalar function? (F) | — |
| sql.count-variants | COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col) | B | sql.aggregate-functions, sql.null-meaning | yes | COUNT(*) vs COUNT(column)? (F); Is COUNT(1) faster than COUNT(*)? (M) | — |
| sql.group-by | GROUP BY: one result row per group | B | sql.aggregate-functions | yes | What does GROUP BY do? (F); Why must non-aggregated columns be in GROUP BY? (F) | — |
| sql.having | HAVING: filtering groups | B | sql.group-by, sql.where-filtering | yes | WHERE vs HAVING? (F); Can you use HAVING without GROUP BY? (M) | — |
| sql.where-vs-group-by | WHERE vs GROUP BY: filtering rows vs forming groups | B | sql.having | no | WHERE vs GROUP BY? (F); Can WHERE use aggregates? (F) | — |
| sql.logical-query-order | Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT | I | sql.having, sql.order-by, sql.aliases | yes | In what order does SQL execute a query? (F/M); Why can't WHERE use a SELECT alias? (F/M) | — |
| sql.group-by-multiple-columns | Grouping by several columns and expressions | B | sql.group-by | yes | Group by two columns: how many groups? (F) | — |
| sql.conditional-aggregation | Conditional aggregation: SUM(CASE ...) and pivoting | I | sql.group-by, sql.case-expression | yes | How do you pivot rows to columns without PIVOT? (M) | — |
| sql.rollup-cube | ROLLUP, CUBE and GROUPING SETS | A | sql.group-by | yes | How do you get subtotals and a grand total in one query? (M) | — |

### M5 Joins
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.why-join | Why we join: related data in separate tables | B | sql.relational-model, sql.select-from | yes | Why do we need joins? (F) | — |
| sql.inner-join | INNER JOIN | B | sql.why-join | yes | What is an INNER JOIN? (F) | — |
| sql.left-join | LEFT JOIN (and RIGHT JOIN as its mirror) | B | sql.inner-join | yes | INNER vs LEFT JOIN? (F); LEFT vs RIGHT JOIN? (F) | — |
| sql.full-outer-join | FULL OUTER JOIN | I | sql.left-join | yes | What is a FULL OUTER JOIN and when use it? (F/M) | — |
| sql.cross-join | CROSS JOIN and the Cartesian product | B | sql.inner-join | yes | What is a CROSS JOIN? What if you forget the ON clause? (F) | — |
| sql.self-join | Self join (employee-manager) | I | sql.inner-join, sql.aliases | yes | What is a self join? Find employees earning more than their manager. (F/M) | — |
| sql.join-on-vs-where | ON vs WHERE in outer joins | I | sql.left-join, sql.where-filtering | yes | Filter in ON vs WHERE on a LEFT JOIN? (M) | — |
| sql.join-duplicates-fanout | Why joins multiply rows (one-to-many fan-out) | I | sql.inner-join | yes | Why did my row count explode after a join? (M) | — |
| sql.anti-and-semi-join | Anti-join and semi-join: find rows with no match / any match | I | sql.left-join, sql.exists-vs-in | yes | Find customers with no orders. (F/M) | — |
| sql.natural-using-join | NATURAL JOIN and USING (and why NATURAL is risky) | I | sql.inner-join | no | JOIN ... ON vs USING vs NATURAL? (M) | — |
| sql.join-vs-subquery | JOIN vs subquery for the same question | I | sql.inner-join, sql.subquery-basics | no | JOIN vs subquery: which and when? (F/M) | — |

### M6 Subqueries, CTEs, set operations
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.subquery-basics | Subqueries (scalar, list, table) | B | sql.where-filtering, sql.aggregate-functions | yes | What is a subquery? (F); Where can a subquery appear? (F) | — |
| sql.correlated-subquery | Correlated vs uncorrelated subqueries | I | sql.subquery-basics | yes | Correlated vs non-correlated subquery? (F/M) | — |
| sql.exists-vs-in | EXISTS vs IN | I | sql.subquery-basics, sql.null-three-valued-logic | no | IN vs EXISTS? (F/M); Why is NOT IN dangerous with NULLs? (M) | — |
| sql.cte | CTEs: WITH clauses | I | sql.subquery-basics | yes | What is a CTE? (F/M) | — |
| sql.cte-vs-subquery | CTE vs subquery vs temp table vs view | I | sql.cte, sql.views | no | CTE vs subquery? (F/M); CTE vs temp table? (M) | — |
| sql.recursive-cte | Recursive CTEs (hierarchies) | A | sql.cte | yes | How do you walk an org chart in SQL? (M/S) | — |
| sql.union-vs-union-all | UNION vs UNION ALL | B | sql.select-from, sql.distinct | yes | UNION vs UNION ALL? (F) | — |
| sql.intersect-except | INTERSECT and EXCEPT | I | sql.union-vs-union-all | no | How do you find rows in A not in B? (F/M) | — |
| sql.join-vs-union | JOIN vs UNION | B | sql.inner-join, sql.union-vs-union-all | no | JOIN vs UNION? (F) | — |

### M7 Changing data and structure
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.insert | INSERT (single, multi-row, INSERT ... SELECT) | B | sql.tables-rows-columns | no | How do you copy rows from one table into another? (F) | — |
| sql.update | UPDATE (and the missing WHERE disaster) | B | sql.where-filtering | yes | What happens if UPDATE has no WHERE? (F) | — |
| sql.delete | DELETE | B | sql.where-filtering | no | DELETE vs WHERE-less DELETE? (F) | — |
| sql.create-alter-table | CREATE, ALTER and DROP TABLE | B | sql.data-types | no | How do you add a column to a table? (F) | — |
| sql.delete-vs-truncate-vs-drop | DELETE vs TRUNCATE vs DROP | B | sql.delete, sql.create-alter-table | yes | DELETE vs TRUNCATE vs DROP? (F); Can TRUNCATE be rolled back? (M) | — |
| sql.upsert | Upsert: INSERT ... ON CONFLICT / MERGE | I | sql.insert, sql.unique-constraint | yes | How do you insert or update in one statement? (M) | — |
| sql.returning-and-affected-rows | RETURNING and checking affected rows | A | sql.update | no | How do you get generated IDs back after INSERT? (M) | — |
| sql.auto-increment-and-uuid | Auto-increment IDs vs UUIDs (and sequences) | I | sql.primary-key | no | Auto-increment vs UUID as a primary key? (M) | — |

### M8 Keys and constraints
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.primary-key | Primary key | B | sql.tables-rows-columns | yes | What is a primary key? (F); Can a PK be NULL? (F) | — |
| sql.foreign-key | Foreign key and referential integrity | B | sql.primary-key | yes | What is a foreign key? (F); Primary vs foreign key? (F) | — |
| sql.fk-on-delete-actions | ON DELETE CASCADE / SET NULL / RESTRICT | I | sql.foreign-key | yes | What does ON DELETE CASCADE do? (F/M) | — |
| sql.unique-constraint | UNIQUE constraint | B | sql.primary-key | no | Primary key vs unique key? (F); Can a UNIQUE column hold several NULLs? (M) | — |
| sql.not-null-check-default | NOT NULL, CHECK and DEFAULT | B | sql.null-meaning | no | List the SQL constraints. (F) | — |
| sql.candidate-super-keys | Candidate, super, alternate and composite keys | I | sql.primary-key, sql.unique-constraint | no | Candidate key vs primary key? (F); What is a composite key? (F) | — |
| sql.natural-vs-surrogate-key | Natural vs surrogate keys | I | sql.primary-key | no | Surrogate vs natural key? (F/M) | — |

### M9 Normalization and schema design
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.data-redundancy-anomalies | Redundancy and insert/update/delete anomalies | B | sql.primary-key | yes | Why not store everything in one big table? (F) | — |
| sql.relationships-one-many-many | One-to-one, one-to-many and many-to-many (junction tables) | B | sql.foreign-key | yes | How do you model many-to-many? (F) | — |
| sql.er-diagrams | Entity-relationship diagrams | B | sql.relationships-one-many-many | no | What is an ER diagram? (F) | — |
| sql.first-normal-form | First normal form (1NF) | B | sql.data-redundancy-anomalies | yes | What is 1NF? (F) | sql.normalization-and-keys (planned; split) |
| sql.second-normal-form | Second normal form (2NF) and partial dependency | I | sql.first-normal-form, sql.candidate-super-keys | yes | What is 2NF? (F) | sql.normalization-and-keys (split) |
| sql.third-normal-form | Third normal form (3NF) and BCNF | I | sql.second-normal-form | yes | What is 3NF? 3NF vs BCNF? (F/M) | sql.normalization-and-keys (split) |
| sql.normalization-overview | Normalization: what it is and why | B | sql.data-redundancy-anomalies | no | What is normalization? (F); Advantages/disadvantages? (F) | sql.normalization-and-keys (split) |
| sql.denormalization | Denormalization and when it is right | I | sql.third-normal-form | yes | Normalization vs denormalization? (F/M) | sql.normalization-and-keys (split) |

### M10 Everyday functions and expressions
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.case-expression | CASE WHEN | B | sql.select-from | no | How do you do if/else in SQL? (F) | — |
| sql.string-functions | String functions (concat, substring, trim, upper) | B | sql.select-from | no | How do you extract part of a string? (F) | — |
| sql.date-time-functions | Date and time: extract, truncate, intervals | I | sql.data-types | no | Find rows from the last 7 days. (F/M) | — |
| sql.casting-and-implicit-conversion | CAST and implicit type conversion | I | sql.data-types | no | Why can comparing a string and a number be slow or wrong? (M) | — |
| sql.integer-division-and-rounding | Integer division, ROUND and DECIMAL precision | I | sql.data-types | no | Why does 5/2 return 2? (F/M) | — |
| sql.scalar-vs-aggregate-vs-window-functions | Scalar vs aggregate vs window functions | I | sql.aggregate-functions | no | Types of SQL functions? (F) | — |

### M11 Window functions
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.window-functions-intro | Window functions: OVER() | I | sql.group-by | yes | What is a window function? (F/M); GROUP BY vs window function? (F/M) | — |
| sql.partition-by | PARTITION BY | I | sql.window-functions-intro | yes | What does PARTITION BY do? (F/M) | — |
| sql.row-number | ROW_NUMBER | I | sql.partition-by, sql.order-by | yes | What does ROW_NUMBER do? (F/M) | — |
| sql.rank-vs-dense-rank | RANK vs DENSE_RANK vs ROW_NUMBER | I | sql.row-number | yes | RANK vs DENSE_RANK? (F/M); Third-highest salary? (F/M) | — |
| sql.ntile-percent-rank | NTILE, PERCENT_RANK and CUME_DIST | A | sql.rank-vs-dense-rank | no | How do you split rows into quartiles? (M) | — |
| sql.lag-lead | LAG and LEAD | I | sql.partition-by | yes | Compare each row with the previous one. (M) | — |
| sql.running-totals | Running totals and cumulative aggregates | I | sql.partition-by | yes | How do you compute a running total? (M) | — |
| sql.window-frames | Window frames: ROWS vs RANGE, moving averages | A | sql.running-totals | yes | What is the default frame with ORDER BY? (S); 7-day moving average? (M) | — |
| sql.first-last-value | FIRST_VALUE, LAST_VALUE (and the frame trap) | A | sql.window-frames | yes | Why does LAST_VALUE return the current row? (S) | — |
| sql.window-vs-group-by | Window function vs GROUP BY plus join | I | sql.window-functions-intro, sql.inner-join | no | When use a window instead of GROUP BY? (M) | — |

### M12 Query patterns
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.nth-highest-value | Second/Nth highest value | B | sql.order-by, sql.rank-vs-dense-rank | no | Find the 2nd highest salary. (F) | — |
| sql.find-duplicates | Find and remove duplicate rows | B | sql.group-by, sql.having | yes | Find duplicate emails. (F); Delete duplicates keeping one. (F/M) | — |
| sql.top-n-per-group | Top-N per group | I | sql.row-number | yes | Top 3 salaries per department. (F/M) | — |
| sql.gaps-and-islands | Gaps and islands (consecutive runs) | A | sql.row-number, sql.lag-lead | yes | Longest streak of consecutive login days. (M/S) | — |
| sql.pagination | Pagination: OFFSET vs keyset | I | sql.limit-offset, sql.composite-index-order | yes | Why is OFFSET slow on page 10,000? (M) | — |
| sql.date-spine-and-missing-rows | Filling missing dates/rows (date spine) | I | sql.left-join, sql.cte | no | Show 0 for days with no sales. (M) | — |
| sql.year-over-year-and-retention | Year-over-year change, cohorts and retention | A | sql.lag-lead, sql.cte | no | Month-over-month growth. (M) | — |
| sql.relational-division | "Customers who bought all products" (relational division) | A | sql.group-by, sql.having | no | Find students enrolled in all courses. (M) | — |

### M13 Indexes
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.what-is-an-index | What an index is (the book index analogy) | B | sql.where-filtering | yes | What is an index and why use it? (F) | — |
| sql.b-tree-index | How a B-tree index finds a row | I | sql.what-is-an-index | yes | How does an index speed up search? (F/M) | sql.b-tree-index (planned) |
| sql.index-cost-tradeoff | Cost of indexes: slower writes, more space | I | sql.what-is-an-index | yes | Why not index every column? (F/M) | — |
| sql.clustered-vs-nonclustered | Clustered vs non-clustered index | I | sql.b-tree-index, sql.primary-key | yes | Clustered vs non-clustered index? (F/M) | — |
| sql.unique-and-composite-indexes | Unique and composite indexes | I | sql.b-tree-index | no | What is a composite index? (F/M) | — |
| sql.composite-index-order | Column order in composite indexes (leftmost prefix) | I | sql.unique-and-composite-indexes | yes | Index on (a,b): does `WHERE b=1` use it? (M) | sql.composite-index-order (planned) |
| sql.covering-index | Covering indexes and index-only scans | A | sql.composite-index-order | yes | What is a covering index? (M) | — |
| sql.sargability | Why an index is not used (sargability) | I | sql.b-tree-index | yes | Why doesn't `WHERE YEAR(d)=2024` use an index? (M); Does LIKE '%x' use an index? (M) | sql.sargability (planned) |
| sql.selectivity-and-cardinality | Selectivity and cardinality | I | sql.what-is-an-index | no | Why index a low-cardinality column rarely helps? (M) | — |
| sql.hash-bitmap-and-other-indexes | Hash, bitmap, full-text and partial indexes | A | sql.b-tree-index | no | When would you use a hash index? (M) | — |

### M14 How a query runs
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.query-lifecycle | Parse, plan, execute: the journey of a query | I | sql.logical-query-order | yes | What happens when you run a SQL query? (M) | sql.query-execution (planned) |
| sql.full-scan-vs-index-scan | Full table scan vs index scan | I | sql.b-tree-index | yes | When does the database choose a full scan? (M) | — |
| sql.explain-analyze | Reading EXPLAIN / EXPLAIN ANALYZE | I | sql.full-scan-vs-index-scan | yes | How do you debug a slow query? (M) | sql.explain-analyze (planned) |
| sql.join-algorithms | Nested loop, hash and merge joins | A | sql.explain-analyze, sql.inner-join | yes | How does the database execute a join? (S) | sql.join-algorithms (planned) |
| sql.query-optimization-checklist | Slow-query checklist (select only needed columns, filter early, index, avoid N+1) | I | sql.explain-analyze, sql.sargability | no | How do you optimize a slow query? (F/M) | — |
| sql.n-plus-one | The N+1 query problem | I | sql.join-vs-subquery | yes | What is the N+1 problem? (M) | — |
| sql.statistics-and-planner | Table statistics and why plans go wrong | A | sql.explain-analyze | no | Why did the plan change overnight? (S) | — |
| sql.pages-and-buffer-pool | Pages and the buffer pool | A | sql.full-scan-vs-index-scan | yes | Why is reading from memory vs disk the cost that matters? (S) | sql.pages-and-buffer-pool (planned; cs.buffer-pool links) |

### M15 Transactions and ACID
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.what-is-a-transaction | What a transaction is (BEGIN/COMMIT/ROLLBACK) | B | sql.update | yes | What is a transaction? (F) | — |
| sql.acid-atomicity-consistency | Atomicity and consistency | I | sql.what-is-a-transaction | yes | What is ACID? (F/M) | sql.acid-transactions (planned; split) |
| sql.acid-isolation-durability | Isolation and durability | I | sql.acid-atomicity-consistency | no | Explain each ACID property with an example. (F/M) | sql.acid-transactions (split) |
| sql.commit-rollback-savepoint | COMMIT, ROLLBACK, SAVEPOINT and autocommit | B | sql.what-is-a-transaction | no | COMMIT vs ROLLBACK vs SAVEPOINT? (F) | — |
| sql.wal-and-durability | Write-ahead log: how commits survive a crash | A | sql.acid-isolation-durability | yes | How does a database guarantee durability? (S) | sql.wal-and-durability (planned; cs link) |

### M16 Concurrency
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.concurrency-anomalies | Dirty, non-repeatable and phantom reads; lost update | I | sql.acid-isolation-durability | yes | What is a dirty read? (F/M); Non-repeatable vs phantom read? (M) | — |
| sql.isolation-levels | The four isolation levels | I | sql.concurrency-anomalies | yes | List isolation levels and what each prevents. (M) | sql.isolation-levels (planned) |
| sql.locks-shared-exclusive | Row locks: shared vs exclusive, SELECT FOR UPDATE | I | sql.what-is-a-transaction | yes | Optimistic vs pessimistic locking? (M) | — |
| sql.optimistic-vs-pessimistic-locking | Optimistic vs pessimistic locking | I | sql.locks-shared-exclusive | no | Optimistic vs pessimistic locking? (M) | — |
| sql.deadlocks | Deadlocks: how they form and how to avoid | I | sql.locks-shared-exclusive | yes | What is a deadlock and how do you prevent it? (F/M) | sql.deadlocks (question-only per priorities; kept here as a short concept) |
| sql.mvcc | MVCC: readers do not block writers | A | sql.isolation-levels | yes | What is MVCC? (S) | sql.mvcc (planned) |
| sql.long-transactions-and-bloat | Long transactions, dead rows and vacuum | A | sql.mvcc | no | Why are long transactions harmful? (S) | — |

### M17 Reusable objects
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.views | Views and materialized views | I | sql.select-from | no | View vs table? (F); View vs materialized view? (M) | — |
| sql.stored-procedures-vs-functions | Stored procedures vs functions | I | sql.what-is-sql | no | Stored procedure vs function? (F/M) | — |
| sql.triggers | Triggers | I | sql.insert, sql.update | no | What is a trigger? (F) | — |
| sql.temp-tables | Temporary tables and table variables | I | sql.create-alter-table | no | Temp table vs CTE? (M) | — |
| sql.sql-injection | SQL injection and parameterized queries | I | sql.what-is-sql | yes | What is SQL injection and how to prevent it? (F/M) | — |
| sql.schemas-and-users-permissions | Schemas, GRANT and REVOKE | I | sql.what-is-sql | no | What does GRANT do? (F) | — |

### M18 Warehouse modelling (owner for de. overlap)
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.oltp-vs-olap | OLTP vs OLAP | B | sql.normalization-overview | yes | OLTP vs OLAP? (F/M) | — (de.* links here) |
| sql.data-warehouse-basics | Data warehouse, data mart, data lake | I | sql.oltp-vs-olap | no | What is a data warehouse? Warehouse vs database? (F/M) | — |
| sql.fact-and-dimension-tables | Fact vs dimension tables | I | sql.oltp-vs-olap, sql.foreign-key | yes | Fact vs dimension table? (F/M) | — |
| sql.grain-of-a-fact-table | Grain: what one fact row means | I | sql.fact-and-dimension-tables | yes | What is grain? (M) | — |
| sql.measure-types | Additive, semi-additive and non-additive measures | A | sql.fact-and-dimension-tables | no | Why can't you sum account balances across time? (M/S) | — |
| sql.star-schema | Star schema | I | sql.fact-and-dimension-tables | yes | What is a star schema? (F/M) | — |
| sql.snowflake-schema | Snowflake schema and star vs snowflake | I | sql.star-schema | yes | Star vs snowflake schema? (F/M) | — |
| sql.surrogate-keys-in-warehouses | Surrogate keys in dimensions | I | sql.star-schema, sql.natural-vs-surrogate-key | no | Why use surrogate keys in a warehouse? (M) | — |
| sql.slowly-changing-dimensions | SCD Types 1, 2 and 3 | A | sql.fact-and-dimension-tables | yes | What is an SCD? Type 1 vs Type 2? (M) | — |
| sql.conformed-and-degenerate-dimensions | Conformed, degenerate and junk dimensions | A | sql.star-schema | no | What is a conformed dimension? (M) | — |
| sql.fact-table-types | Transaction, periodic snapshot and accumulating fact tables | A | sql.grain-of-a-fact-table | no | Types of fact tables? (M/S) | — |
| sql.row-vs-column-storage-pointer | Row vs columnar storage (one-page pointer to `de.columnar-storage-parquet`) | I | sql.oltp-vs-olap | yes | Why are warehouses columnar? (M) | — (owned by de.) |
| sql.etl-vs-elt | ETL vs ELT (pointer; owned by `de.`) | I | sql.data-warehouse-basics | no | ETL vs ELT? (F/M) | — (owned by de.; list here only if de. omits it) |

### M19 Scale
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.partitioning | Table partitioning | A | sql.b-tree-index | yes | What is partitioning and why use it? (M) | — |
| sql.replication-basics | Replication: primary and replicas, read scaling | A | sql.what-is-a-transaction | yes | What is database replication? (M) | — |
| sql.sharding-intro | Sharding vs partitioning vs replication | A | sql.partitioning, sql.replication-basics | yes | Sharding vs partitioning? (M/S) | — (sd.* owns the distributed treatment) |
| sql.sql-vs-nosql | SQL vs NoSQL: when each fits | I | sql.relational-model | no | SQL vs NoSQL? (F/M) | — |
| sql.connection-pooling | Connection pooling | A | sql.what-is-a-transaction | no | Why use a connection pool? (M) | — |

## Cut list
- Vendor date/string function catalogues, optimizer hints, cursors and procedural PL/SQL syntax: trivia; one short procedure/trigger concept only.
- 4NF/5NF, Boyce-Codd proofs: BCNF folded into 3NF; higher forms cut.
- RIGHT JOIN, NATURAL JOIN as full concepts: mirrored/covered inside `left-join` and `natural-using-join`.
- LATERAL joins, JSON columns, array types, full-text search internals: niche for this audience; revisit as Tier 3.
- Query-engine internals (LSM trees, ARIES recovery, columnar encodings): owned by `cs.`/`de.`.
- Dialect-specific differences (MySQL vs Postgres vs SQL Server): handled as questions, not concepts.
- Pivot/unpivot syntax: covered by conditional aggregation.
- Backup/restore, DB admin, vacuum tuning beyond one concept: ops, not interviews for this audience.
- `sql.deadlocks`: priorities doc says question-only; kept as a short concept because it is a very frequent fresher/mid question. Reviewer may demote.
- `sql.columnar-vs-row-storage`: not created as a full concept (owned by `de.`); only a pointer concept is proposed.

## Counts
Total concepts: 147 (includes 2 pointer concepts owned by `de.`: row-vs-column-storage-pointer, etl-vs-elt; drop them if `de.` covers it).
By level: B 50, I 72, A 25.
Anim yes: 85 (58%); no: 62. Slightly above the 40-60% guide; the reviewer may flip pure-definition concepts to no.
Note: above the 80-140 target; M12 patterns, M17 and M19 are the first things to trim.

## Questions-only items
(All should be standalone `sql.q.*` items with no concept.)
- sql.q.char-vs-varchar: CHAR vs VARCHAR?
- sql.q.varchar-vs-text: VARCHAR vs TEXT?
- sql.q.drop-vs-delete-table: DROP TABLE vs DELETE FROM table?
- sql.q.count-star-vs-count-one: Is COUNT(1) faster than COUNT(*)?
- sql.q.unique-vs-primary-key: Primary key vs unique key?
- sql.q.where-vs-having-quick: One-line difference between WHERE and HAVING?
- sql.q.truncate-rollback: Can TRUNCATE be rolled back?
- sql.q.group-by-vs-distinct: GROUP BY vs DISTINCT?
- sql.q.rank-with-ties-quiz: What does RANK return after a tie?
- sql.q.inner-vs-outer-join-quick: INNER JOIN vs OUTER JOIN?
- sql.q.union-vs-join: UNION vs JOIN?
- sql.q.having-without-group-by: Can HAVING be used without GROUP BY?
- sql.q.is-null-vs-equals-null: IS NULL vs = NULL?
- sql.q.clustered-index-count: How many clustered indexes can a table have?
- sql.q.char-length-vs-bytes: LENGTH vs CHAR_LENGTH?
- sql.q.mysql-vs-postgres: MySQL vs PostgreSQL main differences?
- sql.q.mysql-vs-sql-server: MySQL vs SQL Server?
- sql.q.cte-vs-temp-table: CTE vs temporary table?
- sql.q.stored-proc-vs-function: Stored procedure vs function?
- sql.q.delete-with-join: How do you delete rows using a join?
- sql.q.alias-in-where: Can you use a column alias in WHERE?
- sql.q.like-vs-ilike: LIKE vs ILIKE vs = for strings?
- sql.q.null-in-unique: Can a UNIQUE column have multiple NULLs?
- sql.q.second-highest-salary: Write a query for the second highest salary.
- sql.q.employees-above-manager: Employees earning more than their manager.
- sql.q.customers-no-orders: Customers who never ordered.
- sql.q.cartesian-row-count: Table A has 5 rows, B has 4: how many rows does a CROSS JOIN return? What about LEFT JOIN with no matches?
