**SQL**, short for *Structured Query Language*, is the standard language for talking to relational databases. You use it to create tables, add and change rows, and ask questions. People say it as "S-Q-L" or "sequel".

Why care: every relational database (PostgreSQL, MySQL, SQL Server, SQLite) speaks SQL, and "what is SQL? What are DDL and DML?" are standard first-round questions.

**SQL is declarative.** You describe *what* you want, not *how* to find it:

```sql
SELECT name
FROM customers
WHERE city = 'Pune';
-- name
-- Asha
-- Chen
```

This says "give me the names of customers in Pune". It does not say "open the table, go through the rows one by one, check each city". That step-by-step recipe is decided by the **database engine**, the part of the DBMS (database management system) that runs your SQL. The engine picks the fastest way it knows, and it may choose differently tomorrow when the table is bigger. Your query stays the same.

By convention keywords such as `SELECT` are written in capitals; SQL ignores their case. A statement ends with a semicolon.

**The five sub-languages.** SQL commands are grouped by what they act on:

- **DDL**, data definition language: the *structure*. `CREATE`, `ALTER` and `DROP` make, change and remove tables.
- **DML**, data manipulation language: the *rows*. `INSERT` adds rows, `UPDATE` changes them, `DELETE` removes them.
- **DQL**, data query language: *reading*. `SELECT` asks questions and returns rows without changing anything.
- **DCL**, data control language: *permissions*. `GRANT` and `REVOKE` decide who may read or change what.
- **TCL**, transaction control language: *grouping changes*. A **transaction** is a group of changes that must all happen or none; `COMMIT` makes them permanent and `ROLLBACK` cancels them.

Some books count `SELECT` as part of DML. The grouping is the same idea either way: structure, rows, reading, permissions, transactions.

> "SQL is the declarative language of relational databases: you state the result you want and the engine plans how to get it. Its commands split into DDL for structure, DML for changing rows, DQL for reading, DCL for permissions and TCL for transactions."
