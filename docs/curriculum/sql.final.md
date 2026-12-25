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
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.what-is-a-database | What a database is and why not a spreadsheet | B | — | yes | What is a database? (F); DBMS vs database? (F) | — | A messy spreadsheet where two users overwrite each other vs a database serving both with rules, locks and queries [M] |
| sql.tables-rows-columns | Tables, rows and columns | B | sql.what-is-a-database | yes | What is a table, a row, a column? (F); What is a record vs a field? (F) | — | A grid fills in: header columns labelled, each row highlighted as one record, a cell as one field [S] |
| sql.what-is-sql | What SQL is (declarative, and its sub-languages DDL/DML/DQL/DCL/TCL) | B | sql.tables-rows-columns | yes | What is SQL? (F); DDL vs DML vs DCL? (F) | — | A request "show me X" goes to the database engine which decides how, and the five sub-languages sort into labelled buckets by example statements [S] |
| sql.relational-model | Relational databases and the relation between tables | B | sql.tables-rows-columns | yes | What is an RDBMS? (F); SQL vs MySQL? (F) | — | Two tables linked by matching id values with a connecting line, forming the relation [S] |
| sql.data-types | Data types (numbers, text, dates, booleans) | B | sql.tables-rows-columns | yes | CHAR vs VARCHAR? (F); INT vs FLOAT vs DECIMAL for money? (F/M) | — | Columns each get a type label; inserting a wrong-type value is rejected and decimal vs float money sums are compared [S] |

### M2 Reading data
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.select-from | SELECT and FROM | B | sql.tables-rows-columns | yes | What does SELECT * do and why avoid it? (F) | — | Columns are picked out of a table and slide into a result grid; SELECT * shows everything while named columns trim it [S] |
| sql.aliases | Column and table aliases (AS) | B | sql.select-from | yes | Can you use a column alias in WHERE? (F); Why alias tables in a join? (F) | — | AS renames a column header and a table short name in the result and in a join expression [S] |
| sql.where-filtering | WHERE: filtering rows, with AND/OR/NOT | B | sql.select-from | yes | What does WHERE do? (F) | — | Rows scan past a filter gate; only matching rows continue into the result [S] |
| sql.comparison-and-logical-operators | Comparison operators, AND/OR/NOT and precedence | B | sql.where-filtering | yes | What is the AND vs OR precedence trap? (F); `<>` vs `!=`? (F) | — | `a OR b AND c` evaluated with precedence brackets appearing, showing a wrong result without parentheses and the fix [S] |
| sql.in-between-like | IN, BETWEEN and LIKE | B | sql.where-filtering | yes | LIKE vs =? (F); Is BETWEEN inclusive? (F); What do % and _ mean? (F) | — | Three filter gates side by side: IN list, BETWEEN range with inclusive ends, LIKE pattern with % and _ wildcards [M] |
| sql.case-expression | CASE WHEN | B | sql.select-from | yes | How do you do if/else in SQL? (F) | — | Each row walks an if/else-if ladder and comes out with a computed label [S] |
| sql.order-by | ORDER BY: sorting results | B | sql.select-from | yes | Default sort order? Is row order guaranteed without ORDER BY? (F/M) | — | Rows reshuffle as a sort key is applied, ASC vs DESC, with a second tiebreak column [S] |
| sql.limit-offset | LIMIT/TOP/OFFSET | B | sql.order-by | yes | How do you get the top 5 rows? (F) | — | A window cuts the first N rows of the sorted result; OFFSET skips some first [S] |
| sql.distinct | DISTINCT: removing duplicate rows | B | sql.select-from | yes | DISTINCT vs GROUP BY? (F/M) | — | Duplicate result rows merge into one as the DISTINCT filter runs [S] |

### M3 NULL
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.null-meaning | What NULL is (unknown, not zero or empty string) | B | sql.where-filtering | yes | What is NULL? NULL vs 0 vs empty string? (F) | — | A table with a blank cell: NULL is shown as a question mark compared with 0 and an empty string [S] |
| sql.null-three-valued-logic | Three-valued logic: TRUE, FALSE, UNKNOWN | I | sql.null-meaning | yes | Why does `x = NULL` return nothing? (F); What does NULL = NULL give? (F/M) | — | Truth tables with a third UNKNOWN value; WHERE keeps only TRUE so `x = NULL` row vanishes [M] |
| sql.null-handling-functions | IS NULL, COALESCE, NULLIF, IFNULL | B | sql.null-meaning | yes | COALESCE vs IFNULL? (F); How do you replace NULL with 0? (F) | — | IS NULL test, COALESCE picks the first non-null, NULLIF turns a value into NULL, shown on a few rows [S] |

### M4 Aggregation and query order
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.aggregate-functions | COUNT, SUM, AVG, MIN, MAX | B | sql.select-from | yes | List the aggregate functions. (F); Aggregate vs scalar function? (F) | — | A column of numbers collapses into a single value as SUM, AVG, MIN, MAX, COUNT run [S] |
| sql.count-variants | COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col) | B | sql.aggregate-functions, sql.null-meaning | yes | COUNT(*) vs COUNT(column)? (F); Is COUNT(1) faster than COUNT(*)? (M) | — | The same column with NULLs and repeats: COUNT(*), COUNT(col) and COUNT(DISTINCT col) each tally differently [S] |
| sql.group-by | GROUP BY: one result row per group | B | sql.aggregate-functions | yes | What does GROUP BY do? (F); Why must non-aggregated columns be in GROUP BY? (F) | — | Rows sort into buckets by key and each bucket collapses into one output row [M] |
| sql.group-by-multiple-columns | Grouping by several columns and expressions | B | sql.group-by | yes | Group by two columns: how many groups do you get? (F) | — | Rows bucket by a pair of columns and the number of groups equals distinct pairs [S] |
| sql.null-in-aggregates-and-joins | NULL in aggregates, sorting, DISTINCT and NOT IN | I | sql.null-three-valued-logic, sql.group-by | yes | Does COUNT(*) count NULLs? (F); Why does NOT IN with a NULL return no rows? (M) | — | NULLs are skipped by SUM/AVG, grouped together by GROUP BY and sorted first or last; NOT IN with a NULL empties the result [M] |
| sql.having | HAVING: filtering groups | B | sql.group-by, sql.where-filtering | yes | WHERE vs HAVING? (F); Can you use HAVING without GROUP BY? (M) | — | Groups form first, then a second filter drops whole groups by aggregate value [S] |
| sql.where-vs-group-by | WHERE vs GROUP BY vs HAVING: filter rows, form groups, filter groups | B | sql.having | yes | WHERE vs GROUP BY? (F); Can WHERE use aggregates? (F) | — | Pipeline diagram: WHERE removes rows before bucketing, GROUP BY forms buckets, the aggregate in WHERE is blocked [S] |
| sql.logical-query-order | Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT | I | sql.having, sql.order-by, sql.select-from | yes | In what order does SQL execute a query? (F/M); Why can't WHERE use a SELECT alias? (F/M) | — | A table moves through stations FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT, showing why an alias is unavailable early [M] |
| sql.conditional-aggregation | Conditional aggregation: SUM(CASE ...) and pivoting | I | sql.group-by, sql.case-expression | yes | How do you pivot rows to columns without PIVOT? (M); Count rows per status in one query (F) | — | SUM(CASE ...) turns row labels into separate columns, a pivot appearing as the groups fill [M] |
| sql.rollup-cube | ROLLUP, CUBE and GROUPING SETS | A | sql.group-by | yes | How do you get subtotals and a grand total in one query? (F/M) | — | Group rows plus subtotal and grand-total rows appear as ROLLUP adds levels, then CUBE adds every combination [M] |
| sql.why-join | Why we join: related data in separate tables | B | sql.relational-model, sql.select-from | yes | Why do we need joins? (F); Why not keep everything in one table? (F) | — | Orders table holds only customer ids and customers table holds names; a question needs both so the tables are lined up [S] |

### M5 Joins
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.inner-join | INNER JOIN | B | sql.why-join | yes | What is an INNER JOIN? (F) | — | Two tables slide together matching on key; only rows with a partner survive [M] |
| sql.left-join | LEFT JOIN (and RIGHT JOIN as its mirror) | B | sql.inner-join | yes | INNER vs LEFT JOIN? (F); LEFT vs RIGHT JOIN? (F) | — | All left rows stay; unmatched ones get NULLs on the right; RIGHT JOIN is shown as the mirror [M] |
| sql.full-outer-join | FULL OUTER JOIN | I | sql.left-join | yes | What is a FULL OUTER JOIN and when use it? (F/M) | — | Both sides keep all rows; unmatched rows from either side show NULLs on the other [S] |
| sql.cross-join | CROSS JOIN and the Cartesian product | B | sql.inner-join | yes | What is a CROSS JOIN? What if you forget the ON clause? (F) | — | Every left row pairs with every right row, building a grid of 5x4 = 20 combinations [S] |
| sql.self-join | Self join (employee-manager) | I | sql.inner-join, sql.select-from | yes | What is a self join? Find employees earning more than their manager. (F/M) | — | One table appears twice with two aliases; employee rows link to their manager row [M] |
| sql.join-on-vs-where | ON vs WHERE in outer joins | I | sql.left-join, sql.where-filtering | yes | What happens to unmatched rows if you filter a LEFT JOIN in WHERE? (F); Filter in ON vs WHERE on a LEFT JOIN? (M) | — | A LEFT JOIN where a WHERE filter on the right table silently turns it into an inner join vs the same filter in ON [M] |
| sql.natural-using-join | NATURAL JOIN and USING (and why NATURAL is risky) | I | sql.inner-join | yes | JOIN ... ON vs USING vs NATURAL JOIN? (F/M) | — | Same query with ON, USING and NATURAL; NATURAL silently picks up a newly added same-named column and changes the result [S] |
| sql.join-duplicates-fanout | Why joins multiply rows (one-to-many fan-out) | I | sql.inner-join | yes | Why did my row count increase after a join? (F); What is one-to-many fan-out? (M) | — | One customer row joins with three order rows and the count of customer rows seems to triple [S] |

### M6 Subqueries, CTEs, set operations
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.subquery-basics | Subqueries (scalar, list, table) | B | sql.where-filtering, sql.aggregate-functions | yes | What is a subquery? (F); Where can a subquery appear? (F) | — | An inner query runs first and its result slots into the outer query's condition [S] |
| sql.correlated-subquery | Correlated vs uncorrelated subqueries | I | sql.subquery-basics | yes | Correlated vs non-correlated subquery? (F/M) | — | The inner query reruns for each outer row using that row's value, shown as a loop [M] |
| sql.exists-vs-in | EXISTS vs IN | I | sql.subquery-basics, sql.null-three-valued-logic | yes | IN vs EXISTS? (F/M); Why is NOT IN dangerous with NULLs? (M) | — | EXISTS stops at the first matching row while IN builds a list; a NULL in the list breaks NOT IN [M] |
| sql.anti-and-semi-join | Anti-join and semi-join: find rows with no match / any match | I | sql.left-join, sql.exists-vs-in | yes | Find customers with no orders. (F/M) | — | Left rows kept only if a match exists (semi) or none exists (anti), shown with LEFT JOIN IS NULL and EXISTS [M] |
| sql.join-vs-subquery | JOIN vs subquery for the same question | I | sql.inner-join, sql.subquery-basics | yes | JOIN vs subquery: which and when? (F/M) | — | One question (customers with orders) solved as a JOIN and as a subquery producing duplicate vs distinct rows [S] |
| sql.lateral-join | LATERAL joins (per-row subqueries) | A | sql.correlated-subquery, sql.inner-join | yes | Top 3 orders per customer without window functions (M); What is LATERAL? (M) | — | For each outer row a small subquery (its top 3 orders) runs and results are stitched alongside [M] |
| sql.cte | CTEs: WITH clauses | I | sql.subquery-basics | yes | What is a CTE? (F/M) | — | A named temporary result is defined at the top and then referenced twice below, like a labelled sticky note [S] |
| sql.recursive-cte | Recursive CTEs (hierarchies) | A | sql.cte | yes | How do you walk an org chart in SQL? (M); What is a recursive CTE? (F/M) | — | An org chart expands one level per iteration, stacking boss rows then reports until nothing new is found [M] |
| sql.union-vs-union-all | UNION and UNION ALL | B | sql.select-from, sql.distinct | yes | UNION vs UNION ALL? (F) | — | Two result stacks are appended; UNION removes duplicates while UNION ALL keeps them [S] |
| sql.intersect-except | INTERSECT and EXCEPT | I | sql.union-vs-union-all | yes | How do you find rows in A that are not in B? (F/M); INTERSECT vs INNER JOIN? (M) | — | Two result sets as circles: INTERSECT keeps the overlap, EXCEPT keeps left-only rows [S] |
| sql.join-vs-union | JOIN vs UNION | B | sql.inner-join, sql.union-vs-union-all | yes | JOIN vs UNION? (F) | — | JOIN glues tables sideways by key (more columns), UNION stacks them vertically (more rows) [S] |

### M7 Changing data and structure
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.insert | INSERT (single, multi-row, INSERT ... SELECT) | B | sql.tables-rows-columns | yes | How do you copy rows from one table into another? (F) | — | New rows slide into a table, including a multi-row insert and an INSERT ... SELECT copy from another table [S] |
| sql.update | UPDATE (and the missing WHERE disaster) | B | sql.where-filtering | yes | What happens if UPDATE has no WHERE? (F) | — | A SET change applies to each row matching WHERE; with WHERE missing every row changes [S] |
| sql.delete | DELETE | B | sql.where-filtering | yes | DELETE vs WHERE-less DELETE? (F) | — | Matching rows are removed one by one; the same statement without WHERE empties the table [S] |
| sql.create-alter-table | CREATE, ALTER and DROP TABLE | B | sql.data-types | yes | How do you add a column to a table? (F) | — | A table is defined with columns, then ALTER adds a column and DROP removes the table [S] |
| sql.temp-tables | Temporary tables | I | sql.create-alter-table, sql.cte | yes | What is a temporary table and when is it better than a CTE? (F/M) | — | A scratch table exists for the session while a CTE exists for a single statement; both vanish at their end [S] |
| sql.delete-vs-truncate-vs-drop | DELETE vs TRUNCATE vs DROP | B | sql.delete, sql.create-alter-table | yes | DELETE vs TRUNCATE vs DROP? (F); Can TRUNCATE be rolled back? (M) | — | Three actions on one table: DELETE removes rows logged one by one, TRUNCATE empties fast, DROP removes the table itself [M] |
| sql.returning-and-affected-rows | RETURNING and checking affected rows | I | sql.update, sql.insert | yes | How do you get the generated ID back after INSERT? (F/M); How do you know how many rows an UPDATE changed? (F) | — | An INSERT returns the generated id through RETURNING and an UPDATE reports how many rows it touched [S] |

### M8 Keys and constraints
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.primary-key | Primary key | B | sql.tables-rows-columns | yes | What is a primary key? (F); Can a PK be NULL? (F) | — | Each row gets a unique non-null identity badge; inserting a duplicate or NULL key is rejected [S] |
| sql.foreign-key | Foreign key and referential integrity | B | sql.primary-key | yes | What is a foreign key? (F); Primary vs foreign key? (F) | — | A child row points at a parent key; inserting a child with a missing parent is blocked [S] |
| sql.fk-on-delete-actions | ON DELETE CASCADE / SET NULL / RESTRICT | I | sql.foreign-key | yes | What does ON DELETE CASCADE do? (F/M) | — | Deleting a parent row triggers CASCADE (children vanish), SET NULL (children orphaned) or RESTRICT (delete blocked) [M] |
| sql.unique-constraint | UNIQUE constraint | B | sql.primary-key | yes | Primary key vs unique key? (F); Can a UNIQUE column hold several NULLs? (M) | — | A second row with the same value is rejected; multiple NULLs pass [S] |
| sql.not-null-check-default | NOT NULL, CHECK and DEFAULT | B | sql.null-meaning | yes | List the SQL constraints. (F) | — | Inserts hit three guards: NOT NULL rejects blanks, CHECK rejects bad values, DEFAULT fills missing ones [S] |
| sql.candidate-super-keys | Candidate, super, alternate and composite keys | I | sql.primary-key, sql.unique-constraint | yes | Candidate key vs primary key? (F); What is a composite key? (F) | — | A table's columns are scanned for sets that uniquely identify rows: super keys, minimal candidate keys, the chosen primary key [M] |
| sql.natural-vs-surrogate-key | Natural vs surrogate keys | I | sql.primary-key | yes | Surrogate vs natural key? (F/M) | — | A natural key (email) changes and breaks references while a meaningless surrogate id stays stable [S] |
| sql.auto-increment-and-uuid | Auto-increment IDs vs UUIDs (and sequences) | I | sql.primary-key | yes | Auto-increment vs UUID as a primary key? (F/M); What is a sequence? (F) | — | Sequential ids climb 1,2,3 while UUIDs appear random; inserts in an index land at the end vs scattered [S] |

### M9 Normalization and schema design
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.data-redundancy-anomalies | Redundancy and insert/update/delete anomalies | B | sql.primary-key | yes | Why not store everything in one big table? (F) | — | One big table with repeated customer data: an update touches many rows, a delete loses facts, an insert is impossible [M] |
| sql.relationships-one-many-many | Relationships (1:1, 1:N, M:N) | B | sql.foreign-key | yes | How do you model many-to-many? (F) | — | 1:1, 1:N and M:N drawn with crow's feet, and the M:N split through a junction table [M] |
| sql.er-diagrams | Entity-relationship diagrams | B | sql.relationships-one-many-many | yes | What is an ER diagram? (F); How do you turn an ER diagram into tables? (F) | — | A scenario becomes boxes (entities), attributes and lines with cardinality marks, then maps to tables [S] |
| sql.first-normal-form | First normal form (1NF) | B | sql.data-redundancy-anomalies | yes | What is 1NF? (F) | sql.normalization-and-keys (planned; split) | A cell holding a list of phones is split into one value per row [S] |
| sql.second-normal-form | Second normal form (2NF) and partial dependency | I | sql.first-normal-form, sql.candidate-super-keys | yes | What is 2NF? (F) | sql.normalization-and-keys (split) | A column depending on only part of a composite key is moved into its own table [M] |
| sql.third-normal-form | Third normal form (3NF) and BCNF | I | sql.second-normal-form | yes | What is 3NF? 3NF vs BCNF? (F/M) | sql.normalization-and-keys (split) | A column depending on a non-key column (zip to city) is pulled out; BCNF extends the rule [M] |
| sql.normalization-overview | Normalization: what it is and why | B | sql.data-redundancy-anomalies | yes | What is normalization? (F); Advantages/disadvantages? (F) | sql.normalization-and-keys (split) | The same wide table is decomposed step by step through 1NF, 2NF and 3NF into linked small tables [M] |
| sql.denormalization | Denormalization and when it is right | I | sql.third-normal-form | yes | Normalization vs denormalization? (F/M) | sql.normalization-and-keys (split) | A normalized join needed for every read vs one wide table with duplicated fields, showing the faster read and the update burden [S] |

### M10 Everyday functions and expressions
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.string-functions | String functions (concat, substring, trim, upper) | B | sql.select-from | yes | How do you extract part of a string? (F) | — | A string is cut, trimmed, upper-cased and joined, with each function's input and output shown [S] |
| sql.date-time-functions | Date and time: extract, truncate, intervals | I | sql.data-types | yes | Find rows from the last 7 days. (F/M) | — | A calendar highlights the last 7 days, EXTRACT picks a month, an interval is added to a date [S] |
| sql.casting-and-implicit-conversion | CAST and implicit conversion | I | sql.data-types | yes | What does CAST do? (F); Why does 5/2 return 2? (F); Why can comparing a string with a number be slow or wrong? (M) | — | 5/2 gives 2 until a CAST makes one side decimal; comparing text to number makes an index unusable [S] |
| sql.integer-division-and-rounding | Integer division, ROUND and DECIMAL precision | I | sql.data-types | yes | Why does 5/2 return 2? (F); ROUND vs CEIL vs FLOOR? (F) | — | Integer division truncates, DECIMAL keeps exact digits and ROUND shows its tie rule [S] |

### M11 Window functions
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.window-functions-intro | Window functions: OVER() | I | sql.group-by | yes | What is a window function? (F/M); GROUP BY vs window function? (F/M) | — | GROUP BY collapses rows while OVER() keeps every row and adds the aggregate beside it [M] |
| sql.scalar-vs-aggregate-vs-window-functions | Scalar vs aggregate vs window functions | I | sql.aggregate-functions, sql.window-functions-intro | yes | What types of SQL functions are there? (F) | — | One input table run through each kind: scalar per row, aggregate to one row, window per row with context [S] |
| sql.partition-by | PARTITION BY | I | sql.window-functions-intro | yes | What does PARTITION BY do? (F/M) | — | Rows split into colour-coded partitions and the window calculation restarts in each [S] |
| sql.row-number | ROW_NUMBER | I | sql.partition-by, sql.order-by | yes | What does ROW_NUMBER do? (F/M) | — | Rows within each partition get 1,2,3 numbers in the order given [S] |
| sql.rank-vs-dense-rank | RANK vs DENSE_RANK vs ROW_NUMBER (Nth highest) | I | sql.row-number | yes | RANK vs DENSE_RANK? (F/M); Third-highest salary? (F/M) | — | Tied scores shown with RANK skipping a number, DENSE_RANK not, ROW_NUMBER breaking ties arbitrarily [M] |
| sql.nth-highest-value | Second and Nth highest value (three ways) | I | sql.order-by, sql.rank-vs-dense-rank | yes | Find the 2nd highest salary. (F); Third-highest salary without window functions? (F/M) | q:sql.q.second-highest-salary (promoted) | Find the 2nd highest salary by a DENSE_RANK filter vs a subquery vs OFFSET, each on the same data [M] |
| sql.ntile-percent-rank | NTILE, PERCENT_RANK and CUME_DIST | A | sql.rank-vs-dense-rank | yes | How do you split rows into quartiles? (M) | — | Rows are divided into four NTILE buckets and PERCENT_RANK shown as a position on a 0-1 line [S] |
| sql.median-and-percentiles | Median and percentiles | I | sql.ntile-percent-rank, sql.group-by | yes | How do you compute the median in SQL? (F/M) | — | Sorted values with the middle marked; PERCENTILE_CONT interpolates between two neighbours [S] |
| sql.lag-lead | LAG and LEAD | I | sql.partition-by | yes | Compare each row with the previous one (LAG). (F/M) | — | Each row reaches up to the previous row (LAG) or down to the next (LEAD) to compute a difference [S] |
| sql.running-totals | Running totals and cumulative aggregates | I | sql.partition-by | yes | How do you compute a running total? (F/M) | — | A cumulative sum bar grows row by row as the window frame extends from the start [S] |
| sql.window-vs-group-by | Window function vs GROUP BY plus join | I | sql.window-functions-intro, sql.inner-join, sql.group-by | yes | When do you use a window function instead of GROUP BY? (F/M) | — | The same report built with GROUP BY plus a join back vs one window function, showing the simpler route [S] |
| sql.window-frames | Window frames and moving averages | A | sql.running-totals | yes | 7-day moving average? (M); Why does LAST_VALUE return the current row? (S) | — | A frame box (ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) slides down the rows producing a moving average [M] |
| sql.first-last-value | FIRST_VALUE, LAST_VALUE and the default-frame trap | A | sql.window-frames | yes | Why does LAST_VALUE return the current row? (M/S) | — | LAST_VALUE with the default frame returns the current row; extending the frame to UNBOUNDED FOLLOWING fixes it [S] |

### M12 Query patterns
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.find-duplicates | Find and remove duplicate rows | B | sql.group-by, sql.having | yes | Find duplicate emails. (F); Delete duplicates keeping one. (F/M) | — | GROUP BY HAVING COUNT>1 flags repeated emails, then ROW_NUMBER keeps one copy and deletes the rest [M] |
| sql.upsert | Upsert: INSERT ... ON CONFLICT / MERGE | I | sql.insert, sql.unique-constraint | yes | How do you insert a row, or update it if it already exists? (F/M) | — | Insert row hits an existing key: ON CONFLICT turns the insert into an update instead of failing [S] |
| sql.top-n-per-group | Top-N per group | I | sql.row-number | yes | Top 3 salaries per department. (F/M) | — | Rows are numbered within each department and only ranks 1-3 are kept [M] |
| sql.relational-division | Relational division: "customers who bought all products" | A | sql.group-by, sql.having | yes | Find students enrolled in all courses. (M); Customers who bought every product? (M) | q:sql.q.bought-all-products (promoted) | Customers vs the set of all products: a customer survives only if their distinct product count equals the total [M] |
| sql.gaps-and-islands | Gaps and islands (consecutive runs) | A | sql.row-number, sql.lag-lead | yes | Longest streak of consecutive login days. (M) | — | Consecutive dates minus ROW_NUMBER produce a constant group key which marks each streak [M] |
| sql.sessionization | Sessionization: cutting events into sessions by gaps | A | sql.gaps-and-islands, sql.lag-lead | yes | Split user events into sessions after 30 minutes of inactivity. (M) | — | Event timestamps per user are cut into sessions wherever the gap exceeds 30 minutes using LAG and a running sum [M] |
| sql.date-spine-and-missing-rows | Filling missing dates/rows (date spine) | I | sql.left-join, sql.cte | yes | Show 0 for days with no sales. (F/M) | — | A generated calendar is LEFT JOINed to sales so days without sales appear with zero [S] |
| sql.year-over-year-and-retention | Year-over-year change, cohorts and retention | A | sql.lag-lead, sql.cte | yes | Compute month-over-month growth. (F/M); What is cohort retention? (M) | q:sql.q.month-over-month-growth (promoted) | Month rows are compared with the same month last year using LAG, and a cohort grid shows return rates [M] |

### M13 Indexes
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.what-is-an-index | What an index is (the book index analogy) | B | sql.where-filtering | yes | What is an index and why use it? (F) | — | A book's back-of-book index jumps to a page while a table scan reads every page [S] |
| sql.b-tree-index | How a B-tree index finds a row | I | sql.what-is-an-index | yes | How does an index speed up search? (F/M) | sql.b-tree-index (planned) | A search descends a shallow tree root to leaf, narrowing the range at each level [M] |
| sql.unique-and-composite-indexes | Unique indexes and multi-column unique keys | I | sql.b-tree-index, sql.unique-constraint | yes | How does the database enforce UNIQUE? (F/M); What is a unique index? (F) | — | A unique index rejects a duplicate pair on insert while allowing the same value in one column alone [S] |
| sql.index-cost-tradeoff | Cost of indexes: why not index everything | I | sql.what-is-an-index | yes | Why not index every column? (F/M) | — | Each insert must also update every index, shown as extra writes, against the read speed gain [S] |
| sql.selectivity-and-cardinality | Selectivity and cardinality | I | sql.what-is-an-index | yes | Why does indexing a low-cardinality column rarely help? (F/M); What is cardinality? (F) | — | A low-cardinality column (gender) leaves a huge match set while a unique column leaves one, showing which index helps [S] |
| sql.clustered-vs-nonclustered | Clustered vs non-clustered index | I | sql.b-tree-index, sql.primary-key | yes | Clustered vs non-clustered index? (F/M) | — | The table rows themselves sorted by the clustered key vs a separate pointer list for non-clustered [M] |
| sql.composite-index-order | Composite indexes and column order (leftmost prefix) | I | sql.b-tree-index | yes | What is a composite index? (F); Index on (a,b): does `WHERE b=1` use it? (M) | sql.composite-index-order (planned) | A phone book sorted by (last, first): searching last name works, searching first name alone does not [M] |
| sql.covering-index | Covering indexes and index-only scans | A | sql.composite-index-order | yes | What is a covering index? (M) | — | The query is answered from index entries alone without visiting the table [S] |
| sql.hash-bitmap-and-other-indexes | Hash, bitmap, full-text and partial indexes | A | sql.b-tree-index | yes | What types of index exist? (F/M); When would you use a hash index? (M) | q:sql.q.types-of-indexes (promoted) | Hash index jumps straight on equality but fails a range; bitmap marks rows with bit strings; partial index covers a subset [M] |
| sql.sargability | Why an index is not used (sargability) | I | sql.b-tree-index | yes | Why is my indexed query still slow? (F); Why does `WHERE YEAR(d)=2024` not use an index? (M) | sql.sargability (planned) | A function wrapped around the column defeats the index while the rewritten range condition uses it [M] |
| sql.pagination | Pagination: OFFSET vs keyset | I | sql.limit-offset, sql.order-by | yes | How do you paginate results? (F); Why is OFFSET slow on page 10,000? (M) | — | OFFSET scans and discards N rows each page while keyset jumps from the last seen key [M] |

### M14 How a query runs
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.query-lifecycle | Parse, plan, execute: the journey of a query | I | sql.logical-query-order | yes | What happens when you run a SQL query? (F); Parse, plan, execute: what does each do? (M) | sql.query-execution (planned) | A query text passes parse, plan and execute stations producing a tree and then rows [M] |
| sql.full-scan-vs-index-scan | Full table scan vs index scan | I | sql.b-tree-index | yes | What is a full table scan? (F); When does the database choose a full scan over an index? (M) | — | A scanner reading all pages vs an index lookup touching a few, with the planner choosing by selectivity [M] |
| sql.pages-and-buffer-pool | Pages and the buffer pool | A | sql.full-scan-vs-index-scan | yes | Why is memory vs disk the cost that matters? (F/M); What is a buffer pool? (M) | q:sql.q.buffer-pool (promoted); cs.* links here | Table pages are read from disk into a memory cache; repeated reads hit memory, a miss goes to disk [M] |
| sql.explain-analyze | Reading EXPLAIN / EXPLAIN ANALYZE | I | sql.full-scan-vs-index-scan | yes | How do you find out why a query is slow? (F); What does EXPLAIN show? (M) | sql.explain-analyze (planned) | An EXPLAIN plan tree is annotated with estimated vs actual rows and time, pointing at the slow node [M] |
| sql.statistics-and-planner | Table statistics and why plans go wrong | A | sql.explain-analyze | yes | Why can a query plan change overnight? (F/M) | q:sql.q.plan-changed-overnight (promoted) | Stale statistics make the planner underestimate rows and pick a bad plan; refreshing statistics changes the plan [M] |
| sql.join-algorithms | Nested loop, hash and merge joins | A | sql.explain-analyze, sql.inner-join | yes | How does the database execute a join? (M); Nested loop vs hash join? (S) | sql.join-algorithms (planned) | Nested loop probes row by row, hash join builds a hash table then probes, merge join walks two sorted inputs [M] |
| sql.query-optimization-checklist | Slow-query checklist (select only needed columns, filter early, index, avoid N+1) | I | sql.explain-analyze, sql.sargability | yes | How do you optimize a slow query? (F/M) | — | A slow query is improved step by step: select fewer columns, filter earlier, add an index, with timings dropping [M] |
| sql.n-plus-one | The N+1 query problem | I | sql.inner-join, sql.subquery-basics | yes | What is the N+1 query problem and how do you avoid it? (F/M) | — | One query for parents then N queries for children as a flood of round trips vs a single joined query [S] |

### M15 Transactions and ACID
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.what-is-a-transaction | Transactions: what they are and why | B | sql.update | yes | What is a transaction? (F) | — | Two statements bundled in a box that either both apply or neither, with the bank-transfer example [S] |
| sql.commit-rollback-savepoint | COMMIT, ROLLBACK, SAVEPOINT and autocommit | B | sql.what-is-a-transaction | yes | COMMIT vs ROLLBACK vs SAVEPOINT? (F); What is autocommit? (F) | — | A timeline: BEGIN, change, SAVEPOINT, more change, ROLLBACK TO the savepoint, COMMIT [S] |
| sql.acid-atomicity-consistency | Atomicity and consistency | I | sql.what-is-a-transaction | yes | What is ACID? (F/M) | sql.acid-transactions (planned; split) | A crash midway undoes the half-done transfer (atomic) and a rule violation is refused (consistent) [M] |
| sql.acid-isolation-durability | Isolation and durability | I | sql.acid-atomicity-consistency | yes | Explain each ACID property with an example. (F/M) | sql.acid-transactions (split) | Two concurrent transactions each see their own view; a committed change survives a restart [M] |
| sql.wal-and-durability | Write-ahead log: how commits survive a crash | A | sql.acid-isolation-durability, sql.pages-and-buffer-pool | yes | How does a database guarantee durability after a crash? (M) | sql.wal-and-durability (planned; cs link) | A change is first appended to a log on disk, then data pages update later; after a crash the log is replayed [M] |

### M16 Concurrency
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.concurrency-anomalies | Dirty, non-repeatable and phantom reads; lost update | I | sql.acid-isolation-durability | yes | What is a dirty read? (F/M); Non-repeatable vs phantom read? (M) | — | Two transactions interleave on a timeline producing a dirty read, non-repeatable read, phantom row and lost update in turn [L] |
| sql.isolation-levels | The four isolation levels | I | sql.concurrency-anomalies | yes | List the isolation levels and what each prevents. (F/M) | sql.isolation-levels (planned) | A grid of four levels against the anomalies they prevent, with a timeline replayed under each [M] |
| sql.write-skew | Write skew and serializable isolation | A | sql.isolation-levels | yes | What is write skew and which isolation level prevents it? (S) | — | Two transactions each check "someone else is on call" and both go off call, breaking a rule; serializable blocks one [M] |
| sql.locks-shared-exclusive | Locks and SELECT FOR UPDATE | I | sql.what-is-a-transaction | yes | What is a row lock? (F/M); Optimistic vs pessimistic locking? (M) | — | A row locked with FOR UPDATE makes a second transaction wait in line; shared locks coexist [M] |
| sql.optimistic-vs-pessimistic-locking | Optimistic vs pessimistic locking | I | sql.locks-shared-exclusive | yes | Optimistic vs pessimistic locking? (F/M) | — | Pessimistic locks the row first while optimistic checks a version number at write time and retries on conflict [M] |
| sql.deadlocks | Deadlocks: how they form and how to avoid | I | sql.locks-shared-exclusive | yes | What is a deadlock and how do you prevent it? (F/M) | sql.deadlocks (question-only per priorities; kept here as a short concept) | Two transactions each hold one lock and wait for the other's, drawn as a cycle that the database breaks by aborting one [M] |
| sql.mvcc | MVCC: readers do not block writers | A | sql.isolation-levels | yes | What is MVCC and why do readers not block writers? (M) | sql.mvcc (planned) | Each update writes a new row version; readers keep reading the old snapshot while the writer works [M] |
| sql.long-transactions-and-bloat | Long transactions, dead rows and vacuum | A | sql.mvcc | yes | Why are long-running transactions harmful? (F/M) | q:sql.q.long-transactions-harm (promoted) | An open old transaction keeps dead row versions alive so the table grows until vacuum can clean it [M] |

### M17 Reusable objects
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.views | Views and materialized views | I | sql.select-from | yes | View vs table? (F); View vs materialized view? (M) | — | A saved query appears as a virtual table recomputed on each read, versus a materialized view storing a snapshot [S] |
| sql.cte-vs-subquery | CTE vs subquery vs temp table vs view | I | sql.cte, sql.views, sql.temp-tables | yes | CTE vs subquery? (F/M); CTE vs temp table? (F/M) | q:sql.q.cte-vs-subquery, q:sql.q.cte-vs-temp-table (promoted) | One query written four ways (subquery, CTE, temp table, view) with where each lives and how long it lasts [M] |
| sql.stored-procedures-vs-functions | Stored procedures and functions | I | sql.what-is-sql | yes | Stored procedure vs function? (F/M); What is a trigger? (F) | — | A procedure called as a step (may change data) vs a function used inside a query (returns a value) [S] |
| sql.triggers | Triggers | I | sql.insert, sql.update | yes | What is a trigger? (F); When would you use one? (F/M) | q:sql.q.what-is-a-trigger (promoted) | An INSERT on one table automatically fires a trigger that writes an audit row [S] |
| sql.cursors | Cursors and set-based thinking | I | sql.what-is-sql | yes | What is a cursor? (F); Why avoid cursors for set work? (F/M) | q:sql.q.what-is-a-cursor (promoted) | Row-by-row fetch loop taking many steps vs one set-based statement doing the whole job at once [S] |
| sql.sql-injection | SQL injection and parameterized queries | I | sql.what-is-sql | yes | What is SQL injection and how to prevent it? (F/M) | — | User text containing a quote rewrites the query's meaning; a parameterized query keeps it as plain data [M] |
| sql.schemas-and-users-permissions | Schemas, users, GRANT and REVOKE | I | sql.what-is-sql | yes | What does GRANT do? (F); What is a schema? (F) | q:sql.q.grant-revoke (promoted) | A GRANT opens a door for one user on one table, REVOKE closes it, and a schema groups tables [S] |

### M18 Warehouse modelling (owner for de. overlap)
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.oltp-vs-olap | OLTP vs OLAP | B | sql.normalization-overview | yes | OLTP vs OLAP? (F/M) | — (de.* links here) | Many tiny writes per second on one side, a few huge scans on the other, with the row and column shapes of each [M] |
| sql.data-warehouse-basics | Data warehouse, data mart, data lake | I | sql.oltp-vs-olap | yes | What is a data warehouse? Warehouse vs database? (F/M) | — | Several operational sources flow into a central warehouse, smaller marts hang off it and a lake holds raw files [S] |
| sql.fact-and-dimension-tables | Fact vs dimension tables | I | sql.oltp-vs-olap, sql.foreign-key | yes | Fact vs dimension table? (F/M) | — | A central fact table of numbers with foreign keys to descriptive dimension tables around it [M] |
| sql.grain-of-a-fact-table | Grain of a fact table | I | sql.fact-and-dimension-tables | yes | What is the grain of a fact table? (F/M); Why can you not sum account balances across time? (M) | — | The same sales fact at order-line vs daily grain showing row counts and what a question can ask [S] |
| sql.measure-types | Additive, semi-additive and non-additive measures | I | sql.grain-of-a-fact-table | yes | Why can you not sum account balances across time? (F/M) | — | Sales sum across time and stores (additive) while an account balance can be summed across accounts but not over time (semi-additive) [S] |
| sql.star-schema | Star schema | I | sql.fact-and-dimension-tables | yes | What is a star schema? (F/M) | — | A star drawn with one fact in the middle and dimensions as points, with a query joining just one hop [S] |
| sql.surrogate-keys-in-warehouses | Surrogate keys in dimensions | I | sql.star-schema, sql.natural-vs-surrogate-key | yes | Why use surrogate keys in a warehouse? (F/M) | — | Dimension rows get warehouse-owned integer keys so source key changes and history rows do not break facts [S] |
| sql.snowflake-schema | Snowflake schema and star vs snowflake | I | sql.star-schema | yes | Star vs snowflake schema? (F/M) | — | The star's dimensions are normalised into sub-tables, adding join hops, side by side with the star [S] |
| sql.conformed-and-degenerate-dimensions | Conformed, degenerate and junk dimensions | A | sql.star-schema | yes | What is a conformed dimension? (F/M); What is a degenerate dimension? (M) | q:sql.q.conformed-dimension (promoted) | One shared date dimension serves two fact tables (conformed); an order number kept inside the fact (degenerate) [S] |
| sql.slowly-changing-dimensions | SCD Types 1, 2 and 3 | A | sql.fact-and-dimension-tables, sql.natural-vs-surrogate-key | yes | What is a slowly changing dimension? (F/M); Type 1 vs Type 2? (M) | — | A customer moves city: Type 1 overwrites, Type 2 adds a new dated row, Type 3 adds a previous-value column [M] |
| sql.fact-table-types | Transaction, periodic snapshot and accumulating fact tables | A | sql.grain-of-a-fact-table | yes | Types of fact tables? (M) | — | Three fact tables for the same business: one row per event, one per period snapshot, one updated row per process [M] |

### M19 Scale
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sql.partitioning | Table partitioning | A | sql.b-tree-index | yes | What is partitioning and why use it? (M) | — | A big table split into date ranges, and a query touching only the relevant partitions [S] |
| sql.replication-basics | Replication: primary and replicas, read scaling | A | sql.what-is-a-transaction | yes | What is database replication? (F/M) | — | Writes go to the primary and stream to read replicas which serve reads, with a small lag [M] |
| sql.connection-pooling | Connection pooling | I | sql.what-is-a-transaction | yes | Why use a connection pool? (F/M) | q:sql.q.connection-pooling (promoted) | Many clients borrow a few pre-opened connections from a pool instead of each opening their own [S] |
| sql.sharding-intro | Sharding vs partitioning vs replication | A | sql.partitioning, sql.replication-basics | yes | Sharding vs partitioning vs replication? (M/S) | — (sd.* owns the distributed treatment) | Rows split across several servers by key, shown next to partitioning on one server and replication copies [M] |
| sql.sql-vs-nosql | SQL vs NoSQL: when each fits | I | sql.relational-model | yes | SQL vs NoSQL: when does each fit? (F/M) | — | The same data as joined rows vs one nested document, with a query on each [M] |

## Counts
Total concepts: 150. Level B: 49, I: 76, A: 25. Animated (anim yes): 150 (100%); anim no: 0. Questions-only items: 31. (Revised under the 2026-12-03 owner overrides: no cap, 100% animated.)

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
| sql.q.delete-with-join | How do you delete rows using a join? |
| sql.q.alias-in-where | Can you use a column alias in WHERE? |
| sql.q.like-vs-ilike | LIKE vs ILIKE vs = for strings? |
| sql.q.null-in-unique | Can a UNIQUE column have multiple NULLs? |
| sql.q.employees-above-manager | Employees earning more than their manager. |
| sql.q.customers-no-orders | Customers who never ordered. |
| sql.q.cartesian-row-count | Table A has 5 rows, B has 4: how many rows does a CROSS JOIN return? What about LEFT JOIN with no matches? |
| sql.q.types-of-joins | What are the types of joins in SQL? |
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

## Override revision (2026-12-03 owner overrides)
Rules applied: no concept ceiling; anim = yes for every concept with an `animation idea` column and size tag ([S] under 1 min, [M] 1-3 min, [L] 3+ min used once for sql.concurrency-anomalies, which could be split if the owner prefers).
- Restored as concepts (merged or demoted only for the cap / 60% target): aliases, comparison-and-logical-operators, group-by-multiple-columns, where-vs-group-by, rollup-cube, why-join, natural-using-join, join-vs-subquery, intersect-except, join-vs-union, temp-tables, returning-and-affected-rows, auto-increment-and-uuid, er-diagrams, integer-division-and-rounding, scalar-vs-aggregate-vs-window-functions, nth-highest-value, ntile-percent-rank, window-vs-group-by, first-last-value, relational-division, year-over-year-and-retention, selectivity-and-cardinality, unique-and-composite-indexes, hash-bitmap-and-other-indexes, pages-and-buffer-pool, statistics-and-planner, commit-rollback-savepoint, optimistic-vs-pessimistic-locking, long-transactions-and-bloat, triggers, cte-vs-subquery, schemas-and-users-permissions, measure-types, surrogate-keys-in-warehouses, conformed-and-degenerate-dimensions, connection-pooling.
- Still not restored (owned elsewhere, as before): row-vs-column-storage-pointer and etl-vs-elt (de.* owns them).
- Added (senior-valued, atomic): sql.lateral-join, sql.median-and-percentiles, sql.sessionization, sql.write-skew, sql.cursors (promoted from the cursor question).
- Question items promoted to concepts and removed from the Questions-only list: rollup-subtotals, on-vs-using-vs-natural, join-vs-subquery, join-vs-union, cte-vs-subquery, cte-vs-temp-table, get-generated-id, autoincrement-vs-uuid, types-of-functions, ntile-quartiles, window-vs-group-by, month-over-month-growth, bought-all-products, types-of-indexes, plan-changed-overnight, buffer-pool, long-transactions-harm, what-is-a-trigger, grant-revoke, conformed-dimension, connection-pooling, what-is-a-cursor, where-vs-group-by, second-highest-salary. Genuine definition/comparison Q&A stays question-only.
- Retitled (ids unchanged) where a merged topic was split back out: inner-join, union-vs-union-all, relationships-one-many-many, casting-and-implicit-conversion, window-frames, index-cost-tradeoff, composite-index-order, locks-shared-exclusive, stored-procedures-vs-functions, grain-of-a-fact-table, slowly-changing-dimensions, what-is-a-transaction.
- Prerequisites remain a DAG over ids earlier in the list. Earlier Review notes are superseded where they conflict (animation target, merges, counts).
- Final: 150 concepts (B 49 / I 76 / A 25); anim yes 150.

## Lesson style (set by the first SQL lessons, 2026-12-05)
Keep later SQL lessons consistent with the first 27:
- Example data: the small shop is the default: `customers(id, name, city)` (1 Asha Pune, 2 Ben London, 3 Chen Pune, 4 Dana Austin) and `orders(id, customer_id, amount NUMERIC(10,2), ordered_on DATE)` (101/1/30.00/2026-01-05, 102/3/12.50/2026-01-07, 103/1/8.00/2026-02-11, 104/2/45.00/2026-02-14). `employees(id, name, dept, salary, manager_id)` is used where departments/managers make the point (grouping, self-joins). Add extra rows only for the lesson's own point.
- Engine: PostgreSQL behaviour; `assumes` is "standard SQL (PostgreSQL)". Verify against PostgreSQL, not SQLite, where they differ (type checks, aliases in WHERE, NULL sort order, ROLLUP/CUBE). Copy error text exactly from PostgreSQL.
- Code: keywords UPPERCASE, lowercase plural snake_case tables, one clause per line, statements end with `;`.
- Layout: query `CodeBlock` (`lang="sql"`) top-left; stored table `Table` labelled "<name> (stored table)" top-right; result `Table` labelled "result (temporary)". Rows/cols act in accent; passing rows success; rejected rows and errors danger (errors as a mono danger `Label` near the bottom).
- Query order: reuse the row of four mono boxes FROM → WHERE → SELECT → ORDER BY (SELECT in accent) from `sql.aliases` for order-of-evaluation points.
- A predict checkpoint sits on the step that reveals the answer (the player shows the question before entering that step).

## Change log
Every change to this list after it was finalised: new concepts, changed prerequisites, retired rows. Newest last. Sessions read this before building.
- 2026-12-05: Added the "Lesson style" section above after the first 27 SQL concepts were built.
- 2026-12-06: `sql.select-from` retitled "SELECT, FROM and column aliases" → "SELECT and FROM" (aliases are their own concept, `sql.aliases`; id unchanged).
- 2026-12-06: `sql.temp-tables` prereqs + `sql.cte` (the lesson's core comparison is temp table vs CTE).
- 2026-12-06: `assumes` unified to "standard SQL (PostgreSQL)" across SQL lessons (except the database-agnostic intro lessons and `sql.data-types`, which is PostgreSQL-specific).
- 2026-12-08: `sql.wal-and-durability` prereqs + `sql.pages-and-buffer-pool` (the lesson relies on changes being made to pages in memory and written to the data files later).
