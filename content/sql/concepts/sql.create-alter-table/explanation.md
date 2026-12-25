Before a table can hold rows, it must be **defined**. `CREATE TABLE` gives it a name and a list of columns, each with a data type. `ALTER TABLE` changes that definition later, and `DROP TABLE` removes the table completely.

Why care: "How do you add a column to a table?" is a common fresher question, and knowing that these commands change the **structure**, not the rows, sets up "DELETE vs TRUNCATE vs DROP".

```sql
CREATE TABLE customers (
  id   INTEGER,
  name VARCHAR(50),
  city VARCHAR(50)
);
-- a new table with 3 columns and 0 rows
```

**CREATE.** The database records the table's name, its columns, their order and their types. The table starts **empty**; rows are added later with `INSERT`. Creating a table whose name is already taken fails with an error.

**ALTER.** The structure can change after rows exist:

```sql
ALTER TABLE customers
ADD COLUMN email VARCHAR(100);
```

Every existing row now has an `email` column. The database cannot invent an address for Asha or Ben, so their new value is the column's default, **NULL** unless you give another one with `DEFAULT`. Other changes follow the same pattern: `DROP COLUMN email` removes a column and its values from every row, and `RENAME COLUMN city TO town` changes a name.

**DROP.** `DROP TABLE customers;` removes the table itself: the definition **and** all its rows. Afterwards the table no longer exists, so `SELECT * FROM customers;` fails with `ERROR: relation "customers" does not exist` ("relation" is the database's word for a table). Compare `DELETE FROM customers;`, which empties the rows but keeps the table.

These three commands belong to **DDL**, the data definition language: the part of SQL that defines structure. `INSERT`, `UPDATE` and `DELETE` belong to DML, the data manipulation language, which changes the rows inside that structure.

Be careful with `DROP` and with `DROP COLUMN`: both throw data away, and there is no undo outside a backup or an uncommitted transaction.

> CREATE TABLE defines a new empty table with typed columns, ALTER TABLE changes its structure (ADD COLUMN gives existing rows NULL), and DROP TABLE removes the table and all its rows. They are DDL: they change structure, not data.
