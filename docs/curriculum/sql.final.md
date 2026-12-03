# SQL curriculum FINAL (prefix `sql`)

## Audience & scope
- Serves a complete beginner (never saw a database) up to a 2-8 year engineer, analyst or data engineer facing SQL, backend and warehouse-modelling interviews. Reference engine is PostgreSQL; dialect differences are question items only.
- Fresher block (M1-M10) is the classic "difference between X and Y" territory: WHERE vs HAVING, joins, keys, DELETE/TRUNCATE/DROP, normalization, NULL. Each concept is ONE idea (~400 words, one short animation).
- Owns warehouse modelling (OLTP vs OLAP, fact vs dimension, star vs snowflake, grain, SCD, denormalization), ACID/isolation/MVCC/WAL (SQL-facing), normalization and indexes. `cs.` owns the OS/theory versions; `de.` owns columnar storage and ETL/ELT (the two pointer concepts in the draft were dropped because `de.row-vs-column-storage` and `de.elt` exist).
- Excluded: vendor syntax catalogues, procedural SQL, 4NF/5NF, optimizer hints, NoSQL deep dives, admin/ops. No existing SQL concepts exist yet, so no ID mapping is needed.

## Learning path
- M1 What a database is: What a database is: tables, rows, columns, SQL, data types.
- M2 Reading data: Reading data: SELECT, WHERE, ORDER BY, LIMIT, DISTINCT, LIKE, IN, BETWEEN.
- M3 NULL: NULL: three-valued logic and its traps.
- M4 Aggregation and query order: Aggregation: COUNT/SUM/AVG, GROUP BY, HAVING, and the order a query runs in.
- M5 Joins: Joins: combining tables, every join type, self and anti joins.
- M6 Subqueries, CTEs, set operations: Subqueries, CTEs and set operations.
- M7 Changing data and structure: Changing data and structure: INSERT/UPDATE/DELETE, DDL, TRUNCATE/DROP.
- M8 Keys and constraints: Keys and constraints.
- M9 Normalization and schema design: Normalization and schema design.
- M10 Everyday functions and expressions: Everyday functions: CASE, strings, dates, casting.
- M11 Window functions: Window functions: OVER, PARTITION BY, ranking, LAG/LEAD, running totals.
- M12 Query patterns: Query patterns: duplicates, top-N per group, gaps and islands, upsert, pagination.
- M13 Indexes: Indexes: what they are, B-tree, composite order, sargability.
- M14 How a query runs: How a query runs: planner, EXPLAIN, join algorithms, N+1.
- M15 Transactions and ACID: Transactions and ACID.
- M16 Concurrency: Concurrency: isolation, locks, MVCC, deadlocks.
- M17 Reusable objects: Reusable objects: views, procedures, SQL injection.
- M18 Warehouse modelling (owner for de. overlap): Warehouse modelling: OLTP vs OLAP, facts, dimensions, star/snowflake, SCD.
- M19 Scale: Scale: partitioning, replication, sharding, SQL vs NoSQL.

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
| sql.select-from | SELECT, FROM and column aliases | B | sql.tables-rows-columns | yes | What does SELECT * do and why avoid it? (F) | — |
| sql.where-filtering | WHERE: filtering rows, with AND/OR/NOT | B | sql.select-from | yes | What does WHERE do? (F) | — |
| sql.in-between-like | IN, BETWEEN and LIKE | B | sql.where-filtering | no | LIKE vs =? (F); Is BETWEEN inclusive? (F); What do % and _ mean? (F) | — |
| sql.case-expression | CASE WHEN | B | sql.select-from | no | How do you do if/else in SQL? (F) | — |
| sql.order-by | ORDER BY: sorting results | B | sql.select-from | no | Default sort order? Is row order guaranteed without ORDER BY? (F/M) | — |
| sql.limit-offset | LIMIT/TOP/OFFSET | B | sql.order-by | no | How do you get the top 5 rows? (F) | — |
| sql.distinct | DISTINCT: removing duplicate rows | B | sql.select-from | no | DISTINCT vs GROUP BY? (F/M) | — |

### M3 NULL
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.null-meaning | What NULL is (unknown, not zero or empty string) | B | sql.where-filtering | yes | What is NULL? NULL vs 0 vs empty string? (F) | — |
| sql.null-three-valued-logic | Three-valued logic: TRUE, FALSE, UNKNOWN | I | sql.null-meaning | yes | Why does `x = NULL` return nothing? (F); What does NULL = NULL give? (F/M) | — |
| sql.null-handling-functions | IS NULL, COALESCE, NULLIF, IFNULL | B | sql.null-meaning | no | COALESCE vs IFNULL? (F); How do you replace NULL with 0? (F) | — |

### M4 Aggregation and query order
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.aggregate-functions | COUNT, SUM, AVG, MIN, MAX | B | sql.select-from | yes | List the aggregate functions. (F); Aggregate vs scalar function? (F) | — |
| sql.count-variants | COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col) | B | sql.aggregate-functions, sql.null-meaning | yes | COUNT(*) vs COUNT(column)? (F); Is COUNT(1) faster than COUNT(*)? (M) | — |
| sql.group-by | GROUP BY: one result row per group | B | sql.aggregate-functions | yes | What does GROUP BY do? (F); Why must non-aggregated columns be in GROUP BY? (F) | — |
| sql.null-in-aggregates-and-joins | NULL in aggregates, sorting, DISTINCT and NOT IN | I | sql.null-three-valued-logic, sql.group-by | no | Does COUNT(*) count NULLs? (F); Why does NOT IN with a NULL return no rows? (M) | — |
| sql.having | HAVING: filtering groups | B | sql.group-by, sql.where-filtering | yes | WHERE vs HAVING? (F); Can you use HAVING without GROUP BY? (M) | — |
| sql.logical-query-order | Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT | I | sql.having, sql.order-by, sql.select-from | yes | In what order does SQL execute a query? (F/M); Why can't WHERE use a SELECT alias? (F/M) | — |
| sql.conditional-aggregation | Conditional aggregation: SUM(CASE ...) and pivoting | I | sql.group-by, sql.case-expression | yes | How do you pivot rows to columns without PIVOT? (M); Count rows per status in one query (F) | — |

### M5 Joins
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.inner-join | Why we join, and INNER JOIN | B | — | yes | What is an INNER JOIN? (F) | — |
| sql.left-join | LEFT JOIN (and RIGHT JOIN as its mirror) | B | sql.inner-join | yes | INNER vs LEFT JOIN? (F); LEFT vs RIGHT JOIN? (F) | — |
| sql.full-outer-join | FULL OUTER JOIN | I | sql.left-join | no | What is a FULL OUTER JOIN and when use it? (F/M) | — |
| sql.cross-join | CROSS JOIN and the Cartesian product | B | sql.inner-join | no | What is a CROSS JOIN? What if you forget the ON clause? (F) | — |
| sql.self-join | Self join (employee-manager) | I | sql.inner-join, sql.select-from | yes | What is a self join? Find employees earning more than their manager. (F/M) | — |
| sql.join-on-vs-where | ON vs WHERE in outer joins | I | sql.left-join, sql.where-filtering | yes | What happens to unmatched rows if you filter a LEFT JOIN in WHERE? (F); Filter in ON vs WHERE on a LEFT JOIN? (M) | — |
| sql.join-duplicates-fanout | Why joins multiply rows (one-to-many fan-out) | I | sql.inner-join | yes | Why did my row count increase after a join? (F); What is one-to-many fan-out? (M) | — |

### M6 Subqueries, CTEs, set operations
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.subquery-basics | Subqueries (scalar, list, table) | B | sql.where-filtering, sql.aggregate-functions | yes | What is a subquery? (F); Where can a subquery appear? (F) | — |
| sql.correlated-subquery | Correlated vs uncorrelated subqueries | I | sql.subquery-basics | yes | Correlated vs non-correlated subquery? (F/M) | — |
| sql.exists-vs-in | EXISTS vs IN | I | sql.subquery-basics, sql.null-three-valued-logic | no | IN vs EXISTS? (F/M); Why is NOT IN dangerous with NULLs? (M) | — |
| sql.anti-and-semi-join | Anti-join and semi-join: find rows with no match / any match | I | sql.left-join, sql.exists-vs-in | yes | Find customers with no orders. (F/M) | — |
| sql.cte | CTEs: WITH clauses | I | sql.subquery-basics | yes | What is a CTE? (F/M) | — |
| sql.recursive-cte | Recursive CTEs (hierarchies) | A | sql.cte | yes | How do you walk an org chart in SQL? (M); What is a recursive CTE? (F/M) | — |
| sql.union-vs-union-all | UNION, UNION ALL, INTERSECT and EXCEPT | B | sql.select-from, sql.distinct | yes | UNION vs UNION ALL? (F) | — |

### M7 Changing data and structure
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.insert | INSERT (single, multi-row, INSERT ... SELECT) | B | sql.tables-rows-columns | no | How do you copy rows from one table into another? (F) | — |
| sql.update | UPDATE (and the missing WHERE disaster) | B | sql.where-filtering | yes | What happens if UPDATE has no WHERE? (F) | — |
| sql.delete | DELETE | B | sql.where-filtering | no | DELETE vs WHERE-less DELETE? (F) | — |
| sql.create-alter-table | CREATE, ALTER and DROP TABLE | B | sql.data-types | no | How do you add a column to a table? (F) | — |
| sql.delete-vs-truncate-vs-drop | DELETE vs TRUNCATE vs DROP | B | sql.delete, sql.create-alter-table | yes | DELETE vs TRUNCATE vs DROP? (F); Can TRUNCATE be rolled back? (M) | — |

### M8 Keys and constraints
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.primary-key | Primary key | B | sql.tables-rows-columns | yes | What is a primary key? (F); Can a PK be NULL? (F) | — |
| sql.foreign-key | Foreign key and referential integrity | B | sql.primary-key | yes | What is a foreign key? (F); Primary vs foreign key? (F) | — |
| sql.fk-on-delete-actions | ON DELETE CASCADE / SET NULL / RESTRICT | I | sql.foreign-key | no | What does ON DELETE CASCADE do? (F/M) | — |
| sql.unique-constraint | UNIQUE constraint | B | sql.primary-key | no | Primary key vs unique key? (F); Can a UNIQUE column hold several NULLs? (M) | — |
| sql.not-null-check-default | NOT NULL, CHECK and DEFAULT | B | sql.null-meaning | no | List the SQL constraints. (F) | — |
| sql.candidate-super-keys | Candidate, super, alternate and composite keys | I | sql.primary-key, sql.unique-constraint | no | Candidate key vs primary key? (F); What is a composite key? (F) | — |
| sql.natural-vs-surrogate-key | Natural vs surrogate keys | I | sql.primary-key | no | Surrogate vs natural key? (F/M) | — |

### M9 Normalization and schema design
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.data-redundancy-anomalies | Redundancy and insert/update/delete anomalies | B | sql.primary-key | yes | Why not store everything in one big table? (F) | — |
| sql.relationships-one-many-many | Relationships (1:1, 1:N, M:N) and ER diagrams | B | sql.foreign-key | no | How do you model many-to-many? (F) | — |
| sql.first-normal-form | First normal form (1NF) | B | sql.data-redundancy-anomalies | yes | What is 1NF? (F) | sql.normalization-and-keys (planned; split) |
| sql.second-normal-form | Second normal form (2NF) and partial dependency | I | sql.first-normal-form, sql.candidate-super-keys | no | What is 2NF? (F) | sql.normalization-and-keys (split) |
| sql.third-normal-form | Third normal form (3NF) and BCNF | I | sql.second-normal-form | no | What is 3NF? 3NF vs BCNF? (F/M) | sql.normalization-and-keys (split) |
| sql.normalization-overview | Normalization: what it is and why | B | sql.data-redundancy-anomalies | no | What is normalization? (F); Advantages/disadvantages? (F) | sql.normalization-and-keys (split) |
| sql.denormalization | Denormalization and when it is right | I | sql.third-normal-form | no | Normalization vs denormalization? (F/M) | sql.normalization-and-keys (split) |

### M10 Everyday functions and expressions
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.string-functions | String functions (concat, substring, trim, upper) | B | sql.select-from | no | How do you extract part of a string? (F) | — |
| sql.date-time-functions | Date and time: extract, truncate, intervals | I | sql.data-types | no | Find rows from the last 7 days. (F/M) | — |
| sql.casting-and-implicit-conversion | CAST, implicit conversion and integer division | I | sql.data-types | no | What does CAST do? (F); Why does 5/2 return 2? (F); Why can comparing a string with a number be slow or wrong? (M) | — |

### M11 Window functions
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.window-functions-intro | Window functions: OVER() | I | sql.group-by | yes | What is a window function? (F/M); GROUP BY vs window function? (F/M) | — |
| sql.partition-by | PARTITION BY | I | sql.window-functions-intro | yes | What does PARTITION BY do? (F/M) | — |
| sql.row-number | ROW_NUMBER | I | sql.partition-by, sql.order-by | yes | What does ROW_NUMBER do? (F/M) | — |
| sql.rank-vs-dense-rank | RANK vs DENSE_RANK vs ROW_NUMBER (Nth highest) | I | sql.row-number | yes | RANK vs DENSE_RANK? (F/M); Third-highest salary? (F/M) | — |
| sql.lag-lead | LAG and LEAD | I | sql.partition-by | yes | Compare each row with the previous one (LAG). (F/M) | — |
| sql.running-totals | Running totals and cumulative aggregates | I | sql.partition-by | yes | How do you compute a running total? (F/M) | — |
| sql.window-frames | Window frames, moving averages and LAST_VALUE | A | sql.running-totals | yes | 7-day moving average? (M); Why does LAST_VALUE return the current row? (S) | — |

### M12 Query patterns
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.find-duplicates | Find and remove duplicate rows | B | sql.group-by, sql.having | yes | Find duplicate emails. (F); Delete duplicates keeping one. (F/M) | — |
| sql.upsert | Upsert: INSERT ... ON CONFLICT / MERGE | I | sql.insert, sql.unique-constraint | no | How do you insert a row, or update it if it already exists? (F/M) | — |
| sql.top-n-per-group | Top-N per group | I | sql.row-number | yes | Top 3 salaries per department. (F/M) | — |
| sql.gaps-and-islands | Gaps and islands (consecutive runs) | A | sql.row-number, sql.lag-lead | yes | Longest streak of consecutive login days. (M) | — |
| sql.date-spine-and-missing-rows | Filling missing dates/rows (date spine) | I | sql.left-join, sql.cte | no | Show 0 for days with no sales. (F/M) | — |

### M13 Indexes
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.what-is-an-index | What an index is (the book index analogy) | B | sql.where-filtering | yes | What is an index and why use it? (F) | — |
| sql.b-tree-index | How a B-tree index finds a row | I | sql.what-is-an-index | yes | How does an index speed up search? (F/M) | sql.b-tree-index (planned) |
| sql.index-cost-tradeoff | Cost of indexes, selectivity and cardinality | I | sql.what-is-an-index | no | Why not index every column? (F/M) | — |
| sql.clustered-vs-nonclustered | Clustered vs non-clustered index | I | sql.b-tree-index, sql.primary-key | yes | Clustered vs non-clustered index? (F/M) | — |
| sql.composite-index-order | Composite and unique indexes, column order (leftmost prefix) | I | sql.b-tree-index | yes | What is a composite index? (F); Index on (a,b): does `WHERE b=1` use it? (M) | sql.composite-index-order (planned) |
| sql.covering-index | Covering indexes and index-only scans | A | sql.composite-index-order | no | What is a covering index? (M) | — |
| sql.sargability | Why an index is not used (sargability) | I | sql.b-tree-index | yes | Why is my indexed query still slow? (F); Why does `WHERE YEAR(d)=2024` not use an index? (M) | sql.sargability (planned) |
| sql.pagination | Pagination: OFFSET vs keyset | I | sql.limit-offset, sql.order-by | no | How do you paginate results? (F); Why is OFFSET slow on page 10,000? (M) | — |

### M14 How a query runs
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.query-lifecycle | Parse, plan, execute: the journey of a query | I | sql.logical-query-order | no | What happens when you run a SQL query? (F); Parse, plan, execute: what does each do? (M) | sql.query-execution (planned) |
| sql.full-scan-vs-index-scan | Full table scan vs index scan | I | sql.b-tree-index | yes | What is a full table scan? (F); When does the database choose a full scan over an index? (M) | — |
| sql.explain-analyze | Reading EXPLAIN / EXPLAIN ANALYZE | I | sql.full-scan-vs-index-scan | no | How do you find out why a query is slow? (F); What does EXPLAIN show? (M) | sql.explain-analyze (planned) |
| sql.join-algorithms | Nested loop, hash and merge joins | A | sql.explain-analyze, sql.inner-join | yes | How does the database execute a join? (M); Nested loop vs hash join? (S) | sql.join-algorithms (planned) |
| sql.query-optimization-checklist | Slow-query checklist (select only needed columns, filter early, index, avoid N+1) | I | sql.explain-analyze, sql.sargability | no | How do you optimize a slow query? (F/M) | — |
| sql.n-plus-one | The N+1 query problem | I | sql.inner-join, sql.subquery-basics | no | What is the N+1 query problem and how do you avoid it? (F/M) | — |

### M15 Transactions and ACID
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.what-is-a-transaction | Transactions: BEGIN, COMMIT, ROLLBACK, SAVEPOINT | B | sql.update | yes | What is a transaction? (F) | — |
| sql.acid-atomicity-consistency | Atomicity and consistency | I | sql.what-is-a-transaction | yes | What is ACID? (F/M) | sql.acid-transactions (planned; split) |
| sql.acid-isolation-durability | Isolation and durability | I | sql.acid-atomicity-consistency | no | Explain each ACID property with an example. (F/M) | sql.acid-transactions (split) |
| sql.wal-and-durability | Write-ahead log: how commits survive a crash | A | sql.acid-isolation-durability | yes | How does a database guarantee durability after a crash? (M) | sql.wal-and-durability (planned; cs link) |

### M16 Concurrency
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.concurrency-anomalies | Dirty, non-repeatable and phantom reads; lost update | I | sql.acid-isolation-durability | yes | What is a dirty read? (F/M); Non-repeatable vs phantom read? (M) | — |
| sql.isolation-levels | The four isolation levels | I | sql.concurrency-anomalies | yes | List the isolation levels and what each prevents. (F/M) | sql.isolation-levels (planned) |
| sql.locks-shared-exclusive | Locks, SELECT FOR UPDATE, optimistic vs pessimistic | I | sql.what-is-a-transaction | no | What is a row lock? (F/M); Optimistic vs pessimistic locking? (M) | — |
| sql.deadlocks | Deadlocks: how they form and how to avoid | I | sql.locks-shared-exclusive | yes | What is a deadlock and how do you prevent it? (F/M) | sql.deadlocks (question-only per priorities; kept here as a short concept) |
| sql.mvcc | MVCC: readers do not block writers | A | sql.isolation-levels | yes | What is MVCC and why do readers not block writers? (M) | sql.mvcc (planned) |

### M17 Reusable objects
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.views | Views and materialized views | I | sql.select-from | no | View vs table? (F); View vs materialized view? (M) | — |
| sql.stored-procedures-vs-functions | Stored procedures, functions and triggers | I | sql.what-is-sql | no | Stored procedure vs function? (F/M); What is a trigger? (F) | — |
| sql.sql-injection | SQL injection and parameterized queries | I | sql.what-is-sql | yes | What is SQL injection and how to prevent it? (F/M) | — |

### M18 Warehouse modelling (owner for de. overlap)
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.oltp-vs-olap | OLTP vs OLAP | B | sql.normalization-overview | yes | OLTP vs OLAP? (F/M) | — (de.* links here) |
| sql.data-warehouse-basics | Data warehouse, data mart, data lake | I | sql.oltp-vs-olap | no | What is a data warehouse? Warehouse vs database? (F/M) | — |
| sql.fact-and-dimension-tables | Fact vs dimension tables | I | sql.oltp-vs-olap, sql.foreign-key | yes | Fact vs dimension table? (F/M) | — |
| sql.grain-of-a-fact-table | Grain and additive vs non-additive measures | I | sql.fact-and-dimension-tables | no | What is the grain of a fact table? (F/M); Why can you not sum account balances across time? (M) | — |
| sql.star-schema | Star schema | I | sql.fact-and-dimension-tables | yes | What is a star schema? (F/M) | — |
| sql.snowflake-schema | Snowflake schema and star vs snowflake | I | sql.star-schema | no | Star vs snowflake schema? (F/M) | — |
| sql.slowly-changing-dimensions | SCD Types 1, 2 and 3 (and surrogate keys) | A | sql.fact-and-dimension-tables, sql.natural-vs-surrogate-key | yes | What is a slowly changing dimension? (F/M); Type 1 vs Type 2? (M) | — |
| sql.fact-table-types | Transaction, periodic snapshot and accumulating fact tables | A | sql.grain-of-a-fact-table | no | Types of fact tables? (M) | — |

### M19 Scale
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sql.partitioning | Table partitioning | A | sql.b-tree-index | no | What is partitioning and why use it? (M) | — |
| sql.replication-basics | Replication: primary and replicas, read scaling | A | sql.what-is-a-transaction | no | What is database replication? (F/M) | — |
| sql.sharding-intro | Sharding vs partitioning vs replication | A | sql.partitioning, sql.replication-basics | no | Sharding vs partitioning vs replication? (M/S) | — (sd.* owns the distributed treatment) |
| sql.sql-vs-nosql | SQL vs NoSQL: when each fits | I | sql.relational-model | no | SQL vs NoSQL: when does each fit? (F/M) | — |

## Counts
Total concepts: 108. Level B: 41, I: 55, A: 12. Animated (anim yes): 58 (54%); anim no: 50. Questions-only items: 55.

## Questions-only items
| id slug | question |
|---|---|
| sql.q.char-vs-varchar | CHAR vs VARCHAR? |
| sql.q.varchar-vs-text | VARCHAR vs TEXT? |
| sql.q.drop-vs-delete-table | DROP TABLE vs DELETE FROM table? |
| sql.q.count-star-vs-count-one | Is COUNT(1) faster than COUNT(*)? |
| sql.q.unique-vs-primary-key | Primary key vs unique key? |
| sql.q.truncate-rollback | Can TRUNCATE be rolled back? |
| sql.q.group-by-vs-distinct | GROUP BY vs DISTINCT? |
| sql.q.rank-with-ties-quiz | What does RANK return after a tie? |
| sql.q.inner-vs-outer-join-quick | INNER JOIN vs OUTER JOIN? |
| sql.q.union-vs-join | UNION vs JOIN? |
| sql.q.having-without-group-by | Can HAVING be used without GROUP BY? |
| sql.q.is-null-vs-equals-null | IS NULL vs = NULL? |
| sql.q.clustered-index-count | How many clustered indexes can a table have? |
| sql.q.char-length-vs-bytes | LENGTH vs CHAR_LENGTH? |
| sql.q.mysql-vs-postgres | MySQL vs PostgreSQL main differences? |
| sql.q.mysql-vs-sql-server | MySQL vs SQL Server? |
| sql.q.cte-vs-temp-table | CTE vs temporary table? |
| sql.q.delete-with-join | How do you delete rows using a join? |
| sql.q.alias-in-where | Can you use a column alias in WHERE? |
| sql.q.like-vs-ilike | LIKE vs ILIKE vs = for strings? |
| sql.q.null-in-unique | Can a UNIQUE column have multiple NULLs? |
| sql.q.second-highest-salary | Write a query for the second highest salary. |
| sql.q.employees-above-manager | Employees earning more than their manager. |
| sql.q.customers-no-orders | Customers who never ordered. |
| sql.q.cartesian-row-count | Table A has 5 rows, B has 4: how many rows does a CROSS JOIN return? What about LEFT JOIN with no matches? |
| sql.q.where-vs-group-by | WHERE vs GROUP BY: filtering rows vs forming groups? Can WHERE use aggregates? |
| sql.q.rollup-subtotals | How do you get subtotals and a grand total in one query (ROLLUP/GROUPING SETS)? |
| sql.q.on-vs-using-vs-natural | JOIN ... ON vs USING vs NATURAL JOIN? |
| sql.q.join-vs-subquery | JOIN vs subquery: which and when? |
| sql.q.join-vs-union | JOIN vs UNION? |
| sql.q.cte-vs-subquery | CTE vs subquery vs view? |
| sql.q.get-generated-id | How do you get the generated ID back after an INSERT (RETURNING)? |
| sql.q.autoincrement-vs-uuid | Auto-increment vs UUID as a primary key? |
| sql.q.types-of-functions | Scalar vs aggregate vs window functions? |
| sql.q.ntile-quartiles | How do you split rows into quartiles (NTILE)? |
| sql.q.window-vs-group-by | When do you use a window function instead of GROUP BY? |
| sql.q.month-over-month-growth | Compute month-over-month growth (LAG) and retention. |
| sql.q.bought-all-products | Find customers who bought all products (relational division). |
| sql.q.types-of-indexes | What types of index exist (B-tree, hash, bitmap, full-text, partial)? |
| sql.q.plan-changed-overnight | Why can a query plan change overnight (table statistics)? |
| sql.q.buffer-pool | What are pages and the buffer pool, and why does memory vs disk matter? |
| sql.q.long-transactions-harm | Why are long-running transactions harmful? |
| sql.q.what-is-a-trigger | What is a trigger and when would you use one? |
| sql.q.grant-revoke | What do GRANT and REVOKE do? |
| sql.q.conformed-dimension | What is a conformed dimension? Degenerate dimension? |
| sql.q.connection-pooling | Why use a connection pool? |
| sql.q.types-of-joins | What are the types of joins in SQL? |
| sql.q.what-is-a-cursor | What is a cursor and why should you avoid it for set-based work? |
| sql.q.data-integrity | What is data integrity and how do constraints enforce it? |
| sql.q.pivot-rows-to-columns | How do you turn rows into columns (pivot) in SQL? |
| sql.q.sql-vs-mysql | What is the difference between SQL and MySQL? |
| sql.q.dbms-vs-rdbms | DBMS vs RDBMS? |
| sql.q.ddl-dml-dcl | DDL vs DML vs DCL vs TCL: what are they? |
| sql.q.isnull-vs-coalesce | ISNULL/IFNULL vs COALESCE? |
| sql.q.view-vs-table | View vs table: what is the difference? |

## Review notes
Final counts: 108 concepts (B 41 / I 55 / A 12); anim yes 58 (54%). Questions-only items: 55. Draft was 147 concepts (B 50 / I 72 / A 25), 85 animated (58%).
- Dropped: the two de.-owned pointers (row-vs-column-storage-pointer, etl-vs-elt).
- Merged: comparison-and-logical-operators into where-filtering; aliases into select-from; group-by-multiple-columns into group-by; why-join into inner-join; intersect-except into union-vs-union-all; er-diagrams into relationships; integer-division-and-rounding into casting; first-last-value into window-frames; nth-highest-value into rank-vs-dense-rank (Nth highest stays a fresher seed and a question item); selectivity-and-cardinality into index-cost-tradeoff; unique-and-composite-indexes into composite-index-order; commit-rollback-savepoint into what-is-a-transaction; optimistic-vs-pessimistic into locks-shared-exclusive; measure-types into grain; surrogate-keys-in-warehouses into SCD.
- Demoted to question-only (comparison/definition without moving parts, or senior-only): where-vs-group-by, rollup-cube, natural-using-join, join-vs-subquery, join-vs-union, cte-vs-subquery, returning-and-affected-rows, auto-increment-and-uuid, scalar-vs-aggregate-vs-window, ntile-percent-rank, window-vs-group-by, year-over-year-and-retention, relational-division, hash-bitmap-and-other-indexes, statistics-and-planner, pages-and-buffer-pool (cs owns the theory), long-transactions-and-bloat, triggers (folded into the stored-procedures concept title), temp-tables, schemas-and-users-permissions, conformed-and-degenerate-dimensions, connection-pooling.
- Kept sql.deadlocks as a short concept (very frequent fresher/mid question). sql.fact-table-types and sql.measure-style content stay in the owner domain because warehouse modelling is SQL-owned.
- Added question items for gaps in the fresher top 30: types of joins, cursors, data integrity, pivot, SQL vs MySQL, DBMS vs RDBMS, DDL/DML/DCL, ISNULL vs COALESCE, view vs table. Verified the other common fresher questions (WHERE vs HAVING, joins, keys, DELETE/TRUNCATE/DROP, normalization, UNION vs UNION ALL, indexes, views, ACID, NULL handling, subqueries, second-highest salary, duplicates, self join, SQL injection) map to concepts or question items.
- Reordering: case-expression moved to the reading module (conditional-aggregation needs it); null-in-aggregates-and-joins moved after group-by; anti-and-semi-join moved after exists-vs-in; upsert moved after the keys module (needs unique constraint); pagination moved after sargability. All prerequisites are earlier rows.
- Fresher fit: every B and I row has at least one (F or F/M) seed; M-only seeds were rewritten. A-level rows may stay M/S.
- Animation 45-60% met: definitions/comparisons (what-is-a-database, data types, constraints list, normalization overview, functions, views, OLTP definitions, SQL vs NoSQL, ACID isolation/durability) are no.
- Cross-domain id reconciliation for other drafts: sql.joins -> sql.inner-join / sql.left-join; sql.select-basics -> sql.select-from; sql.window-functions -> sql.window-functions-intro; sql.acid and sql.acid-transactions -> sql.acid-atomicity-consistency and sql.acid-isolation-durability; sql.primary-and-foreign-keys -> sql.primary-key and sql.foreign-key; sql.insert-update-delete -> sql.insert, sql.update, sql.delete; sql.star-vs-snowflake -> sql.star-schema and sql.snowflake-schema; sql.normalization-and-keys -> sql.normalization-overview and sql.candidate-super-keys; unchanged: sql.group-by, sql.views, sql.b-tree-index, sql.isolation-levels, sql.oltp-vs-olap, sql.fact-and-dimension-tables, sql.sql-vs-nosql.
- Prerequisites verified as a DAG over ids in this file, all earlier in the list; no external prerequisites.
