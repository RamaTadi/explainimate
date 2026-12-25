# SQL domain — curated concept priorities

## Review (2026-11-28, audience: 20–50 LPA)

Reviewed for Indian SDE-2 / senior engineers at product companies, service-company senior roles and good startups. Engine facts were checked from knowledge only (no web).

- **Tier 1 is now 25** (24 concepts plus `sql.wal-and-durability`, promoted per CONCEPT_PRIORITIES §2). `sql.query-execution` was demoted to Tier 2 (not asked verbatim; the iterator/blocking-node ideas become chapters of `sql.join-algorithms` and `sql.explain-analyze`). `sql.normalization-and-keys` was promoted from Tier 2 (asked almost everywhere at this level; teach to 3NF only).
- **Tier 2 is now 19**: demoted `sql.lateral-joins`, `sql.sort-hash-memory`, `sql.partial-expression-indexes` to Tier 3 (PG-specific or engine-internals depth; their useful parts become chapters of Tier 1 lessons); added `sql.views-and-materialized-views` (promoted from Tier 3). `sql.set-operations` and `sql.mysql-postgres-differences` are question-only.
- **Tier 3 is now 13.** No Skip-list additions; "SQL vs NoSQL" and optimizer hints stay skipped.
- **Scope notes**: `sql.covering-index-only-scan` keeps visibility-map mechanics high level; `sql.deadlocks` stays a question item unless `cs.deadlock` exists first (§2).
- **Facts**: PG 18 B-tree skip scan, PG 18 `uuidv7()`, MySQL 8.0.13 skip scan, MySQL 8.0.18 hash join / EXPLAIN ANALYZE, MySQL 8.0.14 LATERAL, MySQL 8.0.31 INTERSECT/EXCEPT, PG 11 INCLUDE and RANGE offsets, PG 12 CTE inlining, PG 13 incremental sort and insert-triggered autovacuum, PG 14 Memoize and CYCLE, PG 15 MERGE and `NULLS NOT DISTINCT`: **Verified**. MySQL RR lost-update behaviour: **Verified**. Corrected: MySQL `VALUES()` was deprecated in 8.0.20 (row aliases arrived in 8.0.19). Corrected: the `COUNT(CASE …)` misconception text. **Unverified**: how well MySQL's optimiser uses row-value comparisons for keyset pagination (5.7.3+ added range access on row constructors; check the docs).
- Every `[judgment]`/"ranking is judgment" note now carries **[judgment → confirmed]** or **[judgment → revised: …]**. The Tier 1 order (1–25) is still mostly judgment.

Engine assumptions: **PostgreSQL 16–18** is the reference engine; **MySQL 8.0/8.4 with InnoDB** differences are called out where they matter. "Source-backed" means one or more of the sources in section 5 support the point. "Judgment" means expert opinion that the sources don't directly back.

> Research note: page fetches (WebFetch) were blocked by this session's network allowlist. That covered dev.to, datalemur.com, kdnuggets.com, use-the-index-luke.com and postgresql.org. Evidence therefore comes from about 27 web searches, which return snippets of the underlying pages, plus expert knowledge. Reddit and HN threads did not surface in search results, so practitioner sentiment from those communities is mostly judgment. Re-verify version-specific claims against the official docs before authoring.

## 1. Summary

- **The interview core is small and stable.** Across the analyst, data-engineering and backend prep sources, the same short list recurs:
  - joins, with LEFT vs INNER confusion and anti-joins
  - GROUP BY/HAVING
  - window functions: ranking, LAG/LEAD, running totals and frames
  - top-N per group and gaps-and-islands
  - NULL semantics and logical clause order

  One author's sample (datadriven, dev.to) found GROUP BY in 32% of questions, INNER JOIN in 29%, PARTITION BY in 21% and ROW_NUMBER in 15%. That is one sample, so treat it as a weak signal.
- **Candidates rarely fail on syntax.** They fail on semantics: ties (RANK vs ROW_NUMBER), default window frames, NULL in NOT IN, WHERE turning a LEFT JOIN into an INNER JOIN, and fan-out joins inflating SUMs.
- **Backend/DE loops add an engine layer:**
  - B-tree indexes: composite order, sargability, covering
  - reading EXPLAIN plans and the three join algorithms
  - transactions and isolation anomalies: lost update, write skew
  - MVCC/vacuum and row locking (FOR UPDATE, optimistic versioning)
- **These are the best animation candidates**, because the mechanism is spatial or temporal and text alone conveys it poorly:
  - B-tree traversal and leaf walk
  - join algorithms
  - plan trees with rows flowing upward
  - MVCC tuple versions and snapshots
  - interleaved transaction timelines (anomalies, deadlocks)
  - window frames sliding over a partition
- **Query-pattern skills** (pivot, cohort retention, dedup) suit question items better than long lessons. They get short lessons at most.
- **Skip or keep minimal:** normal-form trivia beyond 3NF, DDL/vendor syntax trivia, cursors/triggers/stored procedures, and "SQL vs NoSQL" generalities.

---

## 2. Tiers

Entry format: **ID — Title**
- *Why*: frequency or evidence signal
- *Probe*: what interviewers ask and the usual follow-ups
- *Misconceptions*: what candidates commonly get wrong
- *Animate*: what the animation shows, plus a verdict (A = strongly animation-worthy, B = works animated but needs care, T = better as text or questions)
- *Prereqs*: IDs to learn first

### Tier 1 — Must-have (25)

#### 1. `sql.logical-query-order` — Logical query processing order
- *Why*: This is a named interview question in several guides (Exponent, DataCamp, jvns "SQL queries don't start with SELECT"). It is also the root cause of most "why can't I use my alias / window function here" bugs. Source-backed.
- *Probe*:
  - Why can't WHERE use a SELECT alias?
  - Why can't you filter on a window function in WHERE? You need a subquery, a CTE, or QUALIFY in Snowflake/BigQuery/DuckDB (QUALIFY is not in PG or MySQL).
  - Where do DISTINCT and LIMIT apply?
  - Logical order vs physical plan.
- *Misconceptions*:
  - "The DB executes clauses in this order." It is a semantic model; the planner reorders freely.
  - Alias rules are universal. In fact PG and MySQL accept an output alias in GROUP BY, and MySQL also accepts one in HAVING, while PG does not.
- *Animate* (A): A row set flows through a vertical pipeline. Note that FROM/JOIN, WHERE, GROUP BY and HAVING are clauses, not plan nodes. The pipeline order is:
  1. FROM/JOIN
  2. WHERE
  3. GROUP BY
  4. HAVING
  5. window functions
  6. SELECT
  7. DISTINCT
  8. ORDER BY
  9. LIMIT

  Rows drop out at WHERE, collapse into groups, groups drop at HAVING, and window values attach to the surviving rows. Highlight which names are "in scope" at each stage. A closing chapter contrasts this with an actual EXPLAIN tree, where filters are pushed down.
- *Prereqs*: none (entry point).

#### 2. `sql.null-three-valued-logic` — NULL and three-valued logic
- *Why*: The NOT IN + NULL trap has been written up repeatedly (boringsql, jOOQ, depesz, Redgate "Snare of Three-Valued Logic", Daily Dose of DS). The HN-submitted boringsql post is the canonical write-up. Aggregate NULL behaviour (AVG skips NULLs) is a common analyst trap. Source-backed.
- *Probe*:
  - `NULL = NULL`?
  - `x NOT IN (1, NULL)`?
  - `COUNT(*)` vs `COUNT(col)`
  - What AVG ignores
  - `IS DISTINCT FROM`
  - Do NULLs group together in GROUP BY? (yes)
  - Is NULL distinct in UNIQUE? Yes, multiple NULLs are allowed. PG 15 adds `NULLS NOT DISTINCT`.
  - Sort position: in PG, NULLs sort as larger than all values (last in ASC). In MySQL they sort first in ASC.
- *Misconceptions*:
  - NULL means 0 or the empty string. (Oracle does treat '' as NULL — a dialect note.)
  - WHERE keeps UNKNOWN rows. It only keeps TRUE.
  - CHECK constraints reject UNKNOWN. They pass it.
  - `NOT IN` ≡ `NOT EXISTS`. It is not, when NULLs are present.
- *Animate* (A): Show a 3×3 truth-table grid lighting up for AND/OR/NOT. Then expand `x NOT IN (2, NULL)` into `x<>2 AND x<>NULL` and watch UNKNOWN propagate so the row vanishes. Finish with COUNT/AVG over a column with holes.
- *Prereqs*: `sql.logical-query-order`.

#### 3. `sql.join-semantics` — Join types: inner, outer, cross, self; ON vs WHERE
- *Why*: DataLemur calls distinguishing join types one of the most frequently asked questions. One guide notes candidates confuse LEFT and INNER, causing missing or duplicated data. Source-backed.
- *Probe*:
  - Output row count of each join type
  - Filter in ON vs WHERE for a LEFT JOIN
  - FULL OUTER JOIN (MySQL lacks it; emulate it with UNION of LEFT and RIGHT plus anti-join logic)
  - CROSS JOIN for generating combinations
  - Self-join for hierarchies and pairs
- *Misconceptions*:
  - A join is a Venn diagram. Venn diagrams fail for duplicates; a join is a filtered Cartesian product.
  - `LEFT JOIN … WHERE right.col = x` keeps unmatched rows. It actually turns the join into an INNER JOIN.
  - A RIGHT JOIN is something different from a LEFT JOIN. It is just a mirrored LEFT JOIN.
- *Animate* (A): Two small tables. Draw the Cartesian product grid, highlight the cells that match the ON predicate, then pad unmatched left rows with NULL. Repeat with the filter moved to WHERE and watch the padded rows disappear.
- *Prereqs*: `sql.null-three-valued-logic`.

#### 4. `sql.join-fan-out` — Join cardinality and row multiplication (fan-out)
- *Why*: Fan-out is a frequent silent-wrong-answer failure. Looker's community "problem of SQL fanouts" post covers it, and a GitHub Olist analysis found revenue inflated by about 28%. It is also an interviewer favourite: "why is your SUM too big?" Source-backed.
- *Probe*:
  - Join orders to payments and to items, then SUM(order_total)
  - How to detect it: compare row counts before and after the join
  - Fixes: pre-aggregate in a CTE, COUNT(DISTINCT), or EXISTS instead of a join
- *Misconceptions*:
  - "DISTINCT fixes it." It hides symptoms. SUM(DISTINCT) is wrong when two values happen to be equal.
  - LEFT JOIN cannot add rows. It can.
- *Animate* (A): One order row fans out into 3 item rows × 2 payment rows = 6. The order_total value is copied 6 times, and the SUM counter climbs past the true value. Then rewind and pre-aggregate.
- *Prereqs*: `sql.join-semantics`, `sql.group-by-aggregation`.

#### 5. `sql.semi-and-anti-joins` — EXISTS / IN / NOT EXISTS and anti-join patterns
- *Why*: "Find X with no Y" is a canonical DE pattern (Exponent, DE pattern lists). It ties straight into the NOT IN NULL trap. Source-backed.
- *Probe*:
  - Three ways to write an anti-join and which one breaks with NULLs
  - Do EXISTS and IN perform differently? In PG both become Semi Join plans. `NOT IN (subquery)` usually cannot become an Anti Join because of NULL semantics, and plans as a hashed or plain SubPlan.
  - Why `SELECT 1` inside EXISTS doesn't matter
- *Misconceptions*:
  - "EXISTS is always faster than IN." Modern planners usually normalise both.
  - A semi-join can duplicate rows. It can't; that is the difference from an inner join.
- *Animate* (B): The outer row scans the inner side and stops at the first match (semi-join), or emits only when no match is found (anti-join). Side-by-side, an inner join emits duplicates. A short lesson.
- *Prereqs*: `sql.join-semantics`, `sql.null-three-valued-logic`.

#### 6. `sql.group-by-aggregation` — GROUP BY, HAVING and aggregate semantics
- *Why*: GROUP BY is the single most frequent construct (32% in one sample). DataLemur notes five aggregates cover nearly everything. Source-backed.
- *Probe*:
  - WHERE vs HAVING
  - Selecting a non-grouped column. PG errors unless the column is functionally dependent on a grouped PK. MySQL 5.7.5+ `ONLY_FULL_GROUP_BY` behaves the same way, with `ANY_VALUE()` as an escape hatch.
  - `COUNT(DISTINCT)`
  - Aggregates on an empty set: COUNT gives 0, SUM gives NULL
  - `FILTER (WHERE …)` in PG vs `SUM(CASE…)`
  - GROUPING SETS/ROLLUP (bonus)
- *Misconceptions*:
  - HAVING is just a slower WHERE. It filters groups, not rows.
  - `SUM` of no rows is 0. It is NULL.
  - Old MySQL picking an arbitrary value for non-grouped columns was "fine".
- *Animate* (A): Rows get sorted or hashed into buckets by key. Each bucket collapses to a single row with an accumulator ticking. HAVING then removes buckets. A side panel shows that non-grouped columns have "many values: which one?"
- *Prereqs*: `sql.logical-query-order`, `sql.null-three-valued-logic`.

#### 7. `sql.window-functions` — Window functions: PARTITION BY, ORDER BY, and how they differ from GROUP BY
- *Why*: Several guides call window functions "the big differentiator" and among the most common DE topics. PARTITION BY appears in 21% of questions in one sample. Source-backed.
- *Probe*:
  - Window function vs GROUP BY: rows are kept, not collapsed
  - Percent-of-total with `SUM() OVER (PARTITION BY …)`
  - Why you can't use one in WHERE
  - Window functions are evaluated after GROUP BY, so `SUM(SUM(x)) OVER ()` is valid
  - Support: MySQL has had window functions only since 8.0
- *Misconceptions*:
  - OVER() without ORDER BY has some order. It doesn't; it is non-deterministic.
  - PARTITION BY filters rows. It doesn't.
  - Windows run before WHERE. They run after.
- *Animate* (A): The table splits into colored partitions, and each row keeps its identity while a computed column fills in from its partition. Contrast this with GROUP BY collapsing the same rows.
- *Prereqs*: `sql.group-by-aggregation`, `sql.logical-query-order`.

#### 8. `sql.ranking-functions` — ROW_NUMBER vs RANK vs DENSE_RANK; top-N per group
- *Why*: "Top X per group" is a DataLemur core pattern. Second-highest salary (LeetCode 176/177/185) is a classic; techinterview.org says the question "reveals a lot in a short time". Ties are the trap. Source-backed.
- *Probe*:
  - The three functions on ties
  - Nth highest with ties
  - Return NULL if no Nth value exists
  - Top 3 salaries per department
  - Deterministic tie-breakers
  - Alternatives: `DISTINCT ON` (PG), `LATERAL … LIMIT`, correlated subquery
- *Misconceptions*:
  - Using ROW_NUMBER when the question means distinct values.
  - `OFFSET 1` gives the second-highest salary. It doesn't when there are ties.
  - Forgetting to dedupe.
  - Omitting the ORDER BY tie-breaker, which gives non-deterministic results.
- *Animate* (A): Sorted salaries descend a ladder. Three counters (ROW_NUMBER, RANK, DENSE_RANK) step together, and at tied rows they diverge visibly (1,2,3 / 1,1,3 / 1,1,2). Then it plays per partition, with a "≤ 3" filter cut line.
- *Prereqs*: `sql.window-functions`.

#### 9. `sql.window-frames` — Window frames: ROWS vs RANGE vs GROUPS, default frame, running totals
- *Why*: KDnuggets says candidates memorise functions but don't understand frames. The MySQL manual explicitly warns that adding ORDER BY changes the default frame. The LAST_VALUE gotcha is a classic. Source-backed.
- *Probe*:
  - Running total
  - 7-day moving average: `ROWS 6 PRECEDING` vs `RANGE INTERVAL '6 days' PRECEDING`; RANGE with an offset needs PG 11+
  - Why LAST_VALUE returns the current row
  - The tie behaviour of the default `RANGE UNBOUNDED PRECEDING`, where peers are included
  - Fill missing days first
- *Misconceptions*:
  - The default frame is the whole partition. That is only true without ORDER BY.
  - ROWS and RANGE are interchangeable. They differ on ties and on date gaps.
  - "7 rows = 7 days".
- *Animate* (A): A sliding bracket moves over ordered rows. Toggling ROWS/RANGE shows the bracket swallowing tied peers. A date axis with a missing day shows ROWS reaching too far back. Running-total and LAST_VALUE chapters follow.
- *Prereqs*: `sql.window-functions`.

#### 10. `sql.lag-lead` — LAG/LEAD and period-over-period comparisons
- *Why*: Guides say "time-series analysis is everywhere… LEAD/LAG are the tools". MoM percent change is the first problem in Zachary Thomas's widely shared Medium-Hard guide. Source-backed.
- *Probe*:
  - MoM growth
  - Time between consecutive events (sessionization seed)
  - Default value and offset arguments
  - Self-join alternative and why it's worse
  - Missing months making LAG compare the wrong periods
- *Misconceptions*:
  - LAG looks at the previous calendar period. It looks at the previous row.
  - Forgetting PARTITION BY lets values leak across users.
  - Dividing integers, which truncates in PG.
- *Animate* (B): Each row draws an arrow to its predecessor in the same partition. A missing month makes the arrow jump two periods, highlighted in red. A short lesson; it could be merged into `sql.window-frames` as a chapter if the scope gets tight.
- *Prereqs*: `sql.window-functions`.

#### 11. `sql.gaps-and-islands` — Gaps and islands (consecutive streaks)
- *Why*: There are many dedicated interview-pattern pages: Educative, AlgoMaster, DataVidhya, datadriven, LeetCode 1454 "Active Users". Source-backed.
- *Probe*:
  - Longest login streak
  - Users active 5 consecutive days
  - Merge overlapping date ranges
  - Dedupe first
  - The "date − ROW_NUMBER" trick vs the "LAG + running SUM of break flags" trick
  - Weekend-skipping variant
- *Misconceptions*:
  - Not deduping same-day events, which breaks the trick.
  - Confusing gaps (inactivity) with islands (streaks).
  - Date arithmetic syntax differs: PG `date - integer`, MySQL `DATE_SUB`.
- *Animate* (A): A calendar strip of login days. A ROW_NUMBER counter runs alongside. Subtracting it collapses each streak onto one constant "anchor" date, so the islands snap together visually. A second technique shows break flags plus a cumulative sum.
- *Prereqs*: `sql.ranking-functions`, `sql.lag-lead`.

#### 12. `sql.subqueries-and-ctes` — Subqueries, correlated subqueries and CTEs
- *Why*: Universally covered (Exponent, techinterview "Window Functions, CTEs, Joins, Subqueries…"). The PG 12 CTE-inlining change is a well-known practitioner topic (2ndQuadrant "CTEs are optimisation fences", Paquier, boringsql "Good CTE, bad CTE"). Source-backed.
- *Probe*:
  - Scalar, row, table and correlated subqueries
  - When a correlated subquery re-executes per row, and when the planner decorrelates it
  - CTE vs subquery vs temp table
  - Materialisation: PG ≥ 12 inlines a non-recursive, side-effect-free CTE referenced once. `MATERIALIZED`/`NOT MATERIALIZED` override this. PG ≤ 11 always fenced.
  - MySQL CTEs need 8.0+
- *Misconceptions*:
  - "CTEs are always faster/cached."
  - "CTEs are always an optimisation fence." That was only true before PG 12.
  - Correlated subqueries are always O(n²).
- *Animate* (B): The outer row loop re-invokes an inner query box for each row (correlated). Contrast with a one-shot materialised CTE box that feeds into the main query, and a toggle showing the filter being pushed into the inlined CTE.
- *Prereqs*: `sql.logical-query-order`, `sql.join-semantics`.

#### 13. `sql.b-tree-index` — B-tree (B+tree) index structure *(planned)*
- *Why*: The foundation of all index questions. use-the-index-luke's chapter one is built around it: a balanced tree, leaves in a doubly linked list, and leaves not stored in logical order on disk. Backend interviews ask "how does an index speed up a query". Source-backed.
- *Probe*:
  - Why lookups are O(log n), and the fan-out: hundreds of keys per 8 KB PG page or 16 KB InnoDB page, so depth is 3–4 for millions of rows
  - Range scans
  - Why `ORDER BY` can use an index
  - Index cost on writes (page splits)
  - Why a non-selective index loses
- *Misconceptions*:
  - The B in B-tree stands for binary. It doesn't, and it isn't binary.
  - An index lookup is O(1).
  - Leaves are physically contiguous.
  - The tree traversal is the slow part. Actually the leaf walk plus the table fetches are (Winand's "slow indexes").
- *Animate* (A): Pages as boxes. The root → branch → leaf descent with key comparisons highlighted, then a walk along the leaf chain for a range, then TID arrows fanning out to scattered heap pages. An insert causes a page split.
- *Prereqs*: none (engine entry point).

#### 14. `sql.composite-index-order` — Composite indexes: column order, leftmost prefix, equality before range
- *Why*: The MySQL manual's leftmost-prefix rule, and use-the-index-luke's "index for equality first, then ranges". "Which index would you create for this query?" is a classic backend question. Source-backed.
- *Probe*:
  - Which of these WHERE clauses can use index `(a,b,c)`?
  - `WHERE a = ? AND b > ? AND c = ?`: c is only a filter, not an access predicate
  - Index supporting `ORDER BY` plus `WHERE`
  - Skip scan exceptions: MySQL 8.0.13+ (**Verified**), PG 18 B-tree skip scan (**Verified**; works best when the leading column has few distinct values)
- *Misconceptions*:
  - Column order doesn't matter.
  - Put the most selective column first, always. Equality and range role matters more.
  - Two single-column indexes equal one composite. A PG BitmapAnd helps but is not equivalent.
- *Animate* (A): A sorted list of (a,b,c) tuples. Equality on a narrows to a contiguous slice. A range on b keeps it contiguous, but the c values inside are scattered, shown as the access-predicate band vs the filter-predicate band.
- *Prereqs*: `sql.b-tree-index`.

#### 15. `sql.sargability` — Sargable predicates: why the index isn't used
- *Why*: This is the most common real-world "why is it slow" cause, and use-the-index-luke devotes sections to functions, dates and LIKE. The search returned no direct interview stats, so the ranking is judgment, but it is very high-yield. **[judgment → confirmed]**
- *Probe*:
  - `WHERE lower(email) = …`
  - `WHERE date(created_at) = …` vs a half-open range
  - `LIKE 'abc%'` vs `'%abc'` (PG needs `text_pattern_ops` or the C collation for prefix LIKE)
  - Implicit casts, e.g. varchar vs number in MySQL
  - `OR` across columns
  - Expression indexes as a fix
- *Misconceptions*:
  - "The optimiser will figure it out."
  - `BETWEEN` on timestamps is fine for a day. It misses or doubles boundary values.
  - Any index on the column helps.
- *Animate* (B): The sorted index of raw values. Applying `lower()` scrambles the order, so a binary search is impossible and a full scan lights up. Rewrite as a range and the search resumes. This could be a chapter of the composite-index lesson; it works well as several question items.
- *Prereqs*: `sql.b-tree-index`.

#### 16. `sql.covering-index-only-scan` — Covering indexes and index-only scans
- *Why*: The PG docs on index-only scans and the visibility map, InnoDB's secondary → PK double lookup, and use-the-index-luke's INCLUDE post. It is a key PG/MySQL contrast. Source-backed. Scope note: keep the visibility-map mechanics high level (one chapter); this audience needs the idea and the PG/InnoDB contrast, not vacuum internals.
- *Probe*:
  - What is a covering index?
  - `INCLUDE` columns (PG 11+)
  - Why PG's index-only scan still shows "Heap Fetches" (visibility map not set, so vacuum matters; insert-triggered autovacuum since PG 13)
  - InnoDB: secondary-index leaves store the PK, so a non-covering read is two B-tree traversals
- *Misconceptions*:
  - An index-only scan never touches the table in PG.
  - Adding every column to the index is free.
- *Animate* (A): Index leaf → "is the page all-visible?" check against the visibility-map bitmap. Green means return directly, red means jump to the heap. In a second panel, the InnoDB secondary leaf holds a PK value, then the clustered-tree descent.
- *Prereqs*: `sql.b-tree-index`, `sql.mvcc` (for the visibility part).

#### 17. `sql.scan-types-selectivity` — Seq scan vs index scan vs bitmap scan; selectivity and why the planner ignores your index
- *Why*: "Why does EXPLAIN show Seq Scan when I have an index?" is a staple. The cost model is the explanation: random vs sequential I/O, `random_page_cost` 4.0 vs `seq_page_cost` 1.0 by default. **[judgment → confirmed]** Supported by the planner-stats and EXPLAIN sources.
- *Probe*:
  - The selectivity threshold intuition (a few percent of rows, depending on correlation and caching)
  - Bitmap heap scan as the middle ground: TIDs sorted by page, lossy when work_mem is exceeded
  - Physical correlation/clustering
  - Small tables
- *Misconceptions*:
  - "Seq scan = bug."
  - Index scans are always faster.
  - Forcing an index with hints. PG has no hints; pg_hint_plan is an extension.
- *Animate* (A): The same query in three lanes. A sequential read head streams through pages. Index-scan arrows jump randomly to pages, some read twice. A bitmap scan first collects page numbers into a bitmap, then sweeps pages in order. Rows-returned vs cost curves cross as selectivity rises.
- *Prereqs*: `sql.b-tree-index`.

#### 18. `sql.join-algorithms` — Nested loop, hash join, merge join *(planned)*
- *Why*: A standard backend/DE question with plentiful practitioner material (pgMustard/Cybertec plan-node docs, Postgres Pro on Habr). The planner-choice rules are well defined. Source-backed.
- *Probe*:
  - When each wins:
    - nested loop: small outer side plus an index on the inner side; also the only option for non-equi joins
    - hash: large unsorted equi-joins, limited by `work_mem` × `hash_mem_multiplier`, spills into batches
    - merge: inputs already sorted or indexed
  - Memoize (PG 14+)
  - MySQL history: nested loop/BNL only until hash join arrived in 8.0.18; no merge join
- *Misconceptions*:
  - "Nested loop = bad."
  - Hash join works for `<` predicates. It doesn't.
  - The join order in SQL text is the execution order.
- *Animate* (A): Three chapters, one per algorithm:
  - an outer cursor driving inner index probes
  - a hash table building into buckets, the probe side streaming in, batches spilling to disk
  - two sorted lists with zipper pointers advancing
  
  The finale is a decision chart driven by row estimates.
- *Prereqs*: `sql.b-tree-index` (the iterator/pull model is taught as a chapter here).

#### 19. `sql.explain-analyze` — Reading EXPLAIN / EXPLAIN ANALYZE
- *Why*: This is the practical skill behind every optimisation question ("why is this query slow?" appears in DE guides). The estimated vs actual rows gap is the central diagnostic. Source-backed.
- *Probe*:
  - Read a plan bottom-up and inside-out
  - cost=startup..total
  - Per-loop vs total time: `actual time` and rows are per loop, so multiply by `loops`
  - `Rows Removed by Filter`
  - `Buffers` (`EXPLAIN (ANALYZE, BUFFERS)`)
  - Hash `Batches > 1` means a spill
  - MySQL: `EXPLAIN ANALYZE` 8.0.18+, `EXPLAIN FORMAT=TREE`
- *Misconceptions*:
  - Cost units are milliseconds.
  - EXPLAIN ANALYZE is read-only. It executes the statement, so wrap DML in BEGIN/ROLLBACK.
  - Forgetting the loops multiplier.
- *Animate* (B): A plan tree. Nodes light up as they execute, with estimated vs actual row counters side by side, and the node with a 1000× misestimate glowing. It could be text-heavy; keep it at about 4 chapters, built on a single realistic plan.
- *Prereqs*: `sql.scan-types-selectivity`, `sql.join-algorithms` (plus a chapter on the iterator model; `sql.query-execution` is Tier 2).

#### 20. `sql.acid-transactions` — Transactions and ACID
- *Why*: A universal backend and DBMS interview opener (Glassdoor DB lists, DataCamp DBMS). **[judgment → confirmed]** Universal opener; keep it Short and use it as the hub.
- *Probe*:
  - What each letter actually guarantees
  - Atomicity via WAL/undo
  - "C" is mostly the application's invariants plus constraints
  - Autocommit
  - Savepoints
  - What happens on an error inside a PG transaction (the whole transaction is aborted until ROLLBACK)
- *Misconceptions*:
  - The C in ACID means distributed consistency, as in CAP. It doesn't.
  - "Isolation means serial." Isolation is configurable and defaults differ: READ COMMITTED in PG, REPEATABLE READ in InnoDB.
  - `BEGIN` locks the tables.
- *Animate* (B): Two transaction lanes. A crash mid-transaction shows rollback restoring state. Keep it short, around 4 minutes, as the hub that links to isolation, MVCC and WAL.
- *Prereqs*: none.

#### 21. `sql.isolation-levels` — Isolation levels and read anomalies
- *Why*: Backend and senior loops repeatedly probe anomalies and level trade-offs (techinterview.org, prachub, secondtalent MySQL guide, DDIA recommended). The PG docs define the table. Source-backed.
- *Probe*:
  - Dirty read, non-repeatable read, phantom, lost update, write skew
  - What PG actually allows at each level:
    - READ UNCOMMITTED behaves as READ COMMITTED
    - RR is snapshot isolation and blocks phantoms
    - SERIALIZABLE is SSI
  - The InnoDB RR default
  - Retrying on `40001`
- *Misconceptions*:
  - The ANSI table describes real engines.
  - REPEATABLE READ is the same in PG and MySQL. In PG, RR aborts a concurrent update with a serialization error, preventing lost updates. In InnoDB, RR's locking reads and UPDATE see the latest committed row, so an application-level lost update is possible. **Verified** in substance: a plain read-then-write of an app-computed value silently loses the update in InnoDB RR (no error); an atomic `SET x = x + 1` is safe.
  - "Serializable = table locks."
- *Animate* (A): Two-lane timelines with interleaved steps. Each anomaly is one chapter, replayed under each level, showing which step gets blocked, sees an old snapshot, or errors.
- *Prereqs*: `sql.acid-transactions`.

#### 22. `sql.mvcc` — MVCC in Postgres (tuple versions, xmin/xmax, snapshots) vs InnoDB undo
- *Why*: There is extensive practitioner material (EDB/Haas "MVCC and VACUUM", Percona bloat, Pavlo's "The Part of PostgreSQL We Hate the Most", PlanetScale). Backend interviews ask "how do readers not block writers?" Source-backed.
- *Probe*:
  - An UPDATE writes a new tuple: delete plus insert
  - The snapshot (xmin, xmax, in-progress list)
  - Visibility rules
  - Why `count(*)` can't be O(1) in PG
  - InnoDB: in-place update plus undo-log chain
  - Long-running transactions holding back cleanup
- *Misconceptions*:
  - "UPDATE modifies the row in place" (in PG).
  - MVCC means no locks. Writers still take row locks.
  - "Readers never wait." Mostly true, except for DDL locks.
- *Animate* (A): A heap page holds tuple versions labelled with xmin/xmax. Two transactions with different snapshots look at the same page, and different versions highlight for each. An UPDATE appends a version and stamps the old one's xmax.
- *Prereqs*: `sql.isolation-levels`.

#### 23. `sql.lost-update-and-row-locking` — Lost updates, SELECT … FOR UPDATE, optimistic locking
- *Why*: Directly probed in backend interviews ("database-level locks like SELECT FOR UPDATE, or optimistic locking with version numbers"). Vlad Mihalcea, EDB's "read-modify-write anti-pattern" and interdb.jp all cover it. Source-backed.
- *Probe*:
  - The read-modify-write race, with a counter or seat booking as the example
  - Fixes:
    - an atomic `UPDATE … SET x = x + 1`, safe under READ COMMITTED because PG re-checks the updated row
    - `FOR UPDATE`
    - a version column checked in the WHERE clause, where 0 rows affected means retry
    - RR/SERIALIZABLE plus retry
  - `FOR UPDATE SKIP LOCKED` for job queues
  - `NOWAIT`
- *Misconceptions*:
  - Adding a version column alone prevents it. It must appear in the UPDATE's WHERE.
  - Only one side needs FOR UPDATE.
  - READ COMMITTED prevents lost updates for app-side computation. It doesn't.
- *Animate* (A): Two clients read balance=100, both write 110 when the answer should be 120. Replay with FOR UPDATE: the second client blocks behind a lock icon. Replay with optimistic versioning: the second client's UPDATE matches 0 rows and retries.
- *Prereqs*: `sql.isolation-levels`.

#### 24. `sql.normalization-and-keys` — Normalization (1NF–3NF), keys and when to denormalize
- *Why*: **[judgment → revised: promoted to Tier 1; normalization, keys and schema design are asked at almost every service-company and product-company round at 2–8 years]** Still asked (TestGorilla, Toptal, SQLServerCentral editorial). Practitioners push back on reciting 4NF/5NF: in one SQLServerCentral comment, a veteran failed an interview for that despite flawless designs. Teach it practically. Source-backed.
- *Probe*: Update, insert and delete anomalies. Functional dependencies. Natural vs surrogate keys. Denormalizing for reads, and its cost. Star schemas (link to data-engineering).
- *Misconceptions*: "Normalized = slow." "More normal forms = better design."
- *Animate* (B): A wide table with a repeated customer address. Edit one copy and the copies go inconsistent; split it into tables with FK arrows. Standard-to-short lesson, up to 3NF only, with a closing chapter on when to denormalise; pair it with question items.
- *Prereqs*: `sql.join-semantics`.

#### 25. `sql.wal-and-durability` — Write-ahead logging, commit durability, checkpoints *(promoted from Tier 2 per CONCEPT_PRIORITIES §2 **[judgment → confirmed]**; Standard lesson: log-before-data, commit = WAL flush, crash replay from checkpoint. Treat full-page writes and group commit as one-line mentions.)*
- *Why*: The PG docs' WAL intro and Command Prompt's essentials. The "how does a DB survive a crash" question. Source-backed.
- *Probe*: Log-before-data rule (page LSN). Commit = WAL flush, not data-file flush. Group commit. Checkpoints and full-page writes. `synchronous_commit=off` trade-off. WAL feeds replication. InnoDB redo log plus doublewrite buffer.
- *Misconceptions*: "Commit writes the table to disk." `fsync=off` is a safe speedup.
- *Animate* (A): Buffer pool pages turning dirty, a sequential WAL tape advancing, and commit waiting for fsync. Crash → replay from the last checkpoint rebuilds the pages.
- *Prereqs*: `sql.acid-transactions`.

### Tier 2 — Strong (19)

#### `sql.query-execution` — How a query executes: parse, rewrite, plan, execute; the iterator (Volcano) model *(planned)*
- *Why*: (Demoted from Tier 1.) The bridge from SQL text to plans; it underpins EXPLAIN literacy. **[judgment → revised: demoted to Tier 2; not asked verbatim, and its useful content (iterator model, blocking nodes) fits as chapters of `sql.explain-analyze` and `sql.join-algorithms`]**
- *Probe*:
  - Stages of query processing
  - What the planner optimises (cost estimates, not time)
  - Pull-based row flow and why `LIMIT` can stop early
  - Prepared statements and generic vs custom plans in PG (follow-up)
- *Misconceptions*:
  - The query runs in clause order.
  - The planner "knows" actual data.
  - Each node fully materialises before the next. Only blocking nodes do: Sort, HashAggregate, Hash build.
- *Animate* (A): SQL text → parse tree → rewritten tree → candidate plans with costs → the chosen tree. Then rows pulled upward one at a time through nodes. Blocking nodes fill up visibly before emitting. A LIMIT node stops the pull.
- *Prereqs*: `sql.logical-query-order`.

#### `sql.write-skew-serializable` — Write skew and Serializable Snapshot Isolation
- *Why*: The PG docs and wiki use the on-call-doctors example. It is the senior-level follow-up to isolation ("write skew survives snapshot isolation"). Source-backed.
- *Probe*: Why row locks don't help when different rows are written. Fixes: SERIALIZABLE (SSI, PG 9.1+), `FOR UPDATE` on the rows read, a materialised conflict row, constraints. Retry loops.
- *Misconceptions*: RR prevents all anomalies except phantoms. SSI blocks; it actually aborts.
- *Animate* (A): Doctors' on-call board. Two transactions each see 2 on call, and each removes a different doctor, leaving 0. SSI draws rw-dependency arrows and a cycle, and aborts one.
- *Prereqs*: `sql.isolation-levels`, `sql.mvcc`.

#### `sql.deadlocks` — Deadlocks: cause, detection, prevention
- *Why*: Common backend question ("how do you handle deadlocks? retry"). **[judgment → confirmed]** Tier 2; per CONCEPT_PRIORITIES §2 this stays a `sql.q.*` question item unless `cs.deadlock` is authored first, then it becomes an SQL angle only.
- *Probe*: Lock-ordering cycles. PG detection runs after `deadlock_timeout` (1 s default) and aborts one victim with SQLSTATE 40P01. InnoDB detects immediately by default. Prevent with consistent ordering, short transactions, and sorted batch updates.
- *Misconceptions*: Deadlocks mean a DB bug. Raising timeouts fixes them.
- *Animate* (A): Two transactions grab row locks in opposite order. A wait-for graph draws arrows into a cycle, and the detector flashes and kills one.
- *Prereqs*: `sql.lost-update-and-row-locking`.

#### `sql.vacuum-and-bloat` — VACUUM, autovacuum, bloat, HOT updates, XID wraparound
- *Why*: The best-known PG operational pain (Pavlo, Percona, EDB). Asked in PG-heavy backend/DBA roles. Source-backed.
- *Probe*: Dead tuples, and what VACUUM vs VACUUM FULL do. Autovacuum thresholds. Long-running transactions blocking cleanup. HOT updates: no index change, the new version fits on the same page. 32-bit XID wraparound and freezing.
- *Misconceptions*: VACUUM returns space to the OS (it generally doesn't; FULL rewrites the table). Autovacuum should be disabled for speed.
- *Animate* (A): Pages filling with dead versions as gray tombstones. Vacuum sweeps and marks the free space map. A HOT chain inside one page. A circular XID clock showing the wraparound horizon.
- *Prereqs*: `sql.mvcc`.

#### `sql.clustered-vs-heap-tables` — Clustered (InnoDB) vs heap (Postgres) table storage
- *Why*: The structural MySQL/PG difference behind PK choice, secondary-index cost and UUID debates (use-the-index-luke "index-organized/clustered index"; smalldatum). Source-backed.
- *Probe*: InnoDB rows live in PK order inside the PK B-tree, and secondary indexes store the PK. PG heap plus TIDs, and `CLUSTER` is one-off. The effect of random UUIDv4 PKs on InnoDB page splits. Wide PKs bloat every secondary index.
- *Misconceptions*: "Postgres has clustered indexes" (not maintained). A PK is always the physical order.
- *Animate* (A): Two side-by-side diagrams: a PK tree whose leaves hold full rows vs index leaves pointing into an unordered heap. Insert random keys and watch splits.
- *Prereqs*: `sql.b-tree-index`.

#### `sql.planner-statistics` — Cardinality estimation and planner statistics
- *Why*: "Most bad join choices trace back to bad estimates" (pgMustard, Cybertec). The PG docs cover the independence assumption and `CREATE STATISTICS`. Source-backed.
- *Probe*: What ANALYZE collects (MCVs, histogram, n_distinct, correlation). Correlated columns. Stale stats after bulk loads. `default_statistics_target`. Extended stats (dependencies, ndistinct, mcv). Expressions have no stats without an expression index or extended stats.
- *Misconceptions*: The planner samples data at query time. More stats are always better.
- *Animate* (B): A histogram over a column. A predicate maps to a selectivity estimate. Multiplying two correlated selectivities undershoots, and the plan flips to a nested loop that explodes.
- *Prereqs*: `sql.explain-analyze`.

#### `sql.keyset-pagination` — OFFSET vs keyset (seek) pagination
- *Why*: Winand's "no offset" campaign, jOOQ seek method, Vlad Mihalcea, pganalyze (about 13 s at an offset of about 10M). A common backend API design follow-up. Source-backed.
- *Probe*: Why OFFSET is O(offset). The row-value comparison `(created_at, id) < (?, ?)` (supported in PG; MySQL accepts it and 5.7.3+ can use range access on row constructors, but its optimiser handling is less reliable than PG's: **Unverified**, check the MySQL docs before claiming a performance difference). Unique tie-breaker. No random page jumps. Stability under inserts.
- *Misconceptions*: "An index makes OFFSET fast." A unique sort key is optional (it isn't).
- *Animate* (A): An index leaf chain. OFFSET walks and discards 10,000 entries to return 10. Keyset descends straight to the bookmark and reads 10.
- *Prereqs*: `sql.composite-index-order`.

#### `sql.pages-and-buffer-pool` — Pages, tuples and the buffer cache
- *Why*: This is the physical model that makes indexes, scans, vacuum and WAL comprehensible. **[judgment → confirmed]** Tier 2 (Short/Standard); do not go deeper than page layout and hit/read.
- *Probe*: 8 KB PG pages (InnoDB 16 KB). Line pointers. `shared_buffers` plus the OS page cache (PG double buffering) vs the InnoDB buffer pool. Clock-sweep eviction. Why "Buffers: shared hit/read" matters.
- *Misconceptions*: DB reads individual rows from disk. More RAM for shared_buffers is always better.
- *Animate* (A): Page layout (header, line pointers growing down, tuples growing up), a buffer pool grid with a clock hand sweeping, and hit vs miss arrows to disk.
- *Prereqs*: none (could precede `sql.b-tree-index`).

#### `sql.constraints-integrity` — Constraints: PK, UNIQUE, FK, CHECK, NOT NULL
- *Why*: **[judgment → confirmed]** Tier 2: backend schema-design bread and butter, with PG/MySQL gotchas.
- *Probe*: PG does not auto-index FK *referencing* columns, which makes deletes on the parent slow and causes lock contention. InnoDB requires and auto-creates an FK index. ON DELETE actions. Deferrable constraints (PG). UNIQUE plus NULLs. CHECK passes on UNKNOWN. Constraint vs app validation under concurrency.
- *Misconceptions*: An FK implies an index (in PG). Uniqueness is enforced by app-level checks.
- *Animate* (T/B): Mostly text plus questions; one animation chapter showing a parent delete scanning an un-indexed child table.
- *Prereqs*: `sql.null-three-valued-logic`, `sql.b-tree-index`.

#### `sql.conditional-aggregation-pivot` — Conditional aggregation and pivoting
- *Why*: The DataLemur/Exponent "pivot tables and data transformation" senior topic. **[judgment → confirmed]** Tier 2; appears constantly in analyst screens (plus a Short lesson at most).
- *Probe*: `SUM(CASE WHEN …)`, `COUNT(*) FILTER (WHERE …)` (PG), ratio metrics, unpivot via `UNION ALL`/`LATERAL VALUES`. PG `crosstab` (tablefunc) is rarely expected.
- *Misconceptions*: `COUNT(CASE WHEN cond THEN 1 ELSE 0 END)` counts only matching rows. It counts every row, because 0 is not NULL; use `SUM(...)`, or drop the ELSE so non-matches are NULL.
- *Animate* (B): Rows routed into column buckets by a CASE switch. Short.
- *Prereqs*: `sql.group-by-aggregation`.

#### `sql.recursive-ctes` — Recursive CTEs (hierarchies, graphs, series)
- *Why*: Org-chart and manager-chain questions, and bill-of-materials. Less frequent than windows **[judgment → confirmed]**, but it is the standard "advanced" item and is asked often enough at this level (org chart, series).
- *Probe*: Anchor plus recursive member. Termination. Cycle detection: the `CYCLE` clause in PG 14+, or a path array. UNION vs UNION ALL. Depth limit. Generating date series (PG prefers `generate_series`).
- *Misconceptions*: "Recursion" recurses on the whole result. It actually iterates on the working table of the last iteration.
- *Animate* (A): A tree with the working table expanding level by level, and a result accumulator growing. A cycle loops until detected.
- *Prereqs*: `sql.subqueries-and-ctes`.

#### `sql.set-operations` — UNION vs UNION ALL, INTERSECT, EXCEPT
- *Why*: A frequent quick screen question. **[judgment → revised: question-only, no animated lesson; a 5-minute Short at most]**
- *Probe*: UNION dedupes, costing a sort or hash. Column count/type matching. EXCEPT vs NOT EXISTS with NULLs (set ops treat NULLs as equal). MySQL INTERSECT/EXCEPT only since 8.0.31.
- *Misconceptions*: UNION preserves order. UNION ALL is "less correct".
- *Animate* (T): Question-only (`sql.q.*`); no animated lesson.
- *Prereqs*: `sql.null-three-valued-logic`.

#### `sql.dedup-patterns` — Deduplication and "latest row per key"
- *Why*: Very common DE task (latest status per user, CDC dedupe). Sources show it as part of the top-N pattern family. Source-backed (pattern lists).
- *Probe*: `ROW_NUMBER() … = 1`. PG `DISTINCT ON` with matching ORDER BY. `NOT EXISTS (newer row)`. Deleting duplicates while keeping one (`ctid` in PG). Tie-breakers.
- *Misconceptions*: `DISTINCT` dedupes by key (it dedupes whole rows). `GROUP BY key, MAX(ts)` returns the matching other columns (it doesn't).
- *Animate* (B): Duplicate rows grouped and the winner highlighted by sort order. Can be merged into `sql.ranking-functions` as a chapter.
- *Prereqs*: `sql.ranking-functions`.

#### `sql.time-series-bucketing` — Date bucketing, filling gaps and time zones
- *Why*: DataLemur notes that date questions vary by dialect yet still appear. DAU/WAU/MAU and rolling metrics are everywhere. **[judgment → confirmed]** Tier 2, concepts only.
- *Probe*: `date_trunc`. Half-open ranges. `generate_series` calendar LEFT JOIN to fill zero days. `timestamptz` vs `timestamp`. AT TIME ZONE. Week-start conventions. MySQL `DATE_FORMAT`/no generate_series (recursive CTE instead).
- *Misconceptions*: Missing days simply "show up as 0". `timestamptz` stores a zone (it stores UTC).
- *Animate* (B): Events dropping onto a timeline, snapping to buckets, and an empty bucket filled by a calendar spine.
- *Prereqs*: `sql.join-semantics`, `sql.group-by-aggregation`.

#### `sql.cohort-retention-queries` — Retention, cohort and funnel query patterns
- *Why*: Zachary Thomas's guide (self-join retention, churn, reactivation, adapted from SiSense). Dataford "MoM retention". Common for analyst and DS product roles. Source-backed.
- *Probe*: Cohort month assignment. Self-join on user plus month offset. Retention-rate denominators. Funnel step ordering with timestamps.
- *Misconceptions*: Mixing up denominators (all users vs previous-month actives). Counting events instead of distinct users.
- *Animate* (B): A cohort triangle filling in. Better as 2–3 question items plus a short lesson.
- *Prereqs*: `sql.lag-lead`, `sql.join-fan-out`.

#### `sql.upsert` — Upsert: INSERT … ON CONFLICT, MERGE, MySQL ON DUPLICATE KEY
- *Why*: **[judgment → confirmed]** Common in backend and DE idempotent-load questions.
- *Probe*: Why "SELECT then INSERT" races. `ON CONFLICT (key) DO UPDATE SET … = EXCLUDED.…` needs a unique index. `MERGE` (PG 15+), and that MERGE in PG can still raise unique violations under concurrency. MySQL `ON DUPLICATE KEY UPDATE` and `VALUES()` deprecation in favour of row aliases (**Corrected:** row aliases arrived in 8.0.19, `VALUES()` was deprecated in 8.0.20).
- *Misconceptions*: MERGE is concurrency-safe like ON CONFLICT. Upsert without a unique constraint works.
- *Animate* (B): Two sessions racing check-then-insert, producing a duplicate. ON CONFLICT resolves it via a unique-index arbiter.
- *Prereqs*: `sql.constraints-integrity`, `sql.lost-update-and-row-locking`.

#### `sql.index-write-cost` — The cost of indexes: write amplification, bloat and over-indexing
- *Why*: Interviews ask "how do you decide which indexes to create or drop" and about over-indexing. Source-backed (backend guides).
- *Probe*: Every INSERT/UPDATE touches N indexes. PG UPDATEs of indexed columns defeat HOT. Unused-index detection (`pg_stat_user_indexes.idx_scan`). Redundant prefix indexes. `CREATE INDEX CONCURRENTLY`.
- *Misconceptions*: "Index every column in WHERE clauses." Indexes are free for reads-heavy apps.
- *Animate* (B): One UPDATE fanning writes into 6 index trees plus WAL; a counter of bytes written.
- *Prereqs*: `sql.b-tree-index`, `sql.vacuum-and-bloat`.

#### `sql.mysql-postgres-differences` — MySQL vs Postgres: the differences that bite in interviews
- *Why*: **[judgment → revised: question-only (`sql.q.*`), no lesson; keep the table as a question set]** Candidates often practise on one engine and interview on the other. DataLemur recommends practising in PG.
- *Probe*:
  - Default isolation (RC vs RR)
  - Clustered PK
  - No FULL JOIN in MySQL
  - NULL sort order
  - `||` meaning OR in MySQL by default
  - Integer division (PG truncates, MySQL `/` returns a decimal)
  - Quoting (backticks vs double quotes)
  - `LIMIT` in subqueries
  - Case sensitivity of string comparison (MySQL default collations are case-insensitive)
  - GROUP BY strictness
- *Misconceptions*: "SQL is SQL."
- *Animate* (T): Question-only: a comparison table plus question items; no animation.
- *Prereqs*: Tier 1 query concepts.

#### `sql.views-and-materialized-views` — Views vs materialized views (added in review)
- *Why*: **[judgment → revised: promoted from Tier 3]** "What is a view, view vs materialized view, can you update through a view" is a standard question at this level, especially in service-company and analyst rounds.
- *Probe*: A view is a stored query, not stored data; it is expanded into the outer query. Materialized view stores results and needs a refresh (`REFRESH MATERIALIZED VIEW [CONCURRENTLY]`, which needs a unique index). Updatable simple views. Security-barrier / access-control use. MySQL has no native materialized views.
- *Misconceptions*: Views make queries faster. A view caches data. Materialized views refresh automatically.
- *Animate* (T/B): Mostly question items; one short chapter contrasting query expansion with a stored snapshot going stale.
- *Prereqs*: `sql.subqueries-and-ctes`.

### Tier 3 — Niche / optional (13)

| ID | Title | Why optional / angle |
|---|---|---|
| `sql.gin-gist-brin-indexes` | Beyond B-tree: GIN, GiST, BRIN, hash | For PG roles: jsonb/full-text (GIN), ranges/geo (GiST), append-only time series (BRIN). Animation: a GIN posting list; BRIN min/max per block range. |
| `sql.table-partitioning` | Declarative partitioning and partition pruning | DE/large-table roles. Animate pruning skipping partitions. Note PG's global-unique-index limitation. |
| `sql.uuid-vs-serial-keys` | UUIDv4 vs UUIDv7 vs bigserial keys | Index locality and page splits. PG 18 adds `uuidv7()` (**Verified**). Animate random vs sequential insert positions in a B-tree. |
| `sql.prepared-statements-plan-cache` | Prepared statements, generic vs custom plans, SQL injection | Security plus performance. PG switches to a generic plan after 5 executions if it's not worse (`plan_cache_mode`). Text plus questions. |
| `sql.connection-pooling` | Connections, process-per-connection, PgBouncer | Overlaps system-design. PG forks a process per connection. Transaction pooling breaks session state. Text. |
| `sql.replication-basics` | Streaming vs logical replication; read replicas and lag | Overlaps system-design. Animate WAL shipping and replica lag causing read-your-writes violations. |
| `sql.jsonb` | JSONB in Postgres: when to use, operators, indexing | Popular in practice, rarely interviewed. Text plus a GIN link. |
| `sql.advisory-locks-and-queues` | SKIP LOCKED job queues and advisory locks | Nice backend senior topic; could be a chapter of row locking. |
| `sql.partial-expression-indexes` | Partial and expression indexes | Demoted from Tier 2: PG-specific; expression indexes are taught as the fix inside `sql.sargability`. |
| `sql.lateral-joins` | LATERAL joins (top-N per row) | Demoted from Tier 2: senior-only PG flourish; make it a chapter in `sql.ranking-functions`. MySQL 8.0.14+. |
| `sql.sort-hash-memory` | Sorting, hash aggregation, work_mem spills | Demoted from Tier 2: engine-internals depth; one chapter of `sql.explain-analyze` covers Sort Method / Batches. |
| `sql.columnar-vs-row-storage` | Row stores vs column stores (OLTP vs OLAP) | Belongs in data-engineering; link it rather than duplicate. |
| `sql.grouping-sets-rollup` | GROUPING SETS, ROLLUP, CUBE | Occasional analyst follow-up. Text plus a question. |

---

## 3. Fluff / skip list

- **4NF/5NF/BCNF/6NF recitation**: trivia. Practitioners call it out (SQLServerCentral). Cover up to 3NF practically inside `sql.normalization-and-keys`.
- **DELETE vs TRUNCATE vs DROP**: a one-line question item. A lesson would be padding.
- **CHAR vs VARCHAR vs TEXT**: in PG they are effectively the same storage; at most a question.
- **"What is SQL / what is an RDBMS / DDL vs DML vs DCL"**: definitions with no reasoning content.
- **Cursors, triggers, stored-procedure syntax**: rarely asked outside SQL Server/Oracle DBA roles; vendor-specific.
- **RIGHT JOIN and NATURAL JOIN as separate concepts**: RIGHT is a mirrored LEFT. NATURAL is an anti-pattern. Mention both inside `sql.join-semantics`.
- **"COUNT(1) is faster than COUNT(*)"**: a myth; same plan in PG and MySQL. Make it a misconception question, not a concept.
- **Vendor date-function syntax catalogs**: DataLemur notes they vary too much to be commonly tested. Teach bucketing concepts only.
- **Generic "SQL vs NoSQL"**: belongs in system-design, if anywhere.
- **Memorising the ANSI isolation table without mechanisms**: replaced by anomaly-driven `sql.isolation-levels`.
- **Query hints / optimizer hint syntax**: PG has none natively. MySQL hints are niche.
- **ORM-specific N+1 tutorials**: belong with backend/system-design; at most a question.
- **SQL Server/Oracle-only features** (T-SQL clustered index options, CONNECT BY, ROWNUM): outside the declared engine scope.
- **Exhaustive aggregate/string function lists**: the big five aggregates cover nearly all cases (DataLemur).

---

## 4. Interview question seeds (`sql.q.*`)

1. `sql.q.not-in-with-null`: `SELECT * FROM a WHERE id NOT IN (SELECT a_id FROM b)` returns zero rows. Why? Fix it two ways.
2. `sql.q.left-join-where-filter`: A LEFT JOIN plus `WHERE orders.status = 'paid'` lost customers with no orders. Explain it and move the predicate.
3. `sql.q.second-highest-salary-ties`: Return the second-highest distinct salary, or NULL. Why do ROW_NUMBER and OFFSET 1 fail?
4. `sql.q.top-3-per-department`: Top 3 earners per department, including ties. Choose RANK or DENSE_RANK and justify the choice.
5. `sql.q.running-total-default-frame`: A running total doubles on days with two rows. Explain the default `RANGE` frame and fix it with `ROWS`.
6. `sql.q.last-value-surprise`: Why does `LAST_VALUE(x) OVER (ORDER BY t)` return the current row's value?
7. `sql.q.inflated-revenue-fan-out`: Revenue is 28% too high after joining orders to shipments. Diagnose and fix without DISTINCT.
8. `sql.q.longest-login-streak`: Longest consecutive-day streak per user (gaps-and-islands, with dedupe).
9. `sql.q.mom-growth`: Month-over-month revenue growth % with LAG. Handle missing months and integer division.
10. `sql.q.where-vs-having`: Why does `WHERE COUNT(*) > 5` fail, and why can't WHERE use a SELECT alias?
11. `sql.q.index-not-used-function`: There is an index on `created_at`, but `WHERE date(created_at) = '2026-01-01'` does a seq scan. Rewrite it.
12. `sql.q.composite-index-for-query`: Design one index for `WHERE tenant_id = ? AND status = ? AND created_at > ? ORDER BY created_at`. Explain the column order.
13. `sql.q.seq-scan-despite-index`: Give three legitimate reasons the planner chose a Seq Scan.
14. `sql.q.pick-join-algorithm`: Given row estimates and indexes, predict nested loop, hash or merge join, and say what changes the choice.
15. `sql.q.double-booking-race`: Two users book the last seat concurrently under READ COMMITTED. Show the race and give three fixes.
16. `sql.q.repeatable-read-pg-vs-mysql`: The same read-modify-write under REPEATABLE READ in PG vs InnoDB. Which one errors, and which one silently loses the update?
17. `sql.q.count-star-slow-postgres`: Why is `SELECT count(*)` on a large table slow in PG, and what are the alternatives (estimates, counter tables)?

---

## 5. Sources consulted

(Search-result pages and snippets; full-page fetches were blocked by the network allowlist.)

- https://datalemur.com/blog/sql-interview-guide: core areas; join types "most frequently asked"; the big-five aggregates; practise in PG.
- https://datalemur.com/blog/sql-interview-patterns: top-N per group; date questions less common because of dialect variance.
- https://www.tryexponent.com/blog/top-sql-data-engineering-interview-questions: window functions, pivoting, the anti-join pattern.
- https://tryexponent.com/blog/top-sql-data-science-interview-questions: DS SQL question themes.
- https://dev.to/datadriven/top-12-sql-interview-problems-for-data-engineers-with-answers-4698: frequency sample (GROUP BY 32%, INNER JOIN 29%, PARTITION BY 21%, ROW_NUMBER 15%).
- https://www.kdnuggets.com/?p=195800 ("Most Candidates Fail These SQL Concepts"): frames, partitions and ordering misunderstood.
- https://www.techinterview.org/post/3233476114/sql-window-functions-interview-gotchas/: second-highest salary as a diagnostic; window gotchas.
- https://learnsql.com/blog/sql-window-functions-interview-questions/: OVER/ORDER BY questions; missing ORDER BY mistakes.
- https://gist.github.com/monbang/76151aa5f36d5c058f95ce396d992bdb: Zachary Thomas's Medium-Hard Data Analyst SQL guide (MoM, self-join retention).
- https://dataford.io/questions/mom-retention: MoM retention interview item.
- https://jvns.ca/blog/2019/10/03/sql-queries-don-t-start-with-select/: logical clause order.
- https://www.datacamp.com/tutorial/sql-order-of-execution: order of execution and alias rules.
- https://boringsql.com/posts/not-in-null/: the NOT IN/NULL trap (submitted to HN).
- https://blog.jooq.org/sql-incompatibilities-not-in-and-null-values/: NOT IN/NULL across dialects.
- https://www.depesz.com/2008/08/13/nulls-vs-not-in/: PG perspective on NOT IN.
- https://www.red-gate.com/simple-talk/sql/learn-sql-server/sql-and-the-snare-of-three-valued-logic/: 3VL explainer.
- https://discuss.google.dev/t/the-problem-of-sql-fanouts/119220: fan-out explanation.
- https://github.com/kixwho/Fanout: a real case of fan-out inflating revenue by about 28%.
- https://www.coddykit.com/courses/learn_sql_interview/join-fan-out-and-row-multiplication-9970450.md: fan-out as an interview topic.
- https://datavidhya.com/learn/sql/interview-patterns/gaps-and-islands/: gaps-and-islands pitfalls (dedupe, gaps vs islands).
- https://www.educative.io/courses/sql-interview-patterns/gaps-and-islands: pattern course entry.
- https://dev.mysql.com/doc/refman/8.4/en/window-functions-frames.html: default frame rules; the ORDER BY changes-frame warning.
- https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html: the leftmost-prefix rule.
- https://dev.mysql.com/doc/refman/8.4/en/group-by-handling.html: ONLY_FULL_GROUP_BY and functional dependence (5.7.5+).
- https://dev.mysql.com/doc/refman/9.7/en/innodb-next-key-locking.html: InnoDB next-key/gap locks prevent phantoms.
- https://use-the-index-luke.com/anatomy/the-leaf-nodes: doubly linked leaf nodes.
- https://use-the-index-luke.com/anatomy/the-tree: balanced tree; leaves not in physical order.
- https://use-the-index-luke.com/sql/anatomy/slow-indexes: index range scan cost = leaf walk plus table access.
- https://use-the-index-luke.com/sql/where-clause/searching-for-ranges/greater-less-between-tuning-sql-access-filter-predicates: equality before range; access vs filter predicates.
- https://use-the-index-luke.com/blog/2019-04/include-columns-in-btree-indexes: INCLUDE columns.
- https://use-the-index-luke.com/sql/clustering/index-organized-clustered-index: clustered/IOT tables.
- https://www.postgresql.org/docs/16/indexes-index-only-scans.html: index-only scans and the visibility map.
- https://smalldatum.blogspot.com/2022/08/when-is-secondary-index-only-query-not.html: InnoDB secondary-index visibility nuance.
- https://www.postgresql.org/docs/14/transaction-iso.html (and 9.1/9.2): isolation levels, RR snapshot semantics, phantoms.
- https://wiki.postgresql.org/wiki/SSI: write skew (doctors example) and SSI.
- https://www.postgresql.org/docs/18/applevel-consistency.html: FOR UPDATE/explicit locking for consistency checks.
- https://prachub.com/concepts/transaction-isolation-and-mvcc: isolation/MVCC as an interview concept.
- https://www.techinterview.org/post/3233460394/database-design-interview-questions/: schema, indexing and transactions in design rounds.
- https://www.secondtalent.com/interview-guide/mysql/: senior MySQL interview themes (MVCC, locking).
- https://vladmihalcea.com/a-beginners-guide-to-database-locking-and-the-lost-update-phenomena: lost update.
- https://enterprisedb.com/blog/postgresql-anti-patterns-read-modify-write-cycles: the read-modify-write anti-pattern.
- https://www.interdb.jp/pg/pgsql05/08.html: PG internals on preventing lost updates.
- https://github.com/jorzel/concurrency-control: a version column must be in the WHERE.
- https://www.enterprisedb.com/blog/mvcc-and-vacuum: Robert Haas on MVCC and VACUUM.
- https://www.cs.cmu.edu/~pavlo/blog/2023/04/the-part-of-postgresql-we-hate-the-most.html: critique of PG's MVCC.
- https://www.percona.com/blog/basic-understanding-bloat-vacuum-postgresql-mvcc/: bloat basics.
- https://planetscale.com/blog/postgresql-mvcc: tuples and visibility.
- https://www.postgresql.org/docs/18/wal-intro.html: WAL fundamentals.
- https://www.commandprompt.com/blog/the_write_ahead_log/: WAL essentials and durability knobs.
- https://pgconfigurator.cybertec-postgresql.com/docs/plan-nodes/nested-loop: plan-node docs (Memoize, batches).
- https://airbyte.com/blog/postgresql-query-plans-for-joining-tables: join plan selection.
- https://habr.com/ru/companies/postgrespro/articles/696680/: Postgres Pro join internals.
- https://www.postgresql.org/docs/17/planner-stats.html: planner statistics.
- https://www.postgresql.org/docs/13/multivariate-statistics-examples.html: extended statistics for correlated columns.
- https://medium.com/pgmustard/row-count-estimates-in-postgres-8540087a826e: estimate vs actual diagnostics.
- https://www.2ndquadrant.com/en/?p=9220 ("PostgreSQL's CTEs are optimisation fences"): pre-PG 12 behaviour.
- https://paquier.xyz/postgresql-2/postgres-12-with-materialize/: PG 12 CTE inlining and MATERIALIZED.
- https://boringsql.com/posts/good-cte-bad-cte/: practical CTE guidance.
- https://pganalyze.com/blog/pagination-django-postgres: OFFSET cost (about 13 s at an offset of about 10M).
- https://blog.jooq.org/faster-sql-paging-with-jooq-using-the-seek-method/: seek method trade-offs.
- https://vladmihalcea.com/sql-seek-keyset-pagination: keyset pagination.
- https://www.sqlservercentral.com/editorials/job-interviews-what-is-normalization: practitioner pushback on normal-form trivia.
- https://news.ycombinator.com/item?id=5779744: HN thread on "Our SQL interview questions" (2013, jitbit); listing only, comments not read.
- https://www.coddykit.com/courses/learn_sql_interview/second-highest-salary-five-ways-10006150.md: second-highest-salary variants and tie traps.
