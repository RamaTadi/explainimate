`INSERT` adds **new rows** to a table. You name the table, list the columns you are filling, and give one value for each.

Why care: every row in a database got there through an insert. Interviews ask how to add several rows at once and how to copy rows from one table into another.

```sql
-- customers(id, name, city) holds 4 rows
INSERT INTO customers (id, name, city)
VALUES (5, 'Eli', 'Delhi');
-- the table now holds 5 rows
```

**How it works.** The column list and the `VALUES` list line up by position: the first value goes into the first listed column, the second into the second, and so on. The database checks each value against its column's data type. If everything fits, the new row is stored. Existing rows are not touched.

**Leaving a column out.** A column missing from the list gets its **default value**. Unless the table defines a different default, that is NULL, meaning "unknown". So `INSERT INTO customers (id, name) VALUES (6, 'Fay');` stores Fay with a NULL city.

**Several rows at once.** Put several value groups after `VALUES`, separated by commas:

```sql
INSERT INTO customers (id, name, city)
VALUES (7, 'Gus', 'Oslo'),
       (8, 'Hana', 'Tokyo');
```

That is one statement, so it is quicker than many separate inserts, and if any row is rejected, none of them is stored.

**Copying rows: INSERT ... SELECT.** Replace `VALUES` with a query. Every row the query returns is inserted:

```sql
INSERT INTO archived_orders (id, amount, ordered_on)
SELECT id, amount, ordered_on
FROM orders
WHERE ordered_on < '2026-02-01';   -- copies orders 101 and 102
```

The query's columns line up with the listed columns by position, just like a `VALUES` list.

**Rule of thumb.** Always write the column list. Without it, values are matched to the table's columns in the order the table was created, and the statement breaks or silently fills the wrong column when that order changes. If the counts do not match, PostgreSQL rejects the statement, for example with "INSERT has more expressions than target columns".

> INSERT INTO table (columns) VALUES (...) adds rows, matching values to columns by position; omitted columns get their default, usually NULL. Several value groups insert many rows in one statement, and INSERT ... SELECT copies a query's rows into a table.
